# MySQL密码重置脚本
# 需要以管理员身份运行PowerShell

Write-Host "=== MySQL Root密码重置脚本 ===" -ForegroundColor Green
Write-Host "本脚本将帮助您重置MySQL root密码"
Write-Host "=" * 50

# 停止MySQL服务
Write-Host "\n1. 停止MySQL服务..." -ForegroundColor Yellow
try {
    Stop-Service -Name mysql -Force
    Write-Host "✅ MySQL服务已停止"
} catch {
    Write-Host "❌ 停止MySQL服务失败: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# 找到MySQL的安装目录
$mysqlBins = @(
    "C:\Program Files\MySQL\MySQL Server 8.0\bin",
    "C:\Program Files (x86)\MySQL\MySQL Server 8.0\bin",
    "C:\MySQL\bin",
    "D:\Program Files\MySQL\MySQL Server 8.0\bin"
)

$mysqlBinDir = $null
foreach ($dir in $mysqlBins) {
    if (Test-Path "$dir\mysqld.exe") {
        $mysqlBinDir = $dir
        break
    }
}

if (-not $mysqlBinDir) {
    Write-Host "❌ 未找到MySQL安装目录" -ForegroundColor Red
    Write-Host "请手动输入MySQL的bin目录路径:"
    $mysqlBinDir = Read-Host
    
    if (-not (Test-Path "$mysqlBinDir\mysqld.exe")) {
        Write-Host "❌ 无效的MySQL目录" -ForegroundColor Red
        exit 1
    }
}

Write-Host "✅ 找到MySQL安装目录: $mysqlBinDir" -ForegroundColor Green

# 以跳过权限检查的方式启动MySQL
Write-Host "\n2. 以跳过权限检查的方式启动MySQL..." -ForegroundColor Yellow

# 创建临时脚本目录
$tempDir = "$env:TEMP\mysql_reset"
if (-not (Test-Path $tempDir)) {
    New-Item -ItemType Directory -Path $tempDir | Out-Null
}

# 创建启动脚本
$startScript = "$tempDir\start_mysql.ps1"
@"
Set-Location "$mysqlBinDir"
.mysqld.exe --skip-grant-tables --console
"@ | Out-File -FilePath $startScript -Encoding utf8

# 在新窗口中启动MySQL
Start-Process powershell -ArgumentList "-ExecutionPolicy Bypass -File $startScript"
Write-Host "✅ MySQL已在新窗口中启动（跳过权限检查）"
Write-Host "请等待3-5秒，让MySQL完全启动..."
Start-Sleep -Seconds 5

# 获取新密码
Write-Host "\n3. 设置新的root密码:"
$newPassword = Read-Host -Prompt "请输入新密码"
$confirmPassword = Read-Host -Prompt "请再次输入密码确认"

if ($newPassword -ne $confirmPassword) {
    Write-Host "❌ 两次输入的密码不一致" -ForegroundColor Red
    exit 1
}

# 创建重置密码的SQL脚本
$resetSql = "$tempDir\reset_password.sql"
@"
USE mysql;
ALTER USER 'root'@'localhost' IDENTIFIED BY '$newPassword';
FLUSH PRIVILEGES;
EXIT;
"@ | Out-File -FilePath $resetSql -Encoding utf8

# 执行SQL脚本
Write-Host "\n4. 执行密码重置SQL脚本..." -ForegroundColor Yellow

$mysqlClient = "$mysqlBinDir\mysql.exe"
if (Test-Path $mysqlClient) {
    try {
        & $mysqlClient -u root < $resetSql
        Write-Host "✅ 密码重置成功!" -ForegroundColor Green
    } catch {
        Write-Host "❌ 执行SQL脚本失败: $($_.Exception.Message)" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "❌ 未找到mysql.exe客户端" -ForegroundColor Red
    exit 1
}

# 重启MySQL服务
Write-Host "\n5. 重启MySQL服务..." -ForegroundColor Yellow

# 关闭之前的MySQL窗口（通过进程ID）
$mysqlProcesses = Get-Process | Where-Object { $_.ProcessName -eq "mysqld" }
foreach ($process in $mysqlProcesses) {
    try {
        Stop-Process -Id $process.Id -Force
        Write-Host "✅ MySQL进程已终止"
    } catch {
        Write-Host "⚠️  终止MySQL进程失败: $($_.Exception.Message)" -ForegroundColor Yellow
    }
}

# 启动MySQL服务
try {
    Start-Service -Name mysql
    Write-Host "✅ MySQL服务已启动" -ForegroundColor Green
} catch {
    Write-Host "❌ 启动MySQL服务失败: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# 测试新密码
Write-Host "\n6. 测试新密码..." -ForegroundColor Yellow

try {
    $testSql = "SELECT VERSION();"
    $result = & $mysqlClient -u root -p$newPassword -e $testSql
    Write-Host "✅ 新密码测试成功!" -ForegroundColor Green
    Write-Host "MySQL版本: $result" -ForegroundColor Cyan
} catch {
    Write-Host "❌ 新密码测试失败: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# 更新应用配置
Write-Host "\n7. 更新应用配置..." -ForegroundColor Yellow

try {
    # 更新app.py
    $appFile = "$PSScriptRoot\app.py"
    if (Test-Path $appFile) {
        (Get-Content $appFile) -replace "'password': '.*',", "'password': '$newPassword'," | Set-Content $appFile
        Write-Host "✅ app.py配置已更新"
    }
    
    # 更新test_db.py
    $testFile = "$PSScriptRoot\test_db.py"
    if (Test-Path $testFile) {
        (Get-Content $testFile) -replace "'password': '.*',", "'password': '$newPassword'," | Set-Content $testFile
        Write-Host "✅ test_db.py配置已更新"
    }
    
} catch {
    Write-Host "⚠️  更新应用配置失败: $($_.Exception.Message)" -ForegroundColor Yellow
}

Write-Host "\n=== 密码重置完成! ===" -ForegroundColor Green
Write-Host "新密码: $newPassword" -ForegroundColor Cyan
Write-Host "请妥善保管此密码!"
Write-Host "=" * 50