// processConfig.js 
export const factoryZones = [ 
  { 
    id: "raw", // 导航用的唯一ID 
    title: "原料处理工段", 
    enTitle: "Raw Materials Handling", 
    color: "text-gray-400", // 侧栏图标颜色 
    borderColor: "border-gray-500", // 顶栏装饰色 
    bgGradient: "from-gray-800 to-gray-900", // 卡片背景微调 
    units: [ 
      { id: "fbSilo", name: "原料仓", tags: ["rWeight_Ton", "sStatus"], icon: "🏭" }, 
      { id: "fbMilling", name: "粉碎机组", tags: ["rRPM", "rCurrent"], icon: "⚙️" } 
    ] 
  }, 
  { 
    id: "brewhouse", 
    title: "热工糖化车间", 
    enTitle: "Brewhouse & Heating", 
    color: "text-orange-500", 
    borderColor: "border-orange-500", 
    bgGradient: "from-orange-900/20 to-gray-900", 
    units: [ 
      { id: "fbMashing", name: "糖化锅", tags: ["rTemp", "sStatus"], icon: "🔥" }, 
      { id: "fbLautering", name: "过滤槽", tags: ["rDiffPress", "bPump"], icon: "🚿" }, 
      { id: "fbBoiling", name: "煮沸锅", tags: ["rTemp", "bHeating"], icon: "♨️" }, 
      { id: "fbWhirlpool", name: "回旋沉淀", tags: ["iState", "sStatus"], icon: "🌪️" }, 
      { id: "fbWortCooling", name: "麦汁冷却", tags: ["rInletTemp", "rOutletTemp"], icon: "❄️" } 
    ] 
  }, 
  { 
    id: "cellar", 
    title: "冷工发酵车间", 
    enTitle: "Cold Block / Cellar", 
    color: "text-blue-500", 
    borderColor: "border-blue-500", 
    bgGradient: "from-blue-900/20 to-gray-900", 
    units: [ 
      { id: "fbAeration", name: "充氧装置", tags: ["rAirFlow", "rPress"], icon: "💨" }, 
      { id: "fbFermentation", name: "发酵罐群", tags: ["rTemp", "rPressure"], icon: "🍺" }, 
      { id: "fbMaturation", name: "熟化罐", tags: ["rTemp", "iDaysRemaining"], icon: "⏳" }, 
      { id: "fbFiltration", name: "膜过滤机", tags: ["rTurbidityOut", "rDiffPress"], icon: "🧬" }, 
      { id: "fbCarbonation", name: "碳化混合", tags: ["rCO2_Vol", "rCO2_Flow"], icon: "🫧" } 
    ] 
  }, 
  { 
    id: "packaging", 
    title: "包装成品车间", 
    enTitle: "Packaging Line", 
    color: "text-green-500", 
    borderColor: "border-green-500", 
    bgGradient: "from-green-900/20 to-gray-900", 
    units: [ 
      { id: "fbFilling", name: "灌装机", tags: ["rSpeedBPH", "diCount"], icon: "🍾" }, 
      { id: "fbLabeling", name: "贴标机", tags: ["rServoPos", "iLabels"], icon: "🏷️" }, 
      { id: "fbPacking", name: "装箱机", tags: ["iBoxCount", "sStatus"], icon: "📦" } 
    ] 
  } 
 ];