# FB_Mashing - 糖化工段功能块

## 功能描述
控制糖化过程中的温度爬升、保温阶段和搅拌器运行。支持多步糖化工艺（蛋白休止→糖化→灭酶）。

## IEC 61131-3 ST 结构化文本实现

```pascal
FUNCTION_BLOCK FB_Mashing
VAR_INPUT
    rTemp_PV        : REAL;     // 当前温度 (°C)
    rSet_Temp_Sacc  : REAL;     // 糖化设定温度 (°C)
    eStep           : INT;      // 当前工艺步骤
    bAuto_Mode      : BOOL;     // 自动模式
    bCmd_Start      : BOOL;     // 启动命令
    bCmd_Stop       : BOOL;     // 停止命令
    bEStop          : BOOL;     // 紧急停止
    rWaterFlow_PV   : REAL;     // 进水流量 (L/min)
END_VAR
VAR_OUTPUT
    bCmd_Mixer      : BOOL;     // 搅拌器运行命令
    bCmd_Heater     : BOOL;     // 加热器命令
    bCmd_WaterValve : BOOL;     // 进水阀命令
    rHeatPower      : REAL;     // 加热功率 (0-100%)
    sStatus         : STRING;   // 状态字符串
    bAlarm_TempHigh : BOOL;     // 超温告警
END_VAR
VAR
    rTempDeviation  : REAL;     // 温度偏差
    ePrevStep       : INT;      // 上一工艺步骤
    tStepTimer      : TIME;     // 当前步骤计时器
    PID_Controller  : PID;      // PID 温度控制器
END_VAR

// ---- 主控制逻辑 ----
IF bEStop THEN
    bCmd_Heater := FALSE;
    bCmd_Mixer := FALSE;
    bCmd_WaterValve := FALSE;
    rHeatPower := 0.0;
    sStatus := 'EMERGENCY_STOP';
    RETURN;
END_IF

IF NOT bAuto_Mode THEN
    sStatus := 'MANUAL_MODE';
    RETURN;
END_IF

// 温度 PID 控制
rTempDeviation := rSet_Temp_Sacc - rTemp_PV;
PID_Controller(
    SETPOINT := rSet_Temp_Sacc,
    ACTUAL := rTemp_PV,
    KP := 2.5,
    TN := T#120s,
    TV := T#30s
);
rHeatPower := LIMIT(0.0, PID_Controller.Y, 100.0);

// 工艺步骤管理
CASE eStep OF
    0:  // 待机
        bCmd_Heater := FALSE;
        bCmd_Mixer := FALSE;
        bCmd_WaterValve := FALSE;
        sStatus := 'IDLE';

    1:  // 进水阶段
        bCmd_WaterValve := TRUE;
        bCmd_Mixer := FALSE;
        bCmd_Heater := FALSE;
        sStatus := 'FILLING_WATER';
        IF rTemp_PV > 35.0 THEN eStep := 2; END_IF

    2:  // 蛋白休止 (45-55°C)
        bCmd_WaterValve := FALSE;
        bCmd_Mixer := TRUE;
        bCmd_Heater := rHeatPower > 5.0;
        sStatus := 'PROTEIN_REST';
        IF rTemp_PV >= 52.0 AND tStepTimer >= T#20m THEN
            eStep := 3;
            tStepTimer := T#0s;
        END_IF

    3:  // 糖化阶段 (62-72°C)
        bCmd_Mixer := TRUE;
        bCmd_Heater := rHeatPower > 3.0;
        sStatus := 'SACCHARIFICATION';
        IF rTemp_PV >= rSet_Temp_Sacc - 0.5 AND tStepTimer >= T#60m THEN
            eStep := 4;
            tStepTimer := T#0s;
        END_IF

    4:  // 灭酶阶段 (76-78°C)
        bCmd_Mixer := TRUE;
        bCmd_Heater := rHeatPower > 3.0;
        sStatus := 'MASH_OUT';
        IF rTemp_PV >= 76.0 AND tStepTimer >= T#10m THEN
            eStep := 5;
        END_IF

    5:  // 完成
        bCmd_Heater := FALSE;
        bCmd_Mixer := FALSE;
        sStatus := 'COMPLETED';
END_CASE

// 告警检测
bAlarm_TempHigh := rTemp_PV > (rSet_Temp_Sacc + 5.0);

// 计时器累加
tStepTimer := tStepTimer + T#100ms;
END_FUNCTION_BLOCK
```

## 工艺参数表

| 步骤 | 名称 | 温度范围 | 时间 | 搅拌 |
|------|------|----------|------|------|
| 0 | 待机 | - | - | OFF |
| 1 | 进水 | 室温→35°C | 自动 | OFF |
| 2 | 蛋白休止 | 45-55°C | 20 min | ON |
| 3 | 糖化 | 62-72°C | 60 min | ON |
| 4 | 灭酶 | 76-78°C | 10 min | ON |
| 5 | 完成 | - | - | OFF |

## 硬件 I/O 需求
- 2 × PT100 温度传感器 (罐体中部 + 底部)
- 1 × 流量计 (进水管道)
- 1 × 固态继电器 (加热器控制)
- 1 × 接触器 (搅拌电机)
- 1 × 电磁阀 (进水)
