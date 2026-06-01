#!/bin/bash
# ═══════════════════════════════════════════════
#  BrewCraft SCADA - Docker 一键部署脚本
#  智能酿酒产线监控系统 v3.0
# ═══════════════════════════════════════════════
set -e

RED='\033[0;31m'; GREEN='\033[0;32m'; BLUE='\033[0;34m'; CYAN='\033[0;36m'; NC='\033[0m'
logo() { echo -e "${CYAN}  BrewCraft — Smart Brewery SCADA  v3.0${NC}"; echo ""; }
ok() { echo -e "  ${GREEN}✓${NC} $1"; }
info() { echo -e "  ${BLUE}→${NC} $1"; }
err() { echo -e "  ${RED}✗${NC} $1"; }

check_docker() {
    if ! command -v docker &>/dev/null; then
        err "未检测到 Docker，请先安装 Docker Desktop"
        echo "  下载: https://www.docker.com/products/docker-desktop"
        exit 1
    fi
    ok "Docker 已就绪 ($(docker --version | cut -d' ' -f3 | tr -d ','))"
}

create_env() {
    if [ ! -f .env ]; then
        cp .env.example .env 2>/dev/null && ok "已创建 .env 配置文件" || true
    fi
}

get_ip() {
    case "$(uname -s)" in
        Darwin) ipconfig getifaddr en0 2>/dev/null || echo "localhost" ;;
        Linux)  hostname -I 2>/dev/null | awk '{print $1}' || echo "localhost" ;;
        *)      echo "localhost" ;;
    esac
}

# ─── Main ───
logo

MODE="${1:-mock}"
case "$MODE" in
    mock|dev)
        echo -e "${GREEN}══════════ 模拟数据模式 ══════════${NC}"
        echo "  无需数据库和 PLC 硬件，使用内置数据生成器"
        echo ""
        check_docker
        create_env
        info "构建并启动容器..."
        docker compose up --build -d brewery-web
        IP=$(get_ip)
        echo ""
        echo -e "${GREEN}══════════ 启动成功 ══════════${NC}"
        echo ""
        echo "  本机访问:  http://localhost:5000"
        [ "$IP" != "localhost" ] && echo "  局域网访问: http://${IP}:5000"
        echo ""
        info "查看日志: docker compose logs -f brewery-web"
        info "停止服务: ./run.sh stop"
        ;;

    production|prod)
        echo -e "${BLUE}══════════ 生产模式 ══════════${NC}"
        echo "  需要 MySQL 数据库连接"
        echo ""
        check_docker
        create_env
        info "构建并启动 Web + MySQL..."
        BREW_MODE=production docker compose --profile production up --build -d
        IP=$(get_ip)
        echo ""
        echo -e "${BLUE}══════════ 启动成功 ══════════${NC}"
        echo ""
        echo "  SCADA:  http://localhost:5000"
        echo "  MySQL:  localhost:3307"
        [ "$IP" != "localhost" ] && echo "  局域网:  http://${IP}:5000"
        ;;

    full|all)
        echo -e "${CYAN}══════════ 完整栈模式 ══════════${NC}"
        echo "  Web + MySQL + InfluxDB + Grafana"
        echo ""
        check_docker
        create_env
        info "构建并启动全部服务..."
        docker compose --profile full up --build -d
        IP=$(get_ip)
        echo ""
        echo -e "${CYAN}══════════ 启动成功 ══════════${NC}"
        echo ""
        echo "  SCADA:    http://localhost:5000"
        echo "  Grafana:  http://localhost:3000  (admin / brewery_admin)"
        echo "  InfluxDB: http://localhost:8086"
        [ "$IP" != "localhost" ] && echo "  局域网:    http://${IP}:5000"
        ;;

    tunnel)
        echo -e "${CYAN}══════════ 公网隧道模式 ══════════${NC}"
        echo "  通过 ngrok 生成公网 URL，任何设备均可访问"
        echo ""
        python3 tunnel.py
        ;;

    network|setup)
        echo -e "${BLUE}══════════ 网络配置 ══════════${NC}"
        echo ""
        info "本机网络信息:"
        ifconfig 2>/dev/null | grep "inet " | grep -v 127.0.0.1 || ip addr show 2>/dev/null | grep "inet " | grep -v 127.0.0.1
        echo ""
        info "请确保防火墙放行端口 5000"
        info "Mac: 系统设置 → 网络 → 防火墙 → 允许传入连接"
        info "Linux: sudo ufw allow 5000/tcp"
        ;;

    stop|down)
        echo "停止并移除所有容器..."
        docker compose --profile full --profile production down 2>/dev/null || true
        ok "已停止"
        ;;

    restart)
        info "重启容器..."
        docker compose restart brewery-web 2>/dev/null || docker compose up -d brewery-web
        ok "已重启"
        ;;

    logs)
        docker compose logs -f brewery-web
        ;;

    status)
        docker compose ps
        ;;

    clean)
        echo "清理所有数据 (不可恢复!)"
        read -p "确认? [y/N] " yn
        if [ "$yn" = "y" ] || [ "$yn" = "Y" ]; then
            docker compose --profile full --profile production down -v 2>/dev/null || true
            rm -f .env users.json brewery_data.json
            ok "已清理"
        else
            info "已取消"
        fi
        ;;

    *)
        echo "用法: ./run.sh <命令>"
        echo ""
        echo "命令:"
        echo "  mock        模拟数据模式 (默认) — 一键启动，无需任何硬件"
        echo "  production  生产模式 — 连接 MySQL + PLC"
        echo "  full        完整技术栈 — 含 Grafana + InfluxDB"
        echo "  tunnel      公网隧道 — 生成 URL 任何设备可访问"
        echo "  network     网络诊断 — 查看 IP 和防火墙信息"
        echo "  stop        停止并移除所有容器"
        echo "  restart     重启 Web 服务"
        echo "  logs        查看实时日志"
        echo "  status      查看容器运行状态"
        echo "  clean       清理所有数据 (含数据库卷)"
        ;;
esac
