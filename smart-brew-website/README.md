# Smart Brew SCADA — 智能酿酒产线监控系统

## 快速开始

### 方式一：直接使用（推荐，无需安装）
直接在浏览器中打开 `index.html` 即可运行。所有依赖通过 CDN 加载。

### 方式二：Vue 开发模式
```bash
npm install
npm run dev     # 开发服务器 http://localhost:5173
npm run build   # 生产构建到 dist/
```

## 部署到公网

### Vercel（推荐）
1. 将项目推送到 GitHub
2. 在 [vercel.com](https://vercel.com) 导入仓库
3. 无需任何配置，自动部署
4. 获得 `https://你的项目.vercel.app` 域名
5. 可绑定自定义域名

### Netlify
1. 推送项目到 GitHub
2. 在 [netlify.com](https://netlify.com) 导入仓库
3. 部署命令留空（纯静态站点）
4. 发布目录设为 `.`（根目录）

### 任意静态托管
将整个 `smart-brew-website` 文件夹上传到任何静态文件服务器即可。

## 项目结构
```
smart-brew-website/
├── index.html          # 主入口（完整SPA应用）
├── vercel.json         # Vercel部署配置
├── netlify.toml        # Netlify部署配置
├── package.json        # Vue开发依赖
├── vite.config.js      # Vite构建配置
├── src/                # Vue源码
│   ├── App.vue
│   ├── main.js
│   ├── router/
│   ├── stores/
│   ├── views/
│   ├── components/
│   │   ├── landing/    # 着陆页组件
│   │   └── dashboard/  # 仪表盘组件
│   └── config/
└── public/
```

## 页面路由
- `#/` — 产品着陆页（公开）
- `#login` — 登录页面
- `#dashboard` — SCADA监控面板（需登录）
- 其他 — 404页面

## 功能特性
- 产品着陆页：Hero区、功能介绍、系统架构、统计数据、CTA
- 登录系统：演示环境任意用户名密码可登录
- SCADA仪表盘：4大车间15+设备实时监控
- 暗黑主题：专业工业风格设计
- 响应式布局：适配PC、平板、手机
- 零依赖部署：单文件即可运行
