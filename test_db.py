import pymysql
from datetime import datetime

# 数据库配置，与app.py保持一致
DB_CONFIG = {
    'host': 'localhost',
    'port': 3306,
    'user': 'root',
    'password': 'Xiayu1213',  # 请修改为你的Navicat真实密码
    'db': 'brewery_db',
    'charset': 'utf8mb4'
}

def test_database_connection():
    """测试数据库连接"""
    print("=== 测试数据库连接 ===")
    try:
        conn = pymysql.connect(**DB_CONFIG)
        print("✅ 数据库连接成功!")
        return conn
    except pymysql.err.OperationalError as e:
        print(f"❌ 数据库连接错误: {e}")
        print("可能的原因:")
        print("1. MySQL 服务未启动")
        print("2. 用户名或密码错误")
        print("3. 数据库不存在")
        print("4. 防火墙阻止连接")
        return None
    except Exception as e:
        print(f"❌ 其他数据库错误: {e}")
        return None

def test_table_existence(conn):
    """测试process_log表是否存在"""
    if not conn:
        return False
    
    print("\n=== 测试表存在性 ===")
    try:
        cursor = conn.cursor()
        cursor.execute("SHOW TABLES LIKE 'process_log'")
        if cursor.fetchone():
            print("✅ process_log表存在!")
            return True
        else:
            print("❌ process_log表不存在!")
            return False
    except Exception as e:
        print(f"❌ 测试表存在性时出错: {e}")
        return False

def test_table_structure(conn):
    """测试表结构是否正确"""
    if not conn:
        return False
    
    print("\n=== 测试表结构 ===")
    try:
        cursor = conn.cursor()
        cursor.execute("DESCRIBE process_log")
        columns = [col[0] for col in cursor.fetchall()]
        
        expected_columns = ['id', 'timestamp', 'module', 'tag_name', 'value']
        
        print(f"表中列: {columns}")
        print(f"期望列: {expected_columns}")
        
        if all(col in columns for col in expected_columns):
            print("✅ 表结构正确!")
            return True
        else:
            print("❌ 表结构不正确!")
            return False
    except Exception as e:
        print(f"❌ 测试表结构时出错: {e}")
        return False

def test_insert_data(conn):
    """测试插入数据"""
    if not conn:
        return False
    
    print("\n=== 测试插入数据 ===")
    try:
        cursor = conn.cursor()
        
        # 创建测试数据
        ts = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        test_data = [
            (ts, 'Mashing', 'PLC_PRG.fbMash.rTemp_PV', '70.5'),
            (ts, 'Boiling', 'PLC_PRG.fbBoil.rTemp_PV', '100.2')
        ]
        
        sql = "INSERT INTO process_log (timestamp, module, tag_name, value) VALUES (%s, %s, %s, %s)"
        cursor.executemany(sql, test_data)
        conn.commit()
        
        print(f"✅ 成功插入 {cursor.rowcount} 条测试数据!")
        return True
    except Exception as e:
        print(f"❌ 插入数据时出错: {e}")
        return False

def test_select_data(conn):
    """测试查询数据"""
    if not conn:
        return False
    
    print("\n=== 测试查询数据 ===")
    try:
        cursor = conn.cursor()
        
        # 查询最新的10条记录
        cursor.execute("SELECT * FROM process_log ORDER BY id DESC LIMIT 10")
        records = cursor.fetchall()
        
        print(f"找到 {len(records)} 条记录:")
        for record in records:
            print(f"  ID: {record[0]}, 时间: {record[1]}, 模块: {record[2]}, 标签: {record[3]}, 值: {record[4]}")
        
        return True
    except Exception as e:
        print(f"❌ 查询数据时出错: {e}")
        return False

def create_table(conn):
    """创建process_log表"""
    if not conn:
        return False
    
    print("\n=== 创建表结构 ===")
    try:
        cursor = conn.cursor()
        
        # 创建表的SQL语句
        create_table_sql = """
        CREATE TABLE process_log (
            id INT AUTO_INCREMENT PRIMARY KEY,
            timestamp DATETIME,
            module VARCHAR(50),
            tag_name VARCHAR(100),
            value VARCHAR(50)
        )
        """
        
        cursor.execute(create_table_sql)
        print("✅ process_log表创建成功!")
        return True
    except Exception as e:
        print(f"❌ 创建表时出错: {e}")
        return False

if __name__ == "__main__":
    print("=== 数据库连接测试工具 ===")
    print(f"连接到: {DB_CONFIG['host']}:{DB_CONFIG['port']}/{DB_CONFIG['db']}")
    print(f"用户名: {DB_CONFIG['user']}")
    print(f"密码: {'*' * len(DB_CONFIG['password'])}")
    print("=" * 40)
    
    # 测试连接
    conn = test_database_connection()
    
    if conn:
        # 测试表存在性
        table_exists = test_table_existence(conn)
        
        if not table_exists:
            # 如果表不存在，创建它
            create_table(conn)
            
        # 重新测试表存在性和结构
        table_exists = test_table_existence(conn)
        if table_exists:
            test_table_structure(conn)
            
            # 测试插入和查询
            test_insert_data(conn)
            test_select_data(conn)
        
        # 关闭连接
        conn.close()
        print("\n=== 测试完成 ===")
    else:
        print("\n=== 测试失败 ===")
