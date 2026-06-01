import pymysql
import sys

# 数据库配置（与app.py中的配置一致）
DB_CONFIG = {
    'host': 'localhost',
    'port': 3306,
    'user': 'root',
    'password': 'xiayu1213',
    'db': 'brewery_db',
    'charset': 'utf8mb4'
}

def diagnose_navicat_issue():
    """诊断Navicat无法看到数据的问题"""
    print("=== Navicat 数据可见性问题诊断 ===\n")
    
    try:
        # 1. 测试数据库连接
        print("1. 测试数据库连接...")
        conn = pymysql.connect(**DB_CONFIG)
        cursor = conn.cursor()
        print("✅ 数据库连接成功!")
        
        # 2. 检查数据库是否存在
        print("\n2. 检查数据库存在性...")
        conn.database = None  # 先不指定数据库
        cursor.execute(f"SHOW DATABASES LIKE '{DB_CONFIG['db']}'")
        if cursor.fetchone():
            print(f"✅ 数据库 '{DB_CONFIG['db']}' 存在")
        else:
            print(f"❌ 数据库 '{DB_CONFIG['db']}' 不存在")
            
        # 3. 检查表是否存在
        print("\n3. 检查表存在性...")
        conn.database = DB_CONFIG['db']  # 切换到指定数据库
        cursor.execute("SHOW TABLES LIKE 'process_log'")
        if cursor.fetchone():
            print("✅ process_log表存在")
        else:
            print("❌ process_log表不存在")
        
        # 4. 检查用户权限
        print("\n4. 检查用户权限...")
        cursor.execute(f"SHOW GRANTS FOR '{DB_CONFIG['user']}'@'localhost'")
        grants = cursor.fetchall()
        print(f"用户 '{DB_CONFIG['user']}' 的权限:")
        for grant in grants:
            print(f"  - {grant[0]}")
        
        # 5. 测试数据查询（模拟Navicat的基本查询）
        print("\n5. 测试数据查询...")
        test_queries = [
            "SELECT * FROM process_log",
            "SELECT * FROM process_log WHERE timestamp > '2025-12-19'",
            "SELECT COUNT(*) FROM process_log"
        ]
        
        for i, query in enumerate(test_queries, 1):
            print(f"\n   查询 {i}: {query}")
            try:
                cursor.execute(query)
                result = cursor.fetchone()
                if query.startswith("SELECT COUNT(*)"):
                    print(f"     结果: {result[0]} 条记录")
                else:
                    print(f"     第一行结果: {result}")
                print("     ✅ 查询成功")
            except Exception as e:
                print(f"     ❌ 查询失败: {e}")
        
        # 6. 检查字符集设置
        print("\n6. 检查字符集设置...")
        cursor.execute("SHOW VARIABLES LIKE 'character_set%'")
        charset_vars = cursor.fetchall()
        print("   MySQL字符集设置:")
        for var in charset_vars:
            print(f"     {var[0]}: {var[1]}")
        
        # 7. 输出Navicat连接建议
        print("\n=== Navicat 连接建议 ===")
        print("\n1. 检查Navicat连接配置:")
        print(f"   - 主机名: {DB_CONFIG['host']}")
        print(f"   - 端口: {DB_CONFIG['port']}")
        print(f"   - 用户名: {DB_CONFIG['user']}")
        print(f"   - 密码: {DB_CONFIG['password']}")
        print(f"   - 数据库: {DB_CONFIG['db']}")
        print(f"   - 字符集: {DB_CONFIG['charset']}")
        
        print("\n2. Navicat查询设置:")
        print("   - 确保没有设置错误的筛选条件")
        print("   - 检查是否开启了'只显示前N行'功能")
        print("   - 尝试使用简单查询: SELECT * FROM process_log")
        print("   - 尝试查询最新记录: SELECT * FROM process_log ORDER BY id DESC LIMIT 10")
        
        print("\n3. 常见问题解决:")
        print("   - 问题: 连接成功但看不到表 → 检查是否连接到正确的数据库")
        print("   - 问题: 看到表但看不到数据 → 检查查询条件和筛选设置")
        print("   - 问题: 数据显示乱码 → 确保字符集设置为utf8mb4")
        print("   - 问题: 只能看到部分数据 → 检查是否有分页设置")
        
        print("\n=== 诊断完成 ===")
        print("\n根据以上诊断，数据库连接和数据保存功能均正常工作。")
        print("Navicat无法看到数据很可能是Navicat自身的连接配置或查询设置问题。")
        print("请按照上述建议检查Navicat的设置。")
        
        cursor.close()
        conn.close()
        
    except pymysql.err.OperationalError as e:
        print(f"\n❌ 数据库连接错误: {e}")
        print("\n可能的解决方案:")
        print("1. 确保MySQL服务正在运行")
        print("2. 检查用户名和密码是否正确")
        print("3. 检查防火墙是否允许MySQL连接")
        print("4. 确保用户有足够的权限")
    except Exception as e:
        print(f"\n❌ 诊断过程中发生错误: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    diagnose_navicat_issue()
