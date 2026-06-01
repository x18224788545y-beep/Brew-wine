# BrewCraft CODESYS 库管理

## 概述

本目录包含智能酿酒产线 SCADA 系统所需的全部 CODESYS PLC 库定义、功能块模板和变量映射配置。支持 IEC 61131-3 标准编程（ST结构化文本、LD梯形图、FBD功能块图）。

---

## 库结构

```
codesys_library/
├── README.md                    # 本文件
├── function_blocks/             # 功能块定义
│   ├── fb_mashing.md           # 糖化工段
│   ├── fb_boiling.md           # 煮沸工段
│   ├── fb_lautering.md         # 过滤工段
│   ├── fb_fermentation.md      # 发酵工段
│   ├── fb_cip.md               # CIP 清洗
│   ├── fb_raw_materials.md     # 原料处理
│   └── fb_packaging.md         # 包装工段
├── variable_mapping.json       # 变量映射配置
├── opcua_config.md             # OPC UA 服务器配置
├── alarm_config.md             # 告警阈值与分级
└── plc_io_map.md               # PLC 物理 I/O 映射
```

---

## 在 CODESYS 中导入

1. 打开 CODESYS 项目，右键点击 `Application` → `Add Object` → `POU`
2. 选择对应的功能块类型（FUNCTION_BLOCK）
3. 将对应功能块文件中的 ST 代码复制到 POU 编辑器中
4. 在 `PLC_PRG` 主程序中实例化功能块并调用

---

## 功能块列表

| 功能块 | 名称 | 描述 | I/O 数量 |
|--------|------|------|----------|
| `FB_Mashing` | 糖化控制 | 温度梯度控制、搅拌管理 | 8 输入 / 6 输出 |
| `FB_Boiling` | 煮沸控制 | 加热控制、时间管理、酒花添加 | 7 输入 / 5 输出 |
| `FB_Lautering` | 过滤控制 | 循环泵控制、洗糟阀管理 | 5 输入 / 4 输出 |
| `FB_Fermentation` | 发酵控制 | 温压双控、高压告警 | 6 输入 / 5 输出 |
| `FB_CIP` | 在线清洗 | 清洗工序管理、化学剂定时 | 5 输入 / 4 输出 |
| `FB_RawMaterials` | 原料处理 | 称重、粉碎机控制 | 6 输入 / 5 输出 |
| `FB_Packaging` | 包装控制 | 灌装速度、贴标计数 | 8 输入 / 6 输出 |

---

## 变量命名规范

```
前缀规则:
  r   = REAL     (浮点数)
  i   = INT      (整数)
  di  = DINT     (双整数)
  b   = BOOL     (布尔)
  s   = STRING   (字符串)
  t   = TIME     (时间)

后缀规则:
  _PV    = 过程值 (Process Value)
  _SV    = 设定值 (Set Value)
  _Cmd   = 命令输出
  _Status = 状态反馈
  _Alarm  = 告警信号

示例:
  rTemp_PV    = REAL 类型温度过程值
  bCmd_Mixer  = BOOL 类型搅拌器命令
  sStatus     = STRING 类型状态字符串
```

---

## OPC UA 通信配置

所有功能块变量通过 CODESYS Symbol Configuration 导出为 OPC UA 节点：

- OPC UA Server URL: `opc.tcp://<PLC_IP>:4840`
- 命名空间: `Application.PLC_PRG`
- 安全策略: None (开发) / Basic256Sha256 (生产)
- 采样间隔: 250ms (高速变量) / 1000ms (普通变量)

---

## 告警分级体系

| 级别 | 颜色 | 示例 | 动作 |
|------|------|------|------|
| CRITICAL | 红色 | 发酵高压 > 3.5 Bar | 紧急停止 |
| HIGH | 橙色 | 煮沸温度 > 105°C | 自动降功率 |
| MEDIUM | 黄色 | 糖化温度偏移 ±3°C | 操作员通知 |
| LOW | 蓝色 | CIP 化学剂不足 | 日志记录 |
