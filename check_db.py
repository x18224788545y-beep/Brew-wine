import pymysql

# 数据库配置（与app.py中的配置一致）
DB_CONFIG = {
    'host': 'localhost',
    'port': 3306,
    'user': 'root',
    'password': 'xiayu1213',
    'db': 'brewery_db',
    'charset': 'utf8mb4'
}

def check_database_data():
    """检查数据库中的数据是否存在"""
    try:
        print("=== 数据库数据检查 ===")
        
        # 连接数据库
        conn = pymysql.connect(**DB_CONFIG)
        cursor = conn.cursor()
        print(f"✅ 成功连接到数据库: {DB_CONFIG['db']}")
        
        # 检查process_log表是否存在
        cursor.execute("SHOW TABLES LIKE 'process_log'")
        if not cursor.fetchone():
            print("❌ process_log表不存在")
            return
        print("✅ process_log表存在")
        
        # 查询表结构
        cursor.execute("DESCRIBE process_log")
        print("\n=== 表结构 ===")
        for field in cursor.fetchall():
            print(f"  {field[0]} - {field[1]}")
        
        # 查询最新的10条记录
        cursor.execute("SELECT * FROM process_log ORDER BY id DESC LIMIT 10")
        records = cursor.fetchall()
        
        print(f"\n=== 最新 {len(records)} 条记录 ===")
        if records:
            for record in records:
                print(f"  ID: {record[0]}")
                print(f"  时间: {record[1]}")
                print(f"  模块: {record[2]}")
                print(f"  标签: {record[3]}")
                print(f"  值: {record[4]}")
                print("  --- ")
        else:
            print("  ❌ 没有找到任何记录")
        
        # 查询总数
        cursor.execute("SELECT COUNT(*) FROM process_log")
        total = cursor.fetchone()[0]
        print(f"\n=== 总计 {total} 条记录 ===")
        
        cursor.close()
        conn.close()
        
    except pymysql.err.OperationalError as e:
        print(f"❌ 数据库连接错误: {e}")
        print("可能的原因:")
        print("1. MySQL服务未启动")
        print("2. 用户名或密码错误")
        print("3. 数据库不存在")
    except Exception as e:
        print(f"❌ 其他错误: {e}")

if __name__ == "__main__":
    check_database_data()
