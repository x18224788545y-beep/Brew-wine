import sys
import time
import json
import os
import re
import hashlib
import secrets
import subprocess
import webbrowser
import threading
from datetime import datetime

# Fix Unicode output on Windows (GBK codec can't encode Vite's output)
if sys.platform == 'win32':
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except Exception:
        pass

print("--- BrewCraft SCADA v3.2 starting ---")
try:
    from flask import Flask, jsonify, render_template, request, session, send_from_directory
except ImportError as e:
    print("ERROR: pip install flask"); sys.exit(1)

try:
    import pymysql
    HAS_PYMYSQL = True
except ImportError:
    HAS_PYMYSQL = False

# ── Detect React frontend ──
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
REACT_DIST = os.path.join(BASE_DIR, 'new-ui', 'dist')
REACT_SRC = os.path.join(BASE_DIR, 'new-ui')
HAS_REACT_BUILD = os.path.isfile(os.path.join(REACT_DIST, 'index.html'))

if HAS_REACT_BUILD:
    print("[OK] React build found -> serving from new-ui/dist/")
    app = Flask(
        __name__,
        template_folder=REACT_DIST,
        static_folder=REACT_DIST,
        static_url_path='/'
    )
else:
    print("[INFO] No React build. Will try Vite dev server.")
    app = Flask(
        __name__,
        template_folder='.',
        static_folder='.',
        static_url_path='/'
    )

try:
    from opcua import Client, ua
    HAS_OPCUA = True
except ImportError:
    HAS_OPCUA = False

app.secret_key = 'brewery-scada-3x-k9m'
app.config['SESSION_COOKIE_HTTPONLY'] = True
app.config['SESSION_COOKIE_SAMESITE'] = 'Lax'
app.config['SEND_FILE_MAX_AGE_DEFAULT'] = 3600

import gzip as _gz
from io import BytesIO as _BytesIO


@app.after_request
def add_gzip_and_cache(response):
    cors_headers = [
        ('Access-Control-Allow-Origin', '*'),
        ('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS'),
        ('Access-Control-Allow-Headers', 'Content-Type,Authorization'),
        ('Access-Control-Max-Age', '3600'),
        ('X-Frame-Options', 'SAMEORIGIN'),
        ('X-Content-Type-Options', 'nosniff'),
    ]
    for h, v in cors_headers:
        response.headers[h] = v

    ct = response.headers.get('Content-Type', '')
    static_exts = ('.css', '.js', '.woff2', '.png', '.svg', '.ico', '.jpg')
    if any(request.path.endswith(e) for e in static_exts):
        response.headers['Cache-Control'] = 'public, max-age=86400'
    elif '/api/' in request.path:
        response.headers['Cache-Control'] = 'no-cache'

    text_types = ('text/', 'application/json',
                  'application/javascript', 'application/xml')
    if ct and any(t in ct for t in text_types):
        cl = response.content_length
        if cl is None or cl > 500:
            try:
                data = response.get_data()
                if len(data) > 500:
                    gz = _BytesIO()
                    gf = _gz.GzipFile(
                        fileobj=gz, mode='wb', compresslevel=6
                    )
                    with gf as f:
                        f.write(data)
                    compressed = gz.getvalue()
                    response.set_data(compressed)
                    response.headers['Content-Encoding'] = 'gzip'
                    response.headers['Content-Length'] = str(
                        len(compressed)
                    )
                    response.headers['Vary'] = 'Accept-Encoding'
            except Exception:
                pass
    return response


@app.before_request
def handle_preflight():
    if request.method == 'OPTIONS':
        r = jsonify({'status': 'ok'})
        r.headers['Access-Control-Allow-Origin'] = '*'
        return r


USE_MOCK_DATA = (
    os.environ.get('BREW_MODE', 'mock').lower() != 'production'
)
OPC_URL = os.environ.get('OPC_URL', 'opc.tcp://localhost:4840')
FLASK_DEBUG = os.environ.get('FLASK_DEBUG', 'false').lower() == 'true'

TAG_MAPPING = {
    "PLC_PRG.fbMash.rTemp_PV":
        "Application.PLC_PRG.fbMash.rTemp_PV",
    "PLC_PRG.fbMash.rSet_Temp_Sacc":
        "Application.PLC_PRG.fbMash.rSet_Temp_Sacc",
    "PLC_PRG.fbMash.eStep":
        "Application.PLC_PRG.fbMash.eStep",
    "PLC_PRG.fbMash.bCmd_Mixer":
        "Application.PLC_PRG.fbMash.bCmd_Mixer",
    "PLC_PRG.fbBoil.rTemp_PV":
        "Application.PLC_PRG.fbBoil.rTemp_PV",
    "PLC_PRG.fbBoil.bBoilingActive":
        "Application.PLC_PRG.fbBoil.bBoilingActive",
    "PLC_PRG.fbBoil.tTotalBoilTime":
        "Application.PLC_PRG.fbBoil.tTotalBoilTime",
    "PLC_PRG.fbBoil.tElapsedTime":
        "Application.PLC_PRG.fbBoil.tElapsedTime",
    "PLC_PRG.fbLauter.iStep":
        "Application.PLC_PRG.fbLauter.iStep",
    "PLC_PRG.fbLauter.bPump_Recirc":
        "Application.PLC_PRG.fbLauter.bPump_Recirc",
    "PLC_PRG.fbLauter.bValve_Sparge":
        "Application.PLC_PRG.fbLauter.bValve_Sparge",
    "PLC_PRG.fbFerm_1.rTemp_PV":
        "Application.PLC_PRG.fbFerm_1.rTemp_PV",
    "PLC_PRG.fbFerm_1.rPressure_PV":
        "Application.PLC_PRG.fbFerm_1.rPressure_PV",
    "PLC_PRG.fbFerm_1.bAlarm_HighPres":
        "Application.PLC_PRG.fbFerm_1.bAlarm_HighPres",
    "PLC_PRG.fbCIP.sStatus":
        "Application.PLC_PRG.fbCIP.sStatus",
    "PLC_PRG.fbCIP.bPump_CIP":
        "Application.PLC_PRG.fbCIP.bPump_CIP",
    "PLC_PRG.fbCIP.tChemTime":
        "Application.PLC_PRG.fbCIP.tChemTime",
}


def generate_mock_data():
    import random
    d = {}
    for k in TAG_MAPPING:
        if "rTemp" in k or "rPressure" in k:
            if "Mash" in k:
                d[k] = round(60 + random.random() * 15, 1)
            elif "Boil" in k:
                d[k] = round(95 + random.random() * 10, 1)
            elif "Ferm" in k:
                d[k] = round(5 + random.random() * 10, 1)
            elif "Pressure" in k:
                d[k] = round(0.5 + random.random() * 1.5, 2)
        elif "rSet" in k and "Sacc" in k:
            d[k] = round(62 + random.random() * 8, 1)
        elif "eStep" in k or "iStep" in k:
            d[k] = random.randint(1, 5)
        elif any(x in k for x in (
            "bCmd", "bBoiling", "bPump", "bValve", "bAlarm"
        )):
            d[k] = random.choice([True, False])
        elif "tTotal" in k:
            d[k] = random.randint(1800, 3600)
        elif "tElapsed" in k:
            d[k] = random.randint(0, 1800)
        elif "tChem" in k:
            d[k] = random.randint(300, 900)
        elif "sStatus" in k:
            d[k] = random.choice(
                ["Idle", "Cleaning", "Rinsing", "Draining"]
            )
        else:
            d[k] = random.randint(0, 100)
    return d


def read_plc_data():
    if USE_MOCK_DATA:
        return generate_mock_data()
    client = Client(OPC_URL)
    result = {}
    try:
        client.connect()
        client.activate_session()
        for k, addr in TAG_MAPPING.items():
            try:
                result[k] = client.get_node(
                    "ns=3;s=" + addr
                ).get_value()
            except Exception:
                result[k] = 0
    except Exception as e:
        print("PLC error: " + str(e))
        return {k: 0 for k in TAG_MAPPING}
    finally:
        try:
            client.disconnect()
        except Exception:
            pass
    return result


DATA_FILE = os.path.join(
    os.path.dirname(os.path.abspath(__file__)), 'brewery_data.json'
)


def save_data_to_json(dd):
    ts = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    recs = []
    if os.path.exists(DATA_FILE):
        try:
            with open(DATA_FILE, 'r', encoding='utf-8') as f:
                recs = json.load(f)
        except Exception:
            recs = []
    for tag, val in dd.items():
        m = "Unknown"
        if "fbMash" in tag:
            m = "Mashing"
        elif "fbBoil" in tag:
            m = "Boiling"
        elif "fbLauter" in tag:
            m = "Lautering"
        elif "fbFerm" in tag:
            m = "Fermentation"
        elif "fbCIP" in tag:
            m = "CIP"
        recs.append({
            "timestamp": ts,
            "module": m,
            "tag_name": tag,
            "value": str(val),
        })
    if len(recs) > 5000:
        recs = recs[-5000:]
    with open(DATA_FILE, 'w', encoding='utf-8') as f:
        json.dump(recs, f, ensure_ascii=False, indent=2)
    return len(dd)


USERS_FILE = os.path.join(
    os.path.dirname(os.path.abspath(__file__)), 'users.json'
)


def hash_password(pw):
    salt = secrets.token_hex(16)
    h = hashlib.sha256((pw + salt).encode('utf-8')).hexdigest()
    return salt + "$" + h


def verify_password(pw, stored):
    try:
        s, h = stored.split('$', 1)
        return hashlib.sha256(
            (pw + s).encode('utf-8')
        ).hexdigest() == h
    except Exception:
        return False


def load_users_json():
    if os.path.exists(USERS_FILE):
        with open(USERS_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    return {}


def save_users_json(u):
    with open(USERS_FILE, 'w', encoding='utf-8') as f:
        json.dump(u, f, ensure_ascii=False, indent=2)


def find_user_by_username(un):
    users = load_users_json()
    if un in users:
        u = users[un]
        return {
            'id': u.get('id', 0),
            'username': un,
            'password': u['password'],
            'email': u.get('email', ''),
        }
    return None


def create_user(un, ph, em=''):
    users = load_users_json()
    if un in users:
        return None
    uid = len(users) + 1
    users[un] = {'id': uid, 'password': ph, 'email': em}
    save_users_json(users)
    return uid


print("[OK] User system ready")

@app.route('/api/auth/register', methods=['POST'])
def api_register():
    try:
        d = request.json
        un = (d.get('username') or '').strip()
        pw = (d.get('password') or '').strip()
        em = (d.get('email') or '').strip()
        if not un or not pw:
            return jsonify({"success": False, "message": "Required"}), 400
        if len(un) < 3:
            return jsonify({"success": False, "message": "Too short"}), 400
        if len(pw) < 6:
            return jsonify({"success": False, "message": "Too short"}), 400
        if find_user_by_username(un):
            return jsonify({"success": False, "message": "Exists"}), 400
        uid = create_user(un, hash_password(pw), em)
        if uid is None:
            return jsonify({"success": False, "message": "Exists"}), 400
        return jsonify({"success": True, "message": "Created"})
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500


@app.route('/api/auth/login', methods=['POST'])
def api_login():
    try:
        d = request.json
        un = (d.get('username') or '').strip()
        pw = (d.get('password') or '').strip()
        if not un or not pw:
            return jsonify({"success": False, "message": "Required"}), 400
        u = find_user_by_username(un)
        if not u:
            return jsonify({"success": False, "message": "Invalid"}), 401
        if not verify_password(pw, u['password']):
            return jsonify({"success": False, "message": "Invalid"}), 401
        session['user_id'] = u['id']
        session['username'] = u['username']
        return jsonify({
            "success": True,
            "message": "OK",
            "user": {"id": u['id'], "username": u['username']},
        })
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500


@app.route('/api/auth/logout', methods=['POST'])
def api_logout():
    session.clear()
    return jsonify({"success": True})


@app.route('/api/auth/session', methods=['GET'])
def api_session():
    if 'user_id' in session:
        return jsonify({
            "authenticated": True,
            "user": {
                "id": session['user_id'],
                "username": session['username'],
            },
        })
    return jsonify({"authenticated": False})


@app.route('/api/admin/users', methods=['GET'])
def api_list_users():
    if 'user_id' not in session:
        return jsonify({"success": False}), 401
    users = load_users_json()
    ul = []
    for un, d in users.items():
        ul.append({
            "id": d.get('id', 0),
            "username": un,
            "email": d.get('email', ''),
        })
    return jsonify({"success": True, "users": ul})


@app.route('/api/admin/users/<username>', methods=['DELETE'])
def api_delete_user(username):
    if 'user_id' not in session:
        return jsonify({"success": False}), 401
    if username == session.get('username'):
        return jsonify({"success": False, "message": "Cannot self"}), 400
    users = load_users_json()
    if username not in users:
        return jsonify({"success": False}), 404
    del users[username]
    save_users_json(users)
    return jsonify({"success": True})


@app.route('/api/setup/status')
def api_setup_status():
    port = int(os.environ.get('FLASK_PORT', '5090'))
    fw_ok, _ = ensure_firewall_open(port)
    st_ok = False
    try:
        r = subprocess.run(
            ['schtasks', '/query', '/tn', 'BrewCraft SCADA Server'],
            capture_output=True, text=True, timeout=5,
            encoding='utf-8', errors='ignore',
        )
        st_ok = r.returncode == 0
    except Exception:
        pass
    all_ips = get_all_ips()
    urls = ["http://" + ip + ":" + str(port) for ip in all_ips]
    return jsonify({
        "firewall_configured": fw_ok,
        "startup_task_exists": st_ok,
        "server_running": True,
        "port": port,
        "primary_ip": get_local_ip(),
        "all_ips": all_ips,
        "access_urls": urls,
    })


@app.route('/api/setup/firewall', methods=['POST'])
def api_setup_firewall():
    if 'user_id' not in session:
        return jsonify({"success": False}), 401
    port = int(os.environ.get('FLASK_PORT', '5090'))
    fw_ok, fw_msg = ensure_firewall_open(port)
    return jsonify({"success": fw_ok, "message": fw_msg})


@app.route('/api/setup/autostart', methods=['POST'])
def api_setup_autostart():
    if 'user_id' not in session:
        return jsonify({"success": False}), 401
    try:
        r = create_startup_task()
        return jsonify({
            "success": r,
            "message": "OK" if r else "Failed",
        })
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500


@app.route('/')
def index():
    if HAS_REACT_BUILD:
        return send_from_directory(REACT_DIST, 'index.html')
    return render_template('index.html')

# SPA fallback — serve React index.html for all non-API routes
@app.route('/<path:path>')
def serve_react(path):
    if HAS_REACT_BUILD:
        # Skip API routes
        if path.startswith('api/'):
            return jsonify({"error": "Not found"}), 404
        fp = os.path.join(REACT_DIST, path)
        if os.path.isfile(fp):
            return send_from_directory(REACT_DIST, path)
        return send_from_directory(REACT_DIST, 'index.html')
    # No React build — try serving from root
    if os.path.isfile(path):
        return send_from_directory('.', path)
    return jsonify({"error": "Not found"}), 404


@app.route('/api/data')
def api_data():
    return jsonify(read_plc_data())


@app.route('/api/save', methods=['POST'])
def api_save():
    try:
        d = request.json
        if not d or not isinstance(d, dict):
            return jsonify({"status": "error"}), 400
        c = save_data_to_json(d)
        return jsonify({
            "status": "success",
            "message": "Saved " + str(c),
        })
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500


@app.route('/api/tunnel')
def api_tunnel():
    active = (
        _tunnel_url is not None
        and _tunnel_proc is not None
    )
    if active and _tunnel_proc.poll() is not None:
        active = False
    return jsonify({
        "tunnel_url": _tunnel_url,
        "tunnel_active": active,
        "tunnel_type": _tunnel_type,
    })


@app.route('/api/health')
def api_health():
    pip = get_local_ip()
    aips = get_all_ips()
    cip = request.remote_addr
    ss = False
    for ip in aips:
        pa = ip.split('.')
        ca = cip.split('.')
        if len(pa) == 4 and len(ca) == 4:
            if pa[0] == ca[0] and pa[1] == ca[1]:
                ss = True
                break
    if cip in ('127.0.0.1', '::1') or cip == pip:
        ss = True
    active = (
        _tunnel_url is not None
        and _tunnel_proc is not None
    )
    if active and _tunnel_proc.poll() is not None:
        active = False
    return jsonify({
        "status": "ok",
        "mode": "mock" if USE_MOCK_DATA else "production",
        "timestamp": datetime.now().isoformat(),
        "server": "BrewCraft-SCADA-v3.2",
        "tunnel": _tunnel_url,
        "tunnel_type": _tunnel_type,
        "tunnel_active": active,
        "network": {
            "server_ips": aips,
            "server_primary_ip": pip,
            "client_ip": cip,
            "same_subnet": ss,
            "accessible_from_client": ss,
        },
    })


@app.route('/api/network')
def api_network():
    import socket as sk
    import platform
    info = {
        "hostname": sk.gethostname(),
        "platform": platform.system(),
    }
    try:
        for iface in sk.getaddrinfo(sk.gethostname(), None):
            ip = iface[4][0]
            if ':' not in ip:
                info.setdefault('ips', []).append(ip)
    except Exception:
        pass
    if 'ips' in info:
        info['ips'] = list(set(info['ips']))
    return jsonify(info)


@app.route('/api/diagnose')
def api_diagnose():
    cip = request.remote_addr
    aips = get_all_ips()
    pip = get_local_ip()
    is_lan = False
    for ip in aips:
        pa = ip.split('.')
        ca = cip.split('.')
        if len(pa) == 4 and len(ca) == 4:
            if pa[0] == ca[0] and pa[1] == ca[1]:
                is_lan = True
                break
    if cip in ('127.0.0.1', '::1') or cip == pip:
        is_lan = True
    ck = {
        "your_ip": cip,
        "server_primary_ip": pip,
        "server_all_ips": aips,
        "same_subnet": is_lan,
        "firewall_rule_exists": False,
        "recommendation": "",
    }
    if sys.platform == 'win32':
        try:
            r = subprocess.run(
                ['netsh', 'advfirewall', 'firewall', 'show', 'rule',
                 'name=BrewCraft SCADA 5090'],
                capture_output=True, text=True, timeout=5,
                encoding='utf-8', errors='ignore',
            )
            if r.returncode != 0:
                r2 = subprocess.run(
                    ['netsh', 'advfirewall', 'firewall', 'show',
                     'rule', 'name=BrewCraft SCADA'],
                    capture_output=True, text=True, timeout=5,
                    encoding='utf-8', errors='ignore',
                )
                ck["firewall_rule_exists"] = r2.returncode == 0
            else:
                ck["firewall_rule_exists"] = True
        except Exception:
            pass
    if not is_lan:
        ck["recommendation"] = "Different subnet. Same WiFi needed."
    elif not ck["firewall_rule_exists"]:
        ck["recommendation"] = (
            "Firewall blocked. Run setup.bat as Admin."
        )
    else:
        ck["recommendation"] = (
            "OK. Check router AP isolation if blocked."
        )
    return jsonify(ck)


@app.route('/@vite/client')
def handle_vite_client():
    return '', 204


_tunnel_url = None
_tunnel_proc = None
_tunnel_type = 'none'


def _find_exe(name):
    import shutil
    f = shutil.which(name)
    if f:
        return f
    for base in [
        os.environ.get('ProgramFiles', 'C:\\Program Files'),
        os.path.expanduser('~\\scoop\\shims'),
    ]:
        c = os.path.join(base, name + '.exe')
        if os.path.exists(c):
            return c
    return None


def start_public_tunnel(port):
    global _tunnel_url, _tunnel_proc, _tunnel_type
    cf = _find_exe('cloudflared')
    if cf:
        _tunnel_type = 'cloudflared'

        def _run_cf():
            global _tunnel_url, _tunnel_proc
            time.sleep(2)
            try:
                proc = subprocess.Popen(
                    [cf, 'tunnel', '--url',
                     'http://localhost:' + str(port)],
                    stdout=subprocess.PIPE,
                    stderr=subprocess.STDOUT,
                    text=True, encoding='utf-8', errors='ignore',
                )
                dl = time.time() + 20
                for line in proc.stdout:
                    if time.time() > dl:
                        break
                    m = re.search(
                        r'https://[a-zA-Z0-9-]+\.trycloudflare\.com',
                        line,
                    )
                    if m:
                        _tunnel_url = m.group(0)
                        _tunnel_proc = proc
                        print("\n  [Cloudflare] " + _tunnel_url)
                        return
                proc.terminate()
            except Exception:
                pass

        threading.Thread(target=_run_cf, daemon=True).start()
        return 'cloudflared'

    ssh = _find_exe('ssh')
    if not ssh:
        for p in [
            r'C:\Windows\System32\OpenSSH\ssh.exe',
            r'C:\Program Files\Git\usr\bin\ssh.exe',
        ]:
            if os.path.exists(p):
                ssh = p
                break
    if ssh:
        _tunnel_type = 'serveo'

        def _run_ssh():
            global _tunnel_url, _tunnel_proc
            time.sleep(2)
            cmd = [
                ssh, "-o", "StrictHostKeyChecking=no",
                "-o", "ServerAliveInterval=20",
                "-o", "ConnectTimeout=6",
                "-R", "80:localhost:" + str(port), "serveo.net",
            ]
            try:
                proc = subprocess.Popen(
                    cmd,
                    stdout=subprocess.PIPE,
                    stderr=subprocess.STDOUT,
                    text=True, encoding='utf-8', errors='ignore',
                )
                dl = time.time() + 8
                for line in proc.stdout:
                    if time.time() > dl:
                        break
                    m = re.search(
                        r"(https?://[a-zA-Z0-9_-]+\.serveo"
                        r"[a-zA-Z0-9_.-]+)",
                        line,
                    )
                    if m:
                        u = m.group(1)
                        _tunnel_url = (
                            u if u.startswith('http')
                            else 'https://' + u
                        )
                        _tunnel_proc = proc
                        print("\n  [SSH Tunnel] " + _tunnel_url)
                        return
                proc.terminate()
            except Exception:
                pass

        threading.Thread(target=_run_ssh, daemon=True).start()
        return 'serveo'

    _tunnel_type = 'none'
    return 'none'

def create_startup_task():
    if sys.platform != 'win32':
        return False
    try:
        sp = os.path.abspath(__file__)
        pp = sys.executable
        tr = '"' + pp + '" "' + sp + '"'
        cmd = (
            'schtasks /create /tn "BrewCraft SCADA Server"'
            ' /tr "' + tr + '"'
            ' /sc onlogon /delay 0000:30 /rl highest /f'
        )
        r = subprocess.run(
            cmd, shell=True, capture_output=True, text=True,
            timeout=15, encoding='utf-8', errors='ignore',
        )
        return r.returncode == 0
    except Exception:
        return False


def get_local_ip():
    import socket as sk
    try:
        s = sk.socket(sk.AF_INET, sk.SOCK_DGRAM)
        s.connect(('8.8.8.8', 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return '127.0.0.1'


VIR = [
    ((172, 17, 0, 0), (172, 31, 255, 255)),
    ((192, 168, 56, 0), (192, 168, 56, 255)),
    ((192, 168, 99, 0), (192, 168, 99, 255)),
]


def _is_virtual(ip):
    p = ip.split('.')
    if len(p) != 4:
        return False
    try:
        t = tuple(int(x) for x in p)
    except ValueError:
        return False
    for lo, hi in VIR:
        if lo <= t <= hi:
            return True
    return False


def get_all_ips():
    import socket as sk
    ips = set()
    try:
        hostname = sk.gethostname()
        for info in sk.getaddrinfo(hostname, None, sk.AF_INET):
            ip = info[4][0]
            if ip != '127.0.0.1' and not _is_virtual(ip):
                ips.add(ip)
    except Exception:
        pass
    return list(ips) if ips else ['127.0.0.1']


def ensure_firewall_open(port):
    if sys.platform != 'win32':
        return True, "OK"
    RN = 'BrewCraft SCADA ' + str(port)
    for name in [RN, 'BrewCraft SCADA']:
        try:
            r = subprocess.run(
                ['netsh', 'advfirewall', 'firewall', 'show',
                 'rule', 'name=' + name],
                capture_output=True, text=True, timeout=4,
                encoding='utf-8', errors='ignore',
            )
            if r.returncode == 0 and name in r.stdout:
                return True, "Already open"
        except Exception:
            pass
    try:
        r = subprocess.run(
            ['netsh', 'advfirewall', 'firewall', 'add', 'rule',
             'name=' + RN, 'dir=in', 'action=allow',
             'protocol=TCP', 'localport=' + str(port),
             'profile=any'],
            capture_output=True, text=True, timeout=10,
            encoding='utf-8', errors='ignore',
        )
        if r.returncode == 0:
            return True, "Opened! (" + RN + ")"
    except Exception:
        pass
    try:
        ps = (
            "New-NetFirewallRule -DisplayName '" + RN + "'"
            " -Direction Inbound -Protocol TCP"
            " -LocalPort " + str(port)
            + " -Action Allow -Profile Any"
            + " -ErrorAction SilentlyContinue"
        )
        r = subprocess.run(
            ['powershell', '-Command', ps],
            capture_output=True, text=True, timeout=10,
            encoding='utf-8', errors='ignore',
        )
        if r.returncode == 0:
            return True, "Opened! (PowerShell)"
    except Exception:
        pass
    return False, "BLOCKED - run setup.bat as Admin"


def open_browser(url, delay=1.5):
    def _o():
        time.sleep(delay)
        try:
            webbrowser.open(url)
        except Exception:
            pass
    threading.Thread(target=_o, daemon=True).start()


def start_vite_dev():
    """Start Vite dev server as a background subprocess."""
    pkg_json = os.path.join(REACT_SRC, 'package.json')
    if not os.path.isfile(pkg_json):
        print("[WARN] new-ui/package.json not found. Skipping Vite.")
        return None

    # Check node_modules exist
    nm = os.path.join(REACT_SRC, 'node_modules')
    if not os.path.isdir(nm):
        print("[WARN] node_modules not found. Run: cd new-ui && npm install")
        print("[WARN] Then run: cd new-ui && npm run build")
        return None

    try:
        npm = 'npm.cmd' if sys.platform == 'win32' else 'npm'
        proc = subprocess.Popen(
            [npm, 'run', 'dev'],
            cwd=REACT_SRC,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True, encoding='utf-8', errors='replace',
        )
        # Wait briefly for Vite to start
        deadline = time.time() + 15
        for line in proc.stdout:
            if time.time() > deadline:
                break
            try:
                print("[Vite] " + line.rstrip())
            except UnicodeEncodeError:
                # Windows GBK fallback: print ASCII-safe version
                print("[Vite] " + line.rstrip().encode('ascii', errors='replace').decode('ascii'))
            if 'Local:' in line or 'localhost:' in line:
                print("[OK] Vite dev server started on http://localhost:5173")
                return proc
        # Check if process is still running
        if proc.poll() is None:
            print("[OK] Vite dev server started on http://localhost:5173")
            return proc
        else:
            # Process exited — read remaining output for diagnostics
            remaining = proc.stdout.read()
            if remaining:
                try:
                    print("[Vite] " + remaining.strip())
                except UnicodeEncodeError:
                    print("[Vite] " + remaining.strip().encode('ascii', errors='replace').decode('ascii'))
    except Exception as e:
        print("[WARN] Failed to start Vite: " + str(e))
    return None


if __name__ == '__main__':
    host = os.environ.get('FLASK_HOST', '0.0.0.0')
    port = int(os.environ.get('FLASK_PORT', '5090'))
    pip = get_local_ip()
    aips = get_all_ips()

    print("--- Firewall ---")
    fw_ok, fw_msg = ensure_firewall_open(port)
    print("  " + fw_msg)

    print("--- Tunnel ---")
    tt = start_public_tunnel(port) or 'none'

    # ── Frontend strategy ──
    vite_proc = None
    frontend_url = None

    if HAS_REACT_BUILD:
        frontend_url = 'http://localhost:' + str(port)
        print("--- Frontend: Built React (new-ui/dist/) ---")
        print("  " + frontend_url)
    else:
        print("--- Frontend: Starting Vite dev server ---")
        vite_proc = start_vite_dev()
        if vite_proc:
            frontend_url = 'http://localhost:5173'
        else:
            frontend_url = 'http://localhost:' + str(port)
            print("[INFO] Vite not available. Serving old frontend.")
            print("[INFO] To use new React UI:")
            print("        cd new-ui && npm install && npm run build")
            print("        Then restart app.py")

    print("--- Starting ---")
    print("=" * 60)
    print("  BrewCraft SCADA v3.2")
    print("  Flask API: http://localhost:" + str(port))
    if frontend_url:
        print("  Frontend:  " + frontend_url)
    if pip != '127.0.0.1':
        print("  LAN:   http://" + pip + ":" + str(port))
        for ip in aips:
            if ip != pip:
                print("         http://" + ip + ":" + str(port))
    print("  Firewall: " + ("OPEN" if fw_ok else "BLOCKED"))
    if tt == 'cloudflared':
        print("  Tunnel: Cloudflare (URL in ~10s)")
        print("  Install: winget install Cloudflare.cloudflared")
    elif tt == 'serveo':
        print("  Tunnel: SSH serveo (URL in ~10s)")
    else:
        print("  Tunnel: NONE - install cloudflared:")
        print("  winget install Cloudflare.cloudflared")
    print("=" * 60)
    print("  Ctrl+C to stop")
    print("")

    open_browser(frontend_url)

    try:
        if not FLASK_DEBUG:
            from waitress import serve
            print(
                ">>> Waitress " + host + ":" + str(port)
            )
            serve(
                app, host=host, port=port,
                threads=8, channel_timeout=30,
            )
        else:
            app.run(host=host, port=port, debug=True)
    except ImportError:
        print(">>> Flask dev server (pip install waitress)")
        try:
            app.run(host=host, port=port, debug=False)
        except KeyboardInterrupt:
            pass
    except KeyboardInterrupt:
        pass
    finally:
        if vite_proc:
            vite_proc.terminate()
            print("  Vite stopped")
        if _tunnel_proc:
            _tunnel_proc.terminate()
            print("  Tunnel closed")
