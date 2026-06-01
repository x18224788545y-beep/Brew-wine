# BrewCraft — Smart Brewery SCADA v3.0

智能酿酒产线实时监控系统。3D 可视化 · 实时数据 · 工业级控制面板 · 多设备远程访问。

---

## 项目概述

BrewCraft 是一个基于 Web 的 SCADA 系统，用于监控和控制啤酒酿造全过程。支持糖化、煮沸、过滤、发酵、CIP 清洗五大工段的实时数据可视化，内置 Three.js 3D 罐体模型（可拖拽旋转）、工业级控制面板（紧急停止、启动/停止/复位），并支持通过 ngrok / Cloudflare 隧道在任意设备上远程访问。

### 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | HTML5 + Tailwind CSS + Three.js (3D) + Font Awesome |
| 后端 | Python Flask + Waitress (生产服务器) |
| 数据库 | JSON 文件 (默认) / MySQL 8.0 (生产模式) |
| PLC 通信 | OPC UA (CODESYS) / Modbus TCP (预留) |
| 部署 | Docker + Docker Compose + ngrok/Cloudflare 隧道 |
| CODESYS | IEC 61131-3 ST 功能块 (codesys_library/) |

### 运行模式

| 模式 | 命令 | 需要 |
|------|------|------|
| 模拟数据 | `run.bat mock` | 无 |
| 生产模式 | `run.bat production` | MySQL + PLC |
| 完整栈 | `run.bat full` | MySQL + InfluxDB + Grafana |

---

## 快速开始（3 步启动）

### 前置要求

- Python 3.9+ 或 Docker Desktop
- Windows / macOS / Linux

### 方式 A：Docker 一键启动（推荐）

```bash
# Windows
run.bat mock

# Linux/Mac
./run.sh mock
```

浏览器打开 `http://localhost:5000`，先点"创建账户"注册，然后登录。

### 方式 B：直接运行

```bash
pip install flask waitress
python app.py
```

浏览器打开 `http://localhost:5000`。

### 在其他设备访问

```bash
# 终端 1: 启动服务
run.bat mock

# 终端 2: 启动固定网址隧道
run.bat setup    # 首次: 选择 ngrok, 注册免费账号, 获取固定域名
run.bat tunnel   # 之后每次: 一键启动固定网址
```

把公网 URL 发给队友即可访问。

---

## 项目结构

```
brew wine/
├── app.py                    # Flask 后端 (API + 认证 + 模拟数据)
├── index.html                # 前端 SPA (登录 + 3D 仪表盘 + 控制面板)
├── requirements.txt          # Python 依赖
├── Dockerfile                # Docker 镜像构建
├── docker-compose.yml        # 多服务编排
├── init.sql                  # MySQL 表结构
├── .env.example              # 环境变量模板
├── run.bat / run.sh          # 一键启动脚本
├── tunnel.py                 # 公网隧道 (ngrok/Cloudflare/Localtunnel)
├── setup_network.bat         # Windows 防火墙配置
├── network_test.html         # 跨设备连接诊断
├── codesys_library/          # CODESYS PLC 库管理
│   ├── README.md             # 库结构说明
│   ├── variable_mapping.json # 变量映射配置
│   └── function_blocks/      # 功能块 ST 代码
│       ├── fb_mashing.md     # 糖化工段
│       ├── fb_boiling.md     # 煮沸工段
│       ├── fb_lautering.md   # 过滤工段
│       ├── fb_fermentation.md # 发酵工段
│       └── fb_cip.md         # CIP 清洗
└── grafana/                  # Grafana 配置 (可选)
    └── datasources/
```

---

## API 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/` | 前端页面 |
| POST | `/api/auth/register` | 用户注册 |
| POST | `/api/auth/login` | 用户登录 |
| POST | `/api/auth/logout` | 退出登录 |
| GET | `/api/auth/session` | 会话检查 |
| GET | `/api/data` | 实时过程数据 |
| POST | `/api/save` | 保存数据快照 |
| GET | `/api/health` | 健康检查 |
| GET | `/api/network` | 网络诊断 |

---

## 从模拟切换到真实设备

将 `.env` 中的 `BREW_MODE` 改为 `production`，配置：

```env
BREW_MODE=production
DB_HOST=192.168.1.xxx
DB_PASSWORD=your_password
OPC_URL=opc.tcp://192.168.1.xxx:4840
```

CODESYS 端需将 `codesys_library/function_blocks/` 中的 ST 代码导入 PLC 项目，并配置 Symbol Configuration 导出 OPC UA 节点。

---

## 发给组员

将整个 `brew wine/` 文件夹打包（排除 `.venv/`）发给组员。组员拿到后：

```bash
cd "brew wine"
pip install flask waitress
python app.py
```

或使用 Docker：

```bash
docker compose up --build -d brewery-web
```

访问 `http://localhost:5000` → 注册 → 登录 → 完整仪表盘。
