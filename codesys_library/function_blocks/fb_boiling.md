# FB_Boiling - 煮沸工段功能块

## 功能描述
控制麦汁煮沸过程，包括加热升温、沸腾保持、酒花定时添加和总时间管理。

## IEC 61131-3 ST 结构化文本实现

```pascal
FUNCTION_BLOCK FB_Boiling
VAR_INPUT
    rTemp_PV        : REAL;     // 当前温度 (°C)
    rBoilSet_Temp   : REAL := 100.0;  // 沸腾目标温度
    bAuto_Mode      : BOOL;     // 自动模式
    bCmd_Start      : BOOL;     // 启动命令
    bCmd_Stop       : BOOL;     // 停止命令
    bEStop          : BOOL;     // 紧急停止
    tTotalBoilTime  : TIME := T#90m;  // 总煮沸时间
END_VAR
VAR_OUTPUT
    bBoilingActive  : BOOL;     // 沸腾进行中
    bCmd_Heater     : BOOL;     // 加热器命令
    bCmd_HopAddition : BOOL;    // 酒花添加信号
    rHeatPower      : REAL;     // 加热功率 (0-100%)
    sStatus         : STRING;   // 状态字符串
    tElapsedTime    : TIME;     // 已用时间
    bAlarm_OverTemp : BOOL;     // 超温告警
    bAlarm_TimeOut  : BOOL;     // 超时告警
END_VAR
VAR
    bReachedBoil    : BOOL;     // 已达沸腾温度
    tPhaseTimer     : TIME;     // 阶段计时器
    iHopCount       : INT;      // 酒花添加计数
    PID_Controller  : PID;      // PID 控制器
    rBoilPower      : REAL := 80.0;  // 沸腾维持功率
END_VAR

// ---- 主控制逻辑 ----
IF bEStop THEN
    bCmd_Heater := FALSE;
    bBoilingActive := FALSE;
    bCmd_HopAddition := FALSE;
    rHeatPower := 0.0;
    sStatus := 'EMERGENCY_STOP';
    RETURN;
END_IF

IF NOT bAuto_Mode THEN
    sStatus := 'MANUAL_MODE';
    RETURN;
END_IF

IF bCmd_Start AND NOT bBoilingActive THEN
    bBoilingActive := TRUE;
    tElapsedTime := T#0s;
    tPhaseTimer := T#0s;
    bReachedBoil := FALSE;
    iHopCount := 0;
END_IF

IF bCmd_Stop AND bBoilingActive THEN
    bBoilingActive := FALSE;
    bCmd_Heater := FALSE;
    rHeatPower := 0.0;
    sStatus := 'STOPPED';
    RETURN;
END_IF

IF bBoilingActive THEN
    // 升温阶段: 全功率加热至沸腾
    IF NOT bReachedBoil THEN
        rHeatPower := 100.0;
        bCmd_Heater := TRUE;
        sStatus := 'HEATING_UP';
        IF rTemp_PV >= 98.0 THEN
            bReachedBoil := TRUE;
            rHeatPower := 85.0;  // 降至维持功率
        END_IF
    ELSE
        // 沸腾保持阶段
        sStatus := 'BOILING';
        rHeatPower := rBoilPower;
        bCmd_Heater := rTemp_PV < 99.0;
    END_IF

    // 酒花添加时序 (示例: 60分钟工艺)
    // 苦花: 沸腾后 0 min; 香花: 沸腾后 45 min; 末花: 沸腾后 55 min
    IF bReachedBoil AND tPhaseTimer >= T#0s AND iHopCount = 0 THEN
        bCmd_HopAddition := TRUE;   // 添加苦花
        iHopCount := 1;
    ELSIF bReachedBoil AND tPhaseTimer >= T#45m AND iHopCount = 1 THEN
        bCmd_HopAddition := TRUE;   // 添加香花
        iHopCount := 2;
    ELSIF bReachedBoil AND tPhaseTimer >= T#55m AND iHopCount = 2 THEN
        bCmd_HopAddition := TRUE;   // 添加末花
        iHopCount := 3;
    ELSE
        bCmd_HopAddition := FALSE;
    END_IF

    // 时间管理
    tElapsedTime := tElapsedTime + T#100ms;
    IF bReachedBoil THEN
        tPhaseTimer := tPhaseTimer + T#100ms;
    END_IF

    // 完成检测
    IF tElapsedTime >= tTotalBoilTime THEN
        bBoilingActive := FALSE;
        bCmd_Heater := FALSE;
        rHeatPower := 0.0;
        sStatus := 'COMPLETED';
    END_IF
END_IF

// 告警
bAlarm_OverTemp := rTemp_PV > 105.0;
bAlarm_TimeOut := tElapsedTime > (tTotalBoilTime + T#10m);
END_FUNCTION_BLOCK
```

## 酒花添加方案 (示例：60分钟煮沸)

| 时间点 | 酒花类型 | α-酸含量 | 添加量 | 作用 |
|--------|----------|----------|--------|------|
| 0 min (沸腾开始) | 苦花 (Magnum) | 12-14% | 0.5 g/L | 苦味 |
| 45 min | 香花 (Cascade) | 5-7% | 0.3 g/L | 香气 |
| 55 min | 末花 (Citra) | 11-13% | 0.2 g/L | 风味 |

## 硬件 I/O 需求
- 2 × PT100 温度传感器
- 1 × 固态继电器/SCR (大功率加热)
- 1 × 酒花添加执行器 (气动/电动)
- 1 × 液位传感器 (防干烧)
