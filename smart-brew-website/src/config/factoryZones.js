export const factoryZones = [
  {
    id: 'raw',
    title: '原料处理工段',
    enTitle: 'Raw Materials Handling',
    color: 'text-gray-400',
    borderColor: 'border-l-gray-500',
    bgGradient: 'from-gray-800/60 to-gray-900/80',
    dotColor: 'bg-gray-400',
    units: [
      { id: 'fbSilo', name: '原料仓', tags: ['rWeight_Ton', 'sStatus'], icon: '🏭' },
      { id: 'fbMilling', name: '粉碎机组', tags: ['rRPM', 'rCurrent'], icon: '⚙️' },
    ],
  },
  {
    id: 'brewhouse',
    title: '热工糖化车间',
    enTitle: 'Brewhouse & Heating',
    color: 'text-orange-500',
    borderColor: 'border-l-orange-500',
    bgGradient: 'from-orange-900/10 to-gray-900/80',
    dotColor: 'bg-orange-500',
    units: [
      { id: 'fbMashing', name: '糖化锅', tags: ['rTemp', 'sStatus'], icon: '🔥' },
      { id: 'fbLautering', name: '过滤槽', tags: ['rDiffPress', 'bPump'], icon: '🚿' },
      { id: 'fbBoiling', name: '煮沸锅', tags: ['rTemp', 'bHeating'], icon: '♨️' },
      { id: 'fbWhirlpool', name: '回旋沉淀', tags: ['iState', 'sStatus'], icon: '🌪️' },
      { id: 'fbWortCooling', name: '麦汁冷却', tags: ['rInletTemp', 'rOutletTemp'], icon: '❄️' },
    ],
  },
  {
    id: 'cellar',
    title: '冷工发酵车间',
    enTitle: 'Cold Block / Cellar',
    color: 'text-blue-500',
    borderColor: 'border-l-blue-500',
    bgGradient: 'from-blue-900/10 to-gray-900/80',
    dotColor: 'bg-blue-500',
    units: [
      { id: 'fbAeration', name: '充氧装置', tags: ['rAirFlow', 'rPress'], icon: '💨' },
      { id: 'fbFermentation', name: '发酵罐群', tags: ['rTemp', 'rPressure'], icon: '🍺' },
      { id: 'fbMaturation', name: '熟化罐', tags: ['rTemp', 'iDaysRemaining'], icon: '⏳' },
      { id: 'fbFiltration', name: '膜过滤机', tags: ['rTurbidityOut', 'rDiffPress'], icon: '🧬' },
      { id: 'fbCarbonation', name: '碳化混合', tags: ['rCO2_Vol', 'rCO2_Flow'], icon: '🫧' },
    ],
  },
  {
    id: 'packaging',
    title: '包装成品车间',
    enTitle: 'Packaging Line',
    color: 'text-green-500',
    borderColor: 'border-l-green-500',
    bgGradient: 'from-green-900/10 to-gray-900/80',
    dotColor: 'bg-green-500',
    units: [
      { id: 'fbFilling', name: '灌装机', tags: ['rSpeedBPH', 'diCount'], icon: '🍾' },
      { id: 'fbLabeling', name: '贴标机', tags: ['rServoPos', 'iLabels'], icon: '🏷️' },
      { id: 'fbPacking', name: '装箱机', tags: ['iBoxCount', 'sStatus'], icon: '📦' },
    ],
  },
]

export const siteConfig = {
  name: 'Smart Brew',
  tagline: '智能酿酒产线监控系统',
  version: '2.0.0',
  description: '新一代工业 SCADA 平台，实现从原料到包装的全流程数字化监控',
}
