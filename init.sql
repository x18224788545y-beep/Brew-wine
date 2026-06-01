# ═══════════════════════════════════════
# MySQL 初始化脚本
# Brewery SCADA 数据库表结构
# ═══════════════════════════════════════

CREATE DATABASE IF NOT EXISTS brewery_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE brewery_db;

-- 用户表
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_login DATETIME,
    INDEX idx_username (username)
) ENGINE=InnoDB;

-- 过程数据记录表
CREATE TABLE IF NOT EXISTS process_log (
    id INT AUTO_INCREMENT PRIMARY KEY,
    timestamp DATETIME NOT NULL,
    module VARCHAR(50) NOT NULL,
    tag_name VARCHAR(100) NOT NULL,
    value VARCHAR(50),
    INDEX idx_timestamp (timestamp),
    INDEX idx_module (module),
    INDEX idx_tag (tag_name)
) ENGINE=InnoDB;

-- 告警记录表
CREATE TABLE IF NOT EXISTS alarm_log (
    id INT AUTO_INCREMENT PRIMARY KEY,
    timestamp DATETIME NOT NULL,
    module VARCHAR(50) NOT NULL,
    alarm_type VARCHAR(50) NOT NULL,
    severity ENUM('LOW','MEDIUM','HIGH','CRITICAL') DEFAULT 'MEDIUM',
    message VARCHAR(255),
    acknowledged BOOLEAN DEFAULT FALSE,
    ack_time DATETIME,
    INDEX idx_alarm_time (timestamp),
    INDEX idx_severity (severity)
) ENGINE=InnoDB;

-- 批次记录表
CREATE TABLE IF NOT EXISTS batch_log (
    id INT AUTO_INCREMENT PRIMARY KEY,
    batch_number VARCHAR(30) UNIQUE NOT NULL,
    recipe_name VARCHAR(100),
    start_time DATETIME,
    end_time DATETIME,
    target_volume_liters DECIMAL(10,2),
    actual_volume_liters DECIMAL(10,2),
    status ENUM('PLANNED','RUNNING','COMPLETED','ABORTED') DEFAULT 'PLANNED',
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_batch (batch_number),
    INDEX idx_status (status)
) ENGINE=InnoDB;
