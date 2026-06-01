import pymysql

conn = pymysql.connect(host='localhost', port=3306, user='root', password='xiayu1213', charset='utf8mb4')
cursor = conn.cursor()

# 修改为 mysql_native_password
print("Changing auth plugin to mysql_native_password...")
cursor.execute("ALTER USER 'root'@'localhost' IDENTIFIED WITH mysql_native_password BY 'xiayu1213'")
cursor.execute("FLUSH PRIVILEGES")
print("Done! Auth plugin changed to mysql_native_password")

# 验证
cursor.execute("SELECT user, host, plugin FROM mysql.user WHERE user='root'")
for row in cursor.fetchall():
    print(f"Verified - User: {row[0]}, Host: {row[1]}, Plugin: {row[2]}")

cursor.close()
conn.close()
print("Success! Navicat should now work correctly.")
