from opcua import Client

# 【关键】CoDeSys 默认端口是 4840，绝对不是 49320
url = "opc.tcp://localhost:4840"
client = Client(url)

try:
    print(f"--- 正在尝试连接 CoDeSys: {url} ---")
    client.connect()
    print("✅ 连接成功！(确认连上了 CoDeSys)")

    # 扫描 CoDeSys 的特定路径
    # CoDeSys 的变量通常在 ns=4 或 ns=3 下面的 Resources -> Application -> PLC_PRG
    # 我们直接尝试探测
    
    print("\n--- 开始深度搜索变量 ---")
    
    # 你的 CSV 里提到的变量名
    target_var = "PLC_PRG.fbMash.rTemp_PV"
    
    found = False
    # 遍历常见的 Namespace
    for ns in range(2, 6):
        # 尝试 CoDeSys 常见的两种前缀格式
        prefixes = [
            f"|var|CODESYS Control Win V3 x64.Application.",
            f"Application.",
            f"|var|CODESYS Control Win V3.Application."
        ]
        
        for prefix in prefixes:
            node_str = f"ns={ns};s={prefix}{target_var}"
            try:
                node = client.get_node(node_str)
                # 尝试读一下值，如果不报错说明就是它
                val = node.get_value()
                print(f"\n🎉🎉🎉 找到啦！！！")
                print(f"Namespace (ns): {ns}")
                print(f"前缀 (Prefix): {prefix}")
                print(f"完整 NodeID: {node_str}")
                print(f"当前值: {val}")
                found = True
                break
            except Exception:
                continue
        if found: break

    if not found:
        print("\n❌ 依然未找到变量。")
        print("当前连接的服务器是正确的 (CoDeSys)，但路径不对。")
        print("请确认 CoDeSys '符号配置' 中是否真的勾选并下载了变量。")
        
        # 打印根目录下的对象帮助排查
        print("\n当前服务器根节点内容 (用于确认是否连对服务器):")
        objects = client.get_objects_node()
        for child in objects.get_children():
            print(f" - {child.get_browse_name().Name}")

except Exception as e:
    print(f"\n❌ 连接失败: {e}")
    print("请检查：")
    print("1. CoDeSys 软 PLC 是否已启动？(右下角图标是否是绿色)")
    print("2. 端口 4840 是否被防火墙拦截？")

finally:
    try:
        client.disconnect()
    except:from opcua import Client
import sys

# CoDeSys 默认地址
url = "opc.tcp://localhost:4840"
client = Client(url)

# ==========================================
# 【关键】在这里填入你的 CoDeSys 管理员账号密码
# 通常用户名是 Administrator
# 密码是你第一次启动 PLC 时设置的那个
# ==========================================
plc_username = "XY"
plc_password = "xiayu1213"  # <--- 请把这里改成你的真实密码！！！

# 设置身份验证
try:
    client.set_user(plc_username)
    client.set_password(plc_password)
except Exception as e:
    print(f"设置用户失败 (可能库版本过老): {e}")

print(f"--- 正在使用账号 [{plc_username}] 连接 CoDeSys: {url} ---")

try:
    client.connect()
    print("✅ 连接成功！(身份验证通过)")

    print("\n--- 开始寻找变量 ---")
    
    # 你的目标变量
    target_var = "PLC_PRG.fbMash.rTemp_PV"
    found = False
    
    # CoDeSys 的命名空间通常是 4 或 3
    for ns in range(3, 6):
        # 尝试常见的前缀组合
        # 1. 完整版: |var|设备名.Application.
        # 2. 简略版: Application.
        prefixes = [
            f"|var|CODESYS Control Win V3 x64.Application.",
            f"|var|CODESYS Control Win V3.Application.", 
            "Application."
        ]
        
        for prefix in prefixes:
            node_str = f"ns={ns};s={prefix}{target_var}"
            try:
                # 尝试读取
                node = client.get_node(node_str)
                val = node.get_value()
                
                print(f"\n🎉🎉🎉 找到啦！！！")
                print(f"--------------------------------------------------")
                print(f"Namespace (ns)    : {ns}")
                print(f"前缀 (Prefix)     : {prefix}")
                print(f"完整 NodeID       : {node_str}")
                print(f"当前读取值        : {val}")
                print(f"--------------------------------------------------")
                print("请立刻把上面的 [ns] 和 [前缀] 填回到 app.py 中！")
                
                found = True
                break
            except Exception:
                # 如果这个前缀不对，就试下一个，不报错
                continue
        if found: break

    if not found:
        print("\n❌ 登录成功，但未找到变量 'fbMash.rTemp_PV'")
        print("请检查：")
        print("1. CoDeSys 里的 '符号配置' (Symbol Configuration) 是否真的勾选了该变量？")
        print("2. 是否点击了 '下载' (Download) 更新到 PLC？")
        
        # 打印一下根目录，看看结构
        print("\n当前 PLC 对象目录:")
        objects = client.get_objects_node()
        for child in objects.get_children():
            try:
                print(f" - {child.get_browse_name().Name}")
            except:
                pass

except Exception as e:
    print(f"\n❌ 连接失败: {e}")
    if "BadSessionNotActivated" in str(e) or "BadIdentityToken" in str(e):
        print("原因: 密码错误 或 用户名错误！")
        print("提示: 这里的密码就是你在 CoDeSys 软件里登录 PLC 时用的那个密码。")

finally:
    try:
        client.disconnect()
    except:
        pass
        pass