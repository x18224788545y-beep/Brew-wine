// 核心数据获取与可视化逻辑 - 啤酒厂SCADA系统前端核心
let currentData = {};

// 实时数据获取与可视化主函数
async function fetchData() {
    try {
        // 从后端API获取PLC实时生产数据
        const response = await fetch('/api/data');
        const data = await response.json();
        currentData = data;
        
        // 隐藏连接错误提示
        document.getElementById('error-banner').classList.add('hidden');

        // --- 糖化锅可视化 (核心设备示例) ---
        const mashTemp = data['PLC_PRG.fbMash.rTemp_PV'] || 0;
        // 液体高度随温度动态变化 (0-100%)
        document.getElementById('mash_liquid').style.height = `${mashTemp}%`;
        // 显示当前温度数值
        document.getElementById('mash_temp').innerText = mashTemp.toFixed(1);
        
        // 搅拌器状态控制 (旋转动画切换)
        const mashMixer = data['PLC_PRG.fbMash.bCmd_Mixer'];
        const mixerIcon = document.getElementById('mash_mixer_icon');
        if(mashMixer) {
            mixerIcon.classList.add('animate-spin'); // 启动旋转动画
            document.getElementById('mash_mixer_led').className = "w-3 h-3 rounded-full bg-green-500 shadow-[0_0_8px_#22c55e]";
        } else {
            mixerIcon.classList.remove('animate-spin'); // 停止旋转
            document.getElementById('mash_mixer_led').className = "w-3 h-3 rounded-full bg-slate-600";
        }

        // --- 煮沸锅可视化 (沸腾效果示例) ---
        const boilTemp = data['PLC_PRG.fbBoil.rTemp_PV'] || 0;
        document.getElementById('boil_liquid').style.height = `${Math.min(100, boilTemp)}%`;
        const isBoiling = data['PLC_PRG.fbBoil.bBoilingActive'];
        const bubbleBox = document.getElementById('boil_bubbles');
        isBoiling ? bubbleBox.classList.remove('hidden') : bubbleBox.classList.add('hidden');

    } catch (error) {
        // 显示后端连接错误提示
        document.getElementById('error-banner').classList.remove('hidden');
    }
}

// 每秒自动刷新一次数据，实现实时监控
setInterval(fetchData, 1000);
fetchData(); // 初始页面加载时立即获取数据