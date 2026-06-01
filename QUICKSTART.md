# BrewCraft SCADA — 组员快速上手指南

## 1. 环境准备（选一种）

### 方式 A: Docker（推荐 — 无需安装 Python）
1. 安装 Docker Desktop: https://www.docker.com/products/docker-desktop
2. 双击 `run.bat`（Windows）或终端运行 `./run.sh mock`（Mac/Linux）
3. 浏览器打开 `http://localhost:5000`

### 方式 B: Python 直接运行
```bash
pip install flask waitress
python app.py
```
浏览器打开 `http://localhost:5000`

## 2. 注册并登录

1. 点"创建账户"标签
2. 输入用户名（≥3字符）和密码（≥6字符）
3. 点"创建账户"
4. 切回"登录"标签，输入刚注册的账号密码
5. 登录成功 → 进入仪表盘

## 3. 仪表盘功能

- **左侧导航**: 总览 → 糖化 → 煮沸 → 过滤 → 发酵 → CIP
- **3D 罐体**: 鼠标拖拽旋转，滚轮缩放
- **控制面板**: 每个工段底部有紧急停止、启动/停止/复位按钮
- **数据记录**: 点击右上角"记录快照"保存当前数据

## 4. 在其他设备访问

### 局域网（同一 WiFi）
1. 运行 `setup_network.bat`（Windows）配置防火墙
2. 查看显示的局域网 IP，如 `http://192.168.1.100:5000`
3. 其他设备浏览器输入该地址

### 公网（任何网络）
```bash
python tunnel.py setup     # 首次: 选择方案 1 (ngrok)
python tunnel.py           # 之后每次
```
把显示的公网 URL 发给队友即可

## 5. 常见问题

| 问题 | 解决 |
|------|------|
| 端口被占用 | 修改 `.env` 中 `WEB_PORT=5001` |
| 无法访问 | 运行 `setup_network.bat` 配置防火墙 |
| 其他设备连不上 | 使用 `python tunnel.py` 公网隧道 |
| Docker 启动失败 | 确保 Docker Desktop 正在运行 |
| 忘记密码 | 删除 `users.json` 重新注册 |

## 6. 项目文件说明

```
核心文件 (必须保留):
  app.py            后端服务
  index.html        前端页面
  requirements.txt  依赖列表

Docker 部署:
  Dockerfile       镜像构建
  docker-compose.yml 服务编排
  run.bat / run.sh 启动脚本

CODESYS 库 (PLC 开发用):
  codesys_library/  功能块 + 变量映射

网络工具:
  tunnel.py        公网隧道
  setup_network.bat 防火墙配置
```
