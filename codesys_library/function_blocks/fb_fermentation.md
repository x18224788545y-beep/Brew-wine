# FB_Fermentation - 发酵工段功能块

## 功能描述
控制发酵罐温度和压力，包含降温控制、高压保护和告警管理。

## IEC 61131-3 ST 代码

```pascal
FUNCTION_BLOCK FB_Fermentation
VAR_INPUT
    rTemp_PV        : REAL;     // 当前温度 (°C)
    rPressure_PV    : REAL;     // 当前压力 (Bar)
    rSet_Temp       : REAL;     // 设定温度 (通常 10-20°C)
    bAuto_Mode      : BOOL;     // 自动模式
    bCmd_Start      : BOOL;     // 启动命令
    bEStop          : BOOL;     // 紧急停止
END_VAR
VAR_OUTPUT
    bCmd_Cooling    : BOOL;     // 冷却阀命令
    bCmd_Heating    : BOOL;     // 加热命令
    bAlarm_HighPres : BOOL;     // 高压告警
    bAlarm_HighTemp : BOOL;     // 高温告警
    sStatus         : STRING;   // 状态字符串
END_VAR
VAR
    PID_Temp        : PID;      // 温度 PID
    PID_Press       : PID;      // 压力 PID
    rCoolingPower   : REAL;     // 冷却功率
END_VAR

IF bEStop THEN
    bCmd_Cooling := FALSE;
    bCmd_Heating := FALSE;
    sStatus := 'EMERGENCY_STOP';
    RETURN;
END_IF

// 温度控制 (冷却优先)
PID_Temp(SETPOINT := rSet_Temp, ACTUAL := rTemp_PV,
    KP := 3.0, TN := T#180s, TV := T#45s);
rCoolingPower := LIMIT(0.0, PID_Temp.Y, 100.0);

IF rTemp_PV > rSet_Temp + 0.5 THEN
    bCmd_Cooling := TRUE;
    bCmd_Heating := FALSE;
    sStatus := 'COOLING';
ELSIF rTemp_PV < rSet_Temp - 0.5 THEN
    bCmd_Cooling := FALSE;
    bCmd_Heating := TRUE;
    sStatus := 'HEATING';
ELSE
    bCmd_Cooling := FALSE;
    bCmd_Heating := FALSE;
    sStatus := 'STABLE';
END_IF

// 告警
bAlarm_HighPres := rPressure_PV > 3.5;
bAlarm_HighTemp := rTemp_PV > 25.0;

// 高压自动保护
IF rPressure_PV > 4.0 THEN
    bAlarm_HighPres := TRUE;
    sStatus := 'CRITICAL_PRESSURE';
END_IF
END_FUNCTION_BLOCK
```

## 发酵工艺参数
| 参数 | 艾尔 (Ale) | 拉格 (Lager) |
|------|-----------|-------------|
| 温度 | 18-22°C | 10-14°C |
| 压力 | 0.5-1.5 Bar | 0.5-1.5 Bar |
| 周期 | 5-7 天 | 14-21 天 |

## 硬件 I/O
- 2 × PT100 温度传感器 (上/下)
- 1 × 压力变送器
- 1 × 冷却电磁阀 (乙二醇)
- 1 × 加热器 (小功率)
