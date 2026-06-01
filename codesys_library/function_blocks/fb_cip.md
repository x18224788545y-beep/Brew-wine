# FB_CIP - 在线清洗功能块

## 功能描述
控制 CIP (Clean-In-Place) 自动清洗工序：预冲洗→碱洗→中间冲洗→酸洗→最终冲洗→消毒。

## IEC 61131-3 ST 代码

```pascal
FUNCTION_BLOCK FB_CIP
VAR_INPUT
    bAuto_Mode      : BOOL;     // 自动模式
    bCmd_Start      : BOOL;     // 启动 CIP
    bCmd_Stop       : BOOL;     // 停止
    bEStop          : BOOL;     // 紧急停止
    rChemLevel      : REAL;     // 化学剂余量 (%)
END_VAR
VAR_OUTPUT
    bPump_CIP       : BOOL;     // CIP 泵
    bValve_Alkali   : BOOL;     // 碱液阀
    bValve_Acid     : BOOL;     // 酸液阀
    bValve_Water    : BOOL;     // 进水阀
    bHeater_CIP     : BOOL;     // CIP 加热
    sStatus         : STRING;   // 状态字符串
    tChemTime       : TIME;     // 化学清洗倒计时
    iStepNo         : INT;      // 步骤号
    bAlarm_ChemLow  : BOOL;     // 化学剂不足
END_VAR
VAR
    tStepTimer      : TIME;
    CIP_STEPS       : ARRAY[1..6] OF STRING :=
        ['Pre-Rinse','Caustic','Mid-Rinse','Acid','Final-Rinse','Sanitize'];
    STEP_TIMES      : ARRAY[1..6] OF TIME :=
        [T#5m, T#30m, T#3m, T#15m, T#5m, T#10m];
END_VAR

IF bEStop THEN
    bPump_CIP := FALSE; bHeater_CIP := FALSE;
    bValve_Alkali := FALSE; bValve_Acid := FALSE; bValve_Water := FALSE;
    sStatus := 'EMERGENCY_STOP'; RETURN;
END_IF

IF bCmd_Stop THEN
    bPump_CIP := FALSE; bHeater_CIP := FALSE;
    bValve_Alkali := FALSE; bValve_Acid := FALSE; bValve_Water := FALSE;
    iStepNo := 0; sStatus := 'STOPPED'; RETURN;
END_IF

IF bCmd_Start AND iStepNo = 0 THEN
    iStepNo := 1; tStepTimer := T#0s;
END_IF

IF iStepNo > 0 AND iStepNo <= 6 THEN
    bPump_CIP := TRUE;
    sStatus := CIP_STEPS[iStepNo];
    tChemTime := STEP_TIMES[iStepNo] - tStepTimer;

    CASE iStepNo OF
        1,3,5:  // 水洗步骤
            bValve_Water := TRUE;
            bValve_Alkali := FALSE; bValve_Acid := FALSE;
            bHeater_CIP := FALSE;
        2:      // 碱洗 (80°C)
            bValve_Alkali := TRUE;
            bValve_Water := FALSE; bValve_Acid := FALSE;
            bHeater_CIP := TRUE;
        4:      // 酸洗 (60°C)
            bValve_Acid := TRUE;
            bValve_Water := FALSE; bValve_Alkali := FALSE;
            bHeater_CIP := TRUE;
        6:      // 消毒
            bValve_Water := TRUE;
            bHeater_CIP := TRUE;
    END_CASE

    tStepTimer := tStepTimer + T#100ms;
    IF tStepTimer >= STEP_TIMES[iStepNo] THEN
        iStepNo := iStepNo + 1;
        tStepTimer := T#0s;
        IF iStepNo > 6 THEN
            bPump_CIP := FALSE; bHeater_CIP := FALSE;
            bValve_Alkali := FALSE; bValve_Acid := FALSE; bValve_Water := FALSE;
            sStatus := 'COMPLETED'; iStepNo := 0;
        END_IF
    END_IF
END_IF

bAlarm_ChemLow := rChemLevel < 10.0;
END_FUNCTION_BLOCK
```

## CIP 工序表
| 步骤 | 名称 | 介质 | 温度 | 时间 |
|------|------|------|------|------|
| 1 | 预冲洗 | 水 | 常温 | 5 min |
| 2 | 碱洗 | NaOH 2% | 80°C | 30 min |
| 3 | 中间冲洗 | 水 | 常温 | 3 min |
| 4 | 酸洗 | HNO3 1% | 60°C | 15 min |
| 5 | 最终冲洗 | 水 | 常温 | 5 min |
| 6 | 消毒 | 热水 | 85°C | 10 min |

## 硬件 I/O
- 1 × CIP 泵接触器
- 3 × 电磁阀 (碱/酸/水)
- 1 × CIP 加热器
- 1 × 液位传感器 (化学剂罐)
- 2 × 温度传感器 (供液/回流)
