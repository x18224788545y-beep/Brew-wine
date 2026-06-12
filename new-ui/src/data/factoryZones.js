export const factoryZones = [
  {
    id: "raw",
    title: "原料处理区",
    enTitle: "Raw Materials",
    color: "#9ca3af",
    borderColor: "border-l-gray-500",
    icon: "🏭",
    units: [
      { id: "fbSilo", name: "原料仓", tags: ["rWeight_Ton", "sStatus"], icon: "🏭" },
      { id: "fbMilling", name: "粉碎机组", tags: ["rRPM", "rCurrent"], icon: "⚙️" },
    ],
  },
  {
    id: "brewhouse",
    title: "热工糖化区",
    enTitle: "Brewhouse",
    color: "#f97316",
    borderColor: "border-l-orange-500",
    icon: "🔥",
    units: [
      { id: "fbMashing", name: "糖化锅", tags: ["rTemp", "sStatus"], icon: "🔥" },
      { id: "fbLautering", name: "过滤槽", tags: ["rDiffPress", "bPump"], icon: "🚿" },
      { id: "fbBoiling", name: "煮沸锅", tags: ["rTemp", "bHeating"], icon: "♨️" },
      { id: "fbWhirlpool", name: "回旋沉淀", tags: ["iState", "sStatus"], icon: "🌪️" },
      { id: "fbWortCooling", name: "麦汁冷却", tags: ["rInletTemp", "rOutletTemp"], icon: "❄️" },
    ],
  },
  {
    id: "cellar",
    title: "发酵冷工区",
    enTitle: "Cold Block",
    color: "#3b82f6",
    borderColor: "border-l-blue-500",
    icon: "🍺",
    units: [
      { id: "fbAeration", name: "充氧装置", tags: ["rAirFlow", "rPress"], icon: "💨" },
      { id: "fbFermentation", name: "发酵罐群", tags: ["rTemp", "rPressure"], icon: "🍺" },
      { id: "fbMaturation", name: "熟化罐", tags: ["rTemp", "iDaysRemaining"], icon: "⏳" },
      { id: "fbFiltration", name: "膜过滤机", tags: ["rTurbidityOut", "rDiffPress"], icon: "🧬" },
      { id: "fbCarbonation", name: "碳化混合", tags: ["rCO2_Vol", "rCO2_Flow"], icon: "🫧" },
    ],
  },
  {
    id: "packaging",
    title: "包装成品区",
    enTitle: "Packaging",
    color: "#22c55e",
    borderColor: "border-l-green-500",
    icon: "📦",
    units: [
      { id: "fbFilling", name: "灌装机", tags: ["rSpeedBPH", "diCount"], icon: "🍾" },
      { id: "fbLabeling", name: "贴标机", tags: ["rServoPos", "iLabels"], icon: "🏷️" },
      { id: "fbPacking", name: "装箱机", tags: ["iBoxCount", "sStatus"], icon: "📦" },
    ],
  },
]

// Simulate realtime data for development/demo
export function generateMockData() {
  const mockData = {}
  factoryZones.forEach((zone) => {
    zone.units.forEach((unit) => {
      mockData[unit.id] = {}
      unit.tags.forEach((tag) => {
        let val = "0"
        if (tag.includes("Temp")) val = (20 + Math.random() * 60).toFixed(1) + " ℃"
        else if (tag.includes("Press")) val = (1 + Math.random() * 3).toFixed(2) + " Bar"
        else if (tag === "sStatus") val = Math.random() > 0.1 ? "RUNNING" : "IDLE"
        else if (tag.includes("Speed")) val = Math.floor(Math.random() * 6000) + " BPH"
        else val = String(Math.floor(Math.random() * 100))
        mockData[unit.id][tag] = val
      })
    })
  })
  return mockData
}
