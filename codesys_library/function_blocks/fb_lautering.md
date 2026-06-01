# FB_Lautering - 过滤工段功能块

## 功能描述
控制麦汁过滤过程，包括麦汁回流循环、洗糟水添加、压差监控。

## IEC 61131-3 ST 代码

```pascal
FUNCTION_BLOCK FB_Lautering
VAR_INPUT
    rDiffPress      : REAL;     // 压差 (Bar)
    bAuto_Mode      : BOOL;     // 自动模式
    bCmd_Start      : BOOL;     // 启动命令
    bCmd_Stop       : BOOL;     // 停止命令
    bEStop          : BOOL;     // 紧急停止
END_VAR
VAR_OUTPUT
    iStep           : INT;      // 当前步骤
    bPump_Recirc    : BOOL;     // 循环泵运行
    bValve_Sparge   : BOOL;     // 洗糟阀开启
    sStatus         : STRING;   // 状态字符串
    bAlarm_HighDiff : BOOL;     // 高差压告警
END_VAR
VAR
    tStepTimer      : TIME;     // 步骤计时器
    rSpargeFlow     : REAL;     // 洗糟流量
END_VAR

IF bEStop THEN
    bPump_Recirc := FALSE;
    bValve_Sparge := FALSE;
    sStatus := 'EMERGENCY_STOP';
    RETURN;
END_IF

CASE iStep OF
    0:  // 待机
        bPump_Recirc := FALSE;
        bValve_Sparge := FALSE;
        sStatus := 'IDLE';
        IF bCmd_Start THEN iStep := 1; END_IF

    1:  // 麦汁回流 (建立滤层)
        bPump_Recirc := TRUE;
        bValve_Sparge := FALSE;
        sStatus := 'RECIRCULATING';
        IF tStepTimer >= T#10m THEN
            iStep := 2;
            tStepTimer := T#0s;
        END_IF

    2:  // 过滤 + 洗糟
        bPump_Recirc := TRUE;
        bValve_Sparge := TRUE;
        sStatus := 'SPARGING';
        IF tStepTimer >= T#90m THEN
            iStep := 3;
        END_IF

    3:  // 完成
        bPump_Recirc := FALSE;
        bValve_Sparge := FALSE;
        sStatus := 'COMPLETED';
END_CASE

tStepTimer := tStepTimer + T#100ms;
bAlarm_HighDiff := rDiffPress > 3.0;
END_FUNCTION_BLOCK
```

## 硬件 I/O
- 1 × 差压变送器
- 1 × 循环泵接触器
- 1 × 洗糟电磁阀
- 1 × 流量计 (洗糟水)
