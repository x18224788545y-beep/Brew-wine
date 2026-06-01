class App {
    constructor() {
        // 状态管理：当前选中的标签页和实时数据
        this.activeTab = 'overview';
        this.realtimeData = {};
        this.factoryZones = window.factoryZones || [];
        this.container = document.getElementById('app-container');
        this.init();
    }

    init() {
        // 初始化数据更新和渲染
        this.setupDataUpdate();
        this.render();
    }

    // 数据模拟功能 - 每2秒生成随机数据
    setupDataUpdate() {
        setInterval(() => {
            const mockData = {};
            this.factoryZones.forEach(zone => {
                zone.units.forEach(unit => {
                    mockData[unit.id] = {};
                    unit.tags.forEach(tag => {
                        let val = "0";
                        if (tag.includes("Temp")) val = (20 + Math.random() * 60).toFixed(1) + " ℃";
                        else if (tag.includes("Press")) val = (1 + Math.random() * 3).toFixed(2) + " Bar";
                        else if (tag === "sStatus") val = Math.random() > 0.1 ? "RUNNING" : "IDLE";
                        else val = (Math.random() * 100).toFixed(0);
                        mockData[unit.id][tag] = val;
                    });
                });
            });
            this.realtimeData = mockData;
            this.renderContent(); // 更新视图
        }, 2000);
    }

    // 渲染单个区域详情
    renderZoneDetail(zone) {
        return `
            <div class="animate-fade-in-up">
                <header class="mb-8 p-6 rounded-xl border-l-4 ${zone.borderColor} bg-gray-800/40 backdrop-blur">
                    <h2 class="text-3xl font-bold text-white flex items-center gap-3">
                        <span class="text-4xl">${zone.units[0].icon}</span>
                        ${zone.title}
                    </h2>
                    <p class="text-gray-400 mt-1 font-mono tracking-wide uppercase opacity-70">
                        ${zone.enTitle} • ${zone.units.length} Units Active
                    </p>
                </header>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    ${zone.units.map((unit) => `
                        <div id="card-${zone.id}-${unit.id}"></div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    // 渲染总览页
    renderOverview() {
        return `
            <div class="space-y-8 animate-fade-in">
                <h2 class="text-2xl font-bold text-white mb-6">全厂生产实时总览 (Plant Overview)</h2>
                ${this.factoryZones.map((zone) => `
                    <div>
                        <h3 class="${zone.color} text-lg font-semibold mb-3 flex items-center gap-2">
                            <span class="w-2 h-2 rounded-full bg-current"></span>
                            ${zone.title}
                        </h3>
                        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                            ${zone.units.map((unit) => `
                                <div class="bg-gray-800/60 p-3 rounded border border-gray-700 hover:border-gray-500 transition-colors">
                                    <div class="flex justify-between items-center mb-2">
                                        <span class="text-xl">${unit.icon}</span>
                                        <div class="w-2 h-2 rounded-full bg-green-500"></div>
                                    </div>
                                    <div class="text-sm font-bold text-gray-200">${unit.name}</div>
                                    <div class="text-xs text-gray-500">${unit.id}</div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    // 主渲染逻辑
    render() {
        this.container.innerHTML = `
            <div class="flex min-h-screen bg-gray-950 text-white font-sans selection:bg-cyan-500 selection:text-black">
                <!-- 左侧固定侧边栏 -->
                <div id="sidebar-container"></div>

                <!-- 右侧动态内容区 -->
                <main class="flex-1 p-8 overflow-y-auto h-screen relative">
                    <!-- 背景装饰光 -->
                    <div class="fixed top-0 right-0 w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-3xl pointer-events-none"></div>

                    <!-- 动态切换视图 -->
                    <div id="dynamic-content"></div>
                </main>
            </div>
        `;

        // 初始化侧边栏
        this.initSidebar();
        // 渲染初始内容
        this.renderContent();
    }

    // 初始化侧边栏
    initSidebar() {
        this.sidebar = new Sidebar('sidebar-container', this.activeTab, (tab) => {
            this.activeTab = tab;
            this.renderContent();
        });
    }

    // 渲染内容区域
    renderContent() {
        const contentContainer = document.getElementById('dynamic-content');
        if (this.activeTab === 'overview') {
            contentContainer.innerHTML = this.renderOverview();
        } else {
            const currentZone = this.factoryZones.find(z => z.id === this.activeTab);
            if (currentZone) {
                contentContainer.innerHTML = this.renderZoneDetail(currentZone);
                // 渲染设备卡片
                this.renderMachineCards(currentZone);
            }
        }
    }

    // 渲染设备卡片
    renderMachineCards(zone) {
        zone.units.forEach(unit => {
            const cardContainer = document.getElementById(`card-${zone.id}-${unit.id}`);
            if (cardContainer) {
                new MachineCard(cardContainer, {
                    id: unit.id,
                    name: unit.name,
                    icon: unit.icon,
                    data: this.realtimeData[unit.id] || {},
                    className: zone.bgGradient,
                    status: true
                });
            }
        });
    }
}

// 导出到全局作用域
window.App = App;