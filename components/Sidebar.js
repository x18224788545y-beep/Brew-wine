// Sidebar.js - 侧边栏组件

class Sidebar {
    constructor(containerId, activeTab, onTabChange) {
        this.container = document.getElementById(containerId);
        this.activeTab = activeTab || 'overview';
        this.onTabChange = onTabChange;
        this.factoryZones = window.factoryZones || [];
        this.render();
    }

    render() {
        if (!this.container) return;

        this.container.innerHTML = `
            <div class="w-64 h-screen bg-gray-900 border-r border-gray-800 flex flex-col shadow-2xl z-20">
                <!-- Logo区 -->
                <div class="p-6 border-b border-gray-800">
                    <h1 class="text-2xl font-black italic tracking-wider text-white">
                        <span class="text-cyan-400">SMART</span> BREW
                    </h1>
                    <p class="text-xs text-gray-500 mt-1">SCADA SYSTEM v2.0</p>
                </div>

                <!-- 导航菜单 -->
                <nav class="flex-1 p-4 space-y-2">
                    <!-- 全厂总览按钮 -->
                    <button
                        id="sidebar-overview-btn"
                        class="w-full flex items-center px-4 py-3 rounded-lg transition-all duration-200 group ${this.activeTab === 'overview' ? 'bg-cyan-900/30 text-cyan-400 border border-cyan-500/30' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}"
                    >
                        <span class="text-xl mr-3">🌐</span>
                        <span class="font-medium">全厂总览 (Overview)</span>
                    </button>

                    <div class="text-xs text-gray-600 font-bold uppercase mt-6 mb-2 px-4">Production Zones</div>

                    <!-- 动态生成各车间按钮 -->
                    ${this.factoryZones.map((zone) => `
                        <button
                            id="sidebar-${zone.id}-btn"
                            class="w-full flex items-center px-4 py-3 rounded-lg transition-all duration-200 border border-transparent ${this.activeTab === zone.id ? `bg-gray-800 text-white ${zone.borderColor}` : 'text-gray-400 hover:bg-gray-800 hover:text-gray-200'}"
                        >
                            <span class="text-xl mr-3 ${zone.color}">${zone.units[0].icon}</span>
                            <div class="text-left">
                                <span class="block font-medium text-sm">${zone.title}</span>
                            </div>
                        </button>
                    `).join('')}
                </nav>

                <!-- 底部状态 -->
                <div class="p-4 border-t border-gray-800 bg-gray-900/50">
                    <div class="flex items-center gap-2">
                        <div class="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                        <span class="text-xs text-gray-400">System Online: KepServerEX</span>
                    </div>
                </div>
            </div>
        `;

        this.attachEventListeners();
    }

    attachEventListeners() {
        // 全厂总览按钮事件
        document.getElementById('sidebar-overview-btn').addEventListener('click', () => {
            this.setActiveTab('overview');
        });

        // 各车间按钮事件
        this.factoryZones.forEach((zone) => {
            const btn = document.getElementById(`sidebar-${zone.id}-btn`);
            if (btn) {
                btn.addEventListener('click', () => {
                    this.setActiveTab(zone.id);
                });
            }
        });
    }

    setActiveTab(tabId) {
        this.activeTab = tabId;
        this.render();
        if (this.onTabChange) {
            this.onTabChange(tabId);
        }
    }

    getActiveTab() {
        return this.activeTab;
    }
}

// 导出类
try {
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = Sidebar;
    } else {
        window.Sidebar = Sidebar;
    }
} catch (e) {
    window.Sidebar = Sidebar;
}