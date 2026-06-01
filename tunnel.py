#!/usr/bin/env python3
"""
BrewCraft SCADA - 固定网址公网隧道
支持三种免费隧道方案，对外提供固定 URL

方案 1: ngrok 静态域名  (推荐 — 免费固定域名, 需注册)
方案 2: Cloudflare Tunnel (免费 — 无需注册, trycloudflare.com)
方案 3: Localtunnel        (免费 — 自定义子域名)

用法:
  python tunnel.py              # 自动选择上次使用的方案
  python tunnel.py ngrok        # 使用 ngrok
  python tunnel.py cloudflare   # 使用 Cloudflare Tunnel
  python tunnel.py localtunnel  # 使用 Localtunnel
  python tunnel.py setup        # 配置向导
"""

import subprocess, sys, os, time, json, platform, shutil

CONFIG_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".tunnel_config.json")
PORT = int(os.environ.get("FLASK_PORT", "5000"))

# ═══════════════════════════════════════════════
# 配置管理
# ═══════════════════════════════════════════════

def load_config():
    if os.path.exists(CONFIG_FILE):
        with open(CONFIG_FILE) as f:
            return json.load(f)
    return {"provider": None, "ngrok_token": None, "ngrok_domain": None, "lt_subdomain": "brewcraft"}

def save_config(cfg):
    with open(CONFIG_FILE, "w") as f:
        json.dump(cfg, f, indent=2)

# ═══════════════════════════════════════════════
# 方案 1: ngrok (支持固定静态域名)
# ═══════════════════════════════════════════════

def ensure_ngrok(cfg):
    try:
        from pyngrok import ngrok, conf
        return ngrok, conf
    except ImportError:
        print("[*] 安装 pyngrok...")
        subprocess.check_call([sys.executable, "-m", "pip", "install", "pyngrok", "--break-system-packages", "--quiet"])
        from pyngrok import ngrok, conf
        return ngrok, conf

def setup_ngrok(cfg):
    """配置 ngrok authtoken 和静态域名"""
    print()
    print("═" * 60)
    print("  ngrok 配置")
    print("═" * 60)
    print()
    print("  ngrok 提供免费静态域名 (每个账号 1 个)")
    print("  1. 打开 https://dashboard.ngrok.com/signup 注册")
    print("  2. 登录后复制 authtoken")
    print("  3. 在 Domains 页面申请免费静态域名")
    print()

    token = input(f"  authtoken [{cfg.get('ngrok_token','')[:20]}...]: ").strip()
    if token:
        cfg["ngrok_token"] = token

    domain = input(f"  静态域名 (如 xxx.ngrok-free.app) [{cfg.get('ngrok_domain','')}]: ").strip()
    if domain:
        cfg["ngrok_domain"] = domain

    cfg["provider"] = "ngrok"
    save_config(cfg)
    print(f"  [OK] 配置已保存")
    return cfg

def run_ngrok(cfg):
    ngrok_mod, conf = ensure_ngrok(cfg)

    if not cfg.get("ngrok_token"):
        print("[!] 未配置 ngrok authtoken")
        cfg = setup_ngrok(cfg)

    conf.get_default().auth_token = cfg["ngrok_token"]

    domain = cfg.get("ngrok_domain", "")
    try:
        if domain:
            print(f"[*] 启动 ngrok 隧道 → {domain}:{PORT}")
            tunnel = ngrok_mod.connect(PORT, "http", domain=domain)
        else:
            print(f"[*] 启动 ngrok 隧道 (随机域名)...")
            tunnel = ngrok_mod.connect(PORT, "http")

        url = tunnel.public_url

        # 如果使用的是随机域名，提示用户去申请静态域名
        if not domain:
            print()
            print("  ⚠ 当前使用随机域名 (每次启动会变)")
            print("  要使用固定域名，请运行: python tunnel.py setup")
            print()

        show_url(url, "ngrok")
        wait_forever(tunnel, ngrok_mod)

    except Exception as e:
        err = str(e)
        if "ERR_NGROK_344" in err or "account" in err.lower():
            print(f"[!] 认证失败，重新配置...")
            cfg["ngrok_token"] = None
            save_config(cfg)
            run_ngrok(cfg)
        elif "domain" in err.lower() or "reserved" in err.lower():
            print(f"[!] 域名错误: {err}")
            print("  请确认已在 ngrok 控制台申请了免费静态域名")
            print("  地址: https://dashboard.ngrok.com/cloud-edge/domains")
            cfg["ngrok_domain"] = None
            save_config(cfg)
            run_ngrok(cfg)
        else:
            raise

# ═══════════════════════════════════════════════
# 方案 2: Cloudflare Tunnel (cloudflared)
# ═══════════════════════════════════════════════

def find_cloudflared():
    """查找 cloudflared 二进制文件"""
    path = shutil.which("cloudflared")
    if path:
        return path
    # 也检查项目目录
    local = os.path.join(os.path.dirname(__file__), "cloudflared")
    if os.path.exists(local):
        return local
    if platform.system() == "Windows" and os.path.exists(local + ".exe"):
        return local + ".exe"
    return None

def install_cloudflared():
    """安装 cloudflared"""
    system = platform.system()
    print()
    print("[*] Cloudflare Tunnel 需要 cloudflared 工具")
    print()

    if system == "Windows":
        print("  Windows 安装:")
        print("  1. 下载: https://github.com/cloudflare/cloudflared/releases/latest")
        print("     选择 cloudflared-windows-amd64.exe")
        print("  2. 重命名为 cloudflared.exe 放到项目目录")
        print(f"     即: {os.path.dirname(__file__)}")
        print()
        input("  完成后按回车继续...")
    elif system == "Darwin":
        print("  brew install cloudflared")
        subprocess.call(["brew", "install", "cloudflared"])
    else:  # Linux
        print("  curl -L https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64 -o cloudflared")
        print("  chmod +x cloudflared")
        print("  sudo mv cloudflared /usr/local/bin/")
        print()
        input("  完成后按回车继续...")

    return find_cloudflared()

def run_cloudflare(cfg):
    cf = find_cloudflared()
    if not cf:
        cf = install_cloudflared()
    if not cf:
        print("[!] 未找到 cloudflared")
        return

    cfg["provider"] = "cloudflare"
    save_config(cfg)

    print(f"[*] 启动 Cloudflare Tunnel → localhost:{PORT}")
    # cloudflared 会输出 trycloudflare.com 的固定子域名
    # 这个域名在 cloudflared 进程存活期间保持不变
    proc = subprocess.Popen(
        [cf, "tunnel", "--url", f"http://localhost:{PORT}"],
        stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
        text=True, bufsize=1
    )

    url = None
    print()
    try:
        for line in proc.stdout:
            line = line.strip()
            if "trycloudflare.com" in line:
                # 提取 URL
                import re
                match = re.search(r'https://[a-z0-9-]+\.trycloudflare\.com', line)
                if match:
                    url = match.group(0)
                    show_url(url, "Cloudflare")
            elif "error" in line.lower():
                print(f"  [cloudflared] {line}")
    except KeyboardInterrupt:
        pass
    finally:
        proc.terminate()
        print("\n[OK] Cloudflare 隧道已关闭")

    if not url:
        print("[!] 未能获取 Cloudflare URL")

# ═══════════════════════════════════════════════
# 方案 3: Localtunnel (自定义子域名)
# ═══════════════════════════════════════════════

def ensure_localtunnel():
    try:
        subprocess.check_call(["npx", "--version"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    except Exception:
        print("[!] 需要 Node.js/npm 才能使用 Localtunnel")
        print("  安装: https://nodejs.org/")
        sys.exit(1)

def run_localtunnel(cfg):
    ensure_localtunnel()

    subdomain = cfg.get("lt_subdomain", "brewcraft")
    print()
    subdomain = input(f"  自定义子域名 [{subdomain}]: ").strip() or subdomain
    cfg["lt_subdomain"] = subdomain
    cfg["provider"] = "localtunnel"
    save_config(cfg)

    url = f"https://{subdomain}.loca.lt"
    print(f"[*] 启动 Localtunnel → {url} (指向 localhost:{PORT})")
    print("  首次访问需要输入本机 IP 验证 (显示在浏览器页面)")

    proc = subprocess.Popen(
        ["npx", "localtunnel", "--port", str(PORT), "--subdomain", subdomain],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
    )

    show_url(url, "Localtunnel")
    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        proc.terminate()
        print("\n[OK] Localtunnel 已关闭")

# ═══════════════════════════════════════════════
# 通用工具
# ═══════════════════════════════════════════════

def show_url(url, provider):
    print()
    print("╔══════════════════════════════════════════╗")
    print("║   ✓ 隧道已建立                           ║")
    print(f"║   方案: {provider:<32}║")
    print(f"║   公网: {url:<32}║")
    print(f"║   本机: http://localhost:{PORT:<22}║")
    print("╠══════════════════════════════════════════╣")
    print("║  在任何设备的浏览器输入上方公网地址       ║")
    print("║  即可访问 SCADA 监控系统                 ║")
    print("╚══════════════════════════════════════════╝")
    print()
    print("  按 Ctrl+C 关闭隧道")
    print()

def wait_forever(tunnel, ngrok_mod):
    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("\n[*] 关闭隧道...")
        ngrok_mod.disconnect(tunnel.public_url)
        print("[OK] 已关闭")

# ═══════════════════════════════════════════════
# 主入口
# ═══════════════════════════════════════════════

def print_help():
    print("用法: python tunnel.py [命令]")
    print()
    print("命令:")
    print("  (无参数)     使用上次保存的方案")
    print("  ngrok        使用 ngrok (免费固定域名)")
    print("  cloudflare   使用 Cloudflare Tunnel (免费)")
    print("  localtunnel  使用 Localtunnel (免费, 自定义子域名)")
    print("  setup        重新配置隧道方案")
    print("  status       查看当前配置")
    print()
    print("推荐方案:")
    print("  ngrok        — 注册后获得永久固定域名 (如 xxx.ngrok-free.app)")
    print("  cloudflare   — 无需注册, 但域名在进程重启后会变")

def show_status(cfg):
    print()
    print(f"  当前方案: {cfg.get('provider') or '未配置'}")
    print(f"  ngrok 域名: {cfg.get('ngrok_domain') or '未设置'}")
    print(f"  lt 子域名:  {cfg.get('lt_subdomain', '')}")
    print(f"  本地端口:   {PORT}")
    print()
    print("  运行 'python tunnel.py setup' 重新配置")

def setup_wizard(cfg):
    print()
    print("═" * 60)
    print("  BrewCraft - 隧道方案配置向导")
    print("═" * 60)
    print()
    print("  选择隧道方案:")
    print("  1. ngrok        — 推荐, 永久固定域名 (需免费注册)")
    print("  2. Cloudflare   — 首次启动自动安装, 免注册")
    print("  3. Localtunnel  — 自定义子域名 (需 Node.js)")
    print()
    choice = input("  选择 [1/2/3]: ").strip()

    if choice == "1":
        cfg = setup_ngrok(cfg)
    elif choice == "2":
        cfg["provider"] = "cloudflare"
        save_config(cfg)
        print("  [OK] 已选择 Cloudflare Tunnel")
    elif choice == "3":
        subdomain = input("  自定义子域名 [brewcraft]: ").strip() or "brewcraft"
        cfg["lt_subdomain"] = subdomain
        cfg["provider"] = "localtunnel"
        save_config(cfg)
        print(f"  [OK] 子域名: {subdomain}.loca.lt")
    else:
        print("  无效选择")
        return

    print()
    print("  配置完成! 运行 python tunnel.py 启动隧道")
    print()

def main():
    cfg = load_config()
    cmd = sys.argv[1] if len(sys.argv) > 1 else (cfg.get("provider") or "")

    if cmd in ("help", "-h", "--help"):
        print_help()
    elif cmd == "status":
        show_status(cfg)
    elif cmd == "setup":
        setup_wizard(cfg)
    elif cmd == "ngrok":
        run_ngrok(cfg)
    elif cmd in ("cloudflare", "cf"):
        run_cloudflare(cfg)
    elif cmd in ("localtunnel", "lt"):
        run_localtunnel(cfg)
    elif not cmd:
        print("[!] 未配置隧道方案")
        print("  请先运行: python tunnel.py setup")
    else:
        print(f"[!] 未知命令: {cmd}")
        print_help()

if __name__ == "__main__":
    main()
