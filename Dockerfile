# BrewCraft SCADA - Production Dockerfile
# 智能酿酒产线监控系统 — 多设备可访问的 Web 服务

FROM python:3.11-slim-bookworm

LABEL maintainer="BrewCraft Team"
LABEL description="Smart Brewery SCADA v3.0 - Production Web Service"
LABEL version="3.0"

WORKDIR /app

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    BREW_MODE=mock \
    FLASK_HOST=0.0.0.0 \
    FLASK_PORT=5000 \
    FLASK_DEBUG=false

RUN apt-get update && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app.py .
COPY index.html .

RUN mkdir -p /app/data && chmod 755 /app/data

VOLUME ["/app/data"]

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD curl -f http://localhost:5000/api/health || exit 1

EXPOSE 5000

# 使用 Waitress 生产服务器运行
CMD ["python", "app.py"]
