// 暗黑风格的设备卡片组件 (原生 JavaScript 实现)
// 使用 Tailwind CSS 样式，可直接集成到现有 HTML 中

class MachineCard {
  constructor(container, options) {
    // 接受DOM元素或ID字符串
    this.container = typeof container === 'string' ? document.getElementById(container) : container;
    this.options = {
      name: '设备',
      id: 'machine-001',
      data: {},
      icon: '🏭',
      status: false,
      ...options
    };
    this.render();
  }

  // 更新卡片状态
  updateStatus(newStatus) {
    this.options.status = newStatus;
    const statusDot = this.container.querySelector('.machine-status-dot');
    statusDot.className = `w-3 h-3 rounded-full ${newStatus ? 'bg-green-500 animate-pulse shadow-[0_0_8px_rgba(0,255,0,0.6)]' : 'bg-gray-500'} transition-colors duration-300`;
  }

  // 更新卡片数据
  updateData(newData) {
    this.options.data = { ...this.options.data, ...newData };
    const dataContainer = this.container.querySelector('.machine-data');
    dataContainer.innerHTML = this.renderData();
  }

  // 渲染数据部分
  renderData() {
    return Object.entries(this.options.data)
      .map(([key, value]) => `
        <div class="flex justify-between text-sm border-b border-gray-700 pb-1">
          <span class="text-gray-400">${key}</span>
          <span class="text-cyan-300 font-mono font-bold">${value}</span>
        </div>
      `)
      .join('');
  }

  // 渲染整个卡片
  render() {
    const statusColor = this.options.status ? 'bg-green-500 animate-pulse shadow-[0_0_8px_rgba(0,255,0,0.6)]' : 'bg-gray-500';
    
    this.container.innerHTML = `
      <div class="bg-gray-800 rounded-lg p-4 shadow-lg hover:shadow-xl transition-all duration-200">
        <!-- 标题栏 -->
        <div class="flex justify-between items-center mb-3">
          <div class="flex items-center gap-2">
            <span class="text-2xl">${this.options.icon}</span>
            <h3 class="text-white font-bold text-lg">${this.options.name}</h3>
          </div>
          <!-- 呼吸灯状态点 -->
          <div class="machine-status-dot w-3 h-3 rounded-full ${statusColor}"></div>
        </div>

        <!-- 数据展示区 -->
        <div class="machine-data space-y-2">
          ${this.renderData()}
        </div>
        
        <!-- 底部 ID 标识 -->
        <div class="mt-3 text-xs text-gray-600 uppercase tracking-widest text-right">
          ${this.options.id}
        </div>
      </div>
    `;
  }
}

// 导出组件，便于在其他文件中使用
if (typeof module !== 'undefined' && module.exports) {
  module.exports = MachineCard;
} else {
  window.MachineCard = MachineCard;
}