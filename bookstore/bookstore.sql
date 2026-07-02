mysqldump: [Warning] Using a password on the command line interface can be insecure.
Warning: A partial dump from a server that has GTIDs will by default include the GTIDs of all transactions, even those that changed suppressed parts of the database. If you don't want to restore GTIDs, pass --set-gtid-purged=OFF. To make a complete dump, pass --all-databases --triggers --routines --events. 
-- MySQL dump 10.13  Distrib 9.6.0, for macos26.3 (arm64)
--
-- Host: localhost    Database: bookstore
-- ------------------------------------------------------
-- Server version	9.6.0

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;
SET @MYSQLDUMP_TEMP_LOG_BIN = @@SESSION.SQL_LOG_BIN;
SET @@SESSION.SQL_LOG_BIN= 0;

--
-- GTID state at the beginning of the backup 
--

SET @@GLOBAL.GTID_PURGED=/*!80000 '+'*/ 'bea82ae6-38a7-11f1-aab1-f5cb17141f5e:1-3679';

--
-- Table structure for table `books`
--

DROP TABLE IF EXISTS `books`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `books` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(200) NOT NULL COMMENT '书名',
  `author` varchar(100) NOT NULL COMMENT '作者',
  `publisher` varchar(100) DEFAULT NULL COMMENT '出版社',
  `isbn` varchar(20) DEFAULT NULL COMMENT 'ISBN编号',
  `category_id` int DEFAULT NULL COMMENT '分类ID',
  `price` decimal(10,2) NOT NULL COMMENT '价格',
  `stock` int DEFAULT '0' COMMENT '库存数量',
  `cover_image` varchar(255) DEFAULT NULL COMMENT '封面图片URL',
  `description` text COMMENT '图书描述',
  `publish_date` date DEFAULT NULL COMMENT '出版日期',
  `pages` int DEFAULT NULL COMMENT '页数',
  `status` tinyint DEFAULT '1' COMMENT '状态：0-下架，1-上架',
  `sales` int DEFAULT '0' COMMENT '销量',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `isbn` (`isbn`),
  KEY `idx_title` (`title`),
  KEY `idx_author` (`author`),
  KEY `idx_category` (`category_id`),
  KEY `idx_isbn` (`isbn`),
  KEY `idx_status` (`status`),
  CONSTRAINT `books_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='图书表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `books`
--

LOCK TABLES `books` WRITE;
/*!40000 ALTER TABLE `books` DISABLE KEYS */;
INSERT INTO `books` VALUES (1,'龙珠','鸟山明','集英社',NULL,2,29.90,100,'https://img0.baidu.com/it/u=3694246989,3583414078&fm=253&app=138&f=JPEG?w=800&h=1258','讲述了孙悟空和伙伴们寻找龙珠的冒险故事',NULL,NULL,1,0,'2026-04-19 12:30:24','2026-04-19 16:51:50'),(2,'海贼王','尾田荣一郎','集英社',NULL,2,32.90,98,'https://wx1.sinaimg.cn/mw690/7dd6602bly1i2v8xmj6pmj20l40xcai6.jpg','路飞和他的伙伴们寻找传说中的大秘宝ONE PIECE的冒险故事',NULL,NULL,1,2,'2026-04-19 12:30:24','2026-04-27 02:52:26'),(3,'火影忍者','岸本齐史','集英社',NULL,2,28.90,100,'https://ww1.sinaimg.cn/mw690/006xneBlgy1hz75zz2hxrj30lo0xctdh.jpg','漩涡鸣人为了成为火影而不断努力的忍者故事',NULL,NULL,1,0,'2026-04-19 12:30:24','2026-04-19 16:55:44'),(4,'鬼灭之刃','吾峠呼世晴','集英社',NULL,4,35.90,100,'https://img1.baidu.com/it/u=3991190204,1902039969&fm=253&app=138&f=JPEG?w=800&h=1257','炭治郎为了拯救变成鬼的妹妹而踏上斩鬼之路',NULL,NULL,1,0,'2026-04-19 12:30:24','2026-04-19 17:12:37'),(5,'咒术回战','芥见下下','集英社',NULL,4,33.90,100,'https://img0.baidu.com/it/u=2483509388,237023541&fm=253&fmt=auto&app=138&f=JPEG?w=500&h=785','虎杖悠仁吞下诅咒之王的手指后成为咒术师的故事',NULL,NULL,1,0,'2026-04-19 12:30:24','2026-04-19 16:57:11'),(6,'进击的巨人','谏山创','讲谈社',NULL,2,36.90,100,'https://img2.baidu.com/it/u=578952771,3112770823&fm=253&fmt=auto&app=138&f=JPEG?w=387&h=543','人类与巨人之间的生存战争',NULL,NULL,1,0,'2026-04-19 12:30:24','2026-04-19 17:14:30'),(7,'一拳超人','ONE','集英社',NULL,2,26.90,100,'https://wx4.sinaimg.cn/mw690/0026YIXUgy1iaqr04x6ygj60l60xcqc302.jpg','埼玉老师一拳解决所有敌人的英雄故事',NULL,NULL,1,0,'2026-04-19 12:30:24','2026-04-19 16:58:43'),(8,'死神','久保带人','集英社',NULL,4,30.90,100,'https://img0.baidu.com/it/u=2107757065,1886415366&fm=253&fmt=auto&app=138&f=JPEG?w=800&h=1283','黑崎一护成为死神守护人类世界的故事',NULL,NULL,1,0,'2026-04-19 12:30:24','2026-04-19 16:59:27'),(9,'钢之炼金术师','荒川弘','史克威尔艾尼克斯',NULL,4,34.90,100,'https://q3.itc.cn/q_70/images01/20250730/0438737b00b74f269eeab9ee3984ebfd.png','爱德华兄弟寻找贤者之石恢复身体的炼金术故事',NULL,NULL,1,0,'2026-04-19 12:30:24','2026-04-19 17:00:17'),(10,'JOJO的奇妙冒险','荒木飞吕彦','集英社',NULL,2,38.90,100,'https://img2.baidu.com/it/u=486919210,793530631&fm=253&fmt=auto&app=138&f=JPEG?w=500&h=789','乔斯达家族跨越百年的替身使者战斗史诗',NULL,NULL,1,0,'2026-04-19 12:30:24','2026-04-19 17:01:02'),(11,'天元突破红莲螺岩','中岛一基','ASCII Media Works',NULL,2,31.90,100,'https://img2.baidu.com/it/u=101217198,781594597&fm=253&app=138&f=JPEG?w=800&h=1132','西蒙和卡米那突破天际的热血机器人故事',NULL,NULL,1,0,'2026-04-19 12:30:24','2026-04-19 17:25:08'),(12,'银魂','空知英秋','集英社',NULL,3,27.90,100,'https://qcloud.dpfile.com/pc/J2nIOqfB9HqT5a0_dDJYdzEhSoQHx9FnaI8z1qcU6okafmF-aOH2L5cyzg_2weXT.jpg','坂田银时和万事屋伙伴们的搞笑日常',NULL,NULL,1,0,'2026-04-19 12:30:24','2026-04-19 17:04:16'),(13,'新世纪福音战士','贞本义行','角川书店',NULL,4,39.90,100,'https://pic.rmb.bdstatic.com/bjh/news/0ea8e930d48f038d54758c610d070e6c.jpeg','少年驾驶EVA对抗使徒的机器人动画经典',NULL,NULL,1,0,'2026-04-19 12:30:24','2026-04-19 17:22:41'),(14,'机动战士高达','夏元雅人','角川书店',NULL,4,37.90,100,'https://q7.itc.cn/q_70/images03/20251217/754246a4057544a495fe3bbe379bbac9.jpeg','宇宙世纪的机动战士战争史诗',NULL,NULL,1,0,'2026-04-19 12:30:24','2026-04-19 17:15:23'),(15,'Re:从零开始的异世界生活','长月达平','KADOKAWA',NULL,4,32.90,100,'https://img1.baidu.com/it/u=3411046240,2989885281&fm=253&fmt=auto&app=138&f=JPEG?w=500&h=705','菜月昴在异世界不断死亡回归的故事',NULL,NULL,1,0,'2026-04-19 12:30:24','2026-04-19 17:44:32'),(16,'凉宫春日的忧郁','谷川流','角川Sneaker文库',NULL,1,28.90,100,'https://imgs.aixifan.com/newUpload/205108_d098170e88dc4676860d2aba374a1174.jpg','围绕凉宫春日和SOS团的轻小说经典',NULL,NULL,1,0,'2026-04-19 12:30:24','2026-04-19 17:19:06'),(17,'魔法禁书目录','镰池和马','ASCII Media Works',NULL,1,30.90,100,'https://img0.baidu.com/it/u=3714420208,3894140181&fm=253&fmt=auto&app=138&f=JPEG?w=800&h=1130','学园都市中科学与魔法交织的故事',NULL,NULL,1,0,'2026-04-19 12:30:24','2026-04-19 17:44:44'),(18,'刀剑神域','川原砾','ASCII Media Works',NULL,2,33.90,100,'https://img2.baidu.com/it/u=834145977,589802349&fm=253&fmt=auto&app=138&f=JPEG?w=500&h=711','桐人在虚拟现实游戏中的冒险故事',NULL,NULL,1,0,'2026-04-19 12:30:24','2026-04-19 17:44:55');
/*!40000 ALTER TABLE `books` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cart`
--

DROP TABLE IF EXISTS `cart`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cart` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL COMMENT '用户ID',
  `book_id` int NOT NULL COMMENT '图书ID',
  `quantity` int DEFAULT '1' COMMENT '数量',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_book` (`user_id`,`book_id`),
  KEY `book_id` (`book_id`),
  KEY `idx_user` (`user_id`),
  CONSTRAINT `cart_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `cart_ibfk_2` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='购物车表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cart`
--

LOCK TABLES `cart` WRITE;
/*!40000 ALTER TABLE `cart` DISABLE KEYS */;
/*!40000 ALTER TABLE `cart` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(50) NOT NULL COMMENT '分类名称',
  `description` text COMMENT '分类描述',
  `sort_order` int DEFAULT '0' COMMENT '排序顺序',
  `status` tinyint DEFAULT '1' COMMENT '状态：0-禁用，1-启用',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`),
  KEY `idx_name` (`name`),
  KEY `idx_sort` (`sort_order`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='图书分类表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES (1,'校园','文学类图书',1,1,'2026-04-19 12:15:35','2026-04-19 12:47:02'),(2,'热血','科技类图书',2,1,'2026-04-19 12:15:35','2026-04-19 12:47:02'),(3,'推理','历史类图书',3,1,'2026-04-19 12:15:35','2026-04-19 12:47:02'),(4,'奇幻','艺术类图书',4,1,'2026-04-19 12:15:35','2026-04-19 12:47:02'),(5,'教育','教育类图书',5,1,'2026-04-19 12:15:35','2026-04-19 12:15:35'),(6,'经济','经济管理类图书',6,1,'2026-04-19 12:15:35','2026-04-19 12:15:35');
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `favorites`
--

DROP TABLE IF EXISTS `favorites`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `favorites` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `book_id` int NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_user_book` (`user_id`,`book_id`),
  KEY `book_id` (`book_id`),
  CONSTRAINT `favorites_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `favorites_ibfk_2` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `favorites`
--

LOCK TABLES `favorites` WRITE;
/*!40000 ALTER TABLE `favorites` DISABLE KEYS */;
INSERT INTO `favorites` VALUES (1,2,3,'2026-04-20 02:49:07'),(2,2,2,'2026-04-27 01:29:07'),(3,2,1,'2026-04-27 02:53:33');
/*!40000 ALTER TABLE `favorites` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `order_items`
--

DROP TABLE IF EXISTS `order_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `order_id` int NOT NULL COMMENT '订单ID',
  `book_id` int NOT NULL COMMENT '图书ID',
  `book_title` varchar(200) NOT NULL COMMENT '图书名称（冗余）',
  `book_price` decimal(10,2) NOT NULL COMMENT '购买时价格（冗余）',
  `quantity` int NOT NULL COMMENT '购买数量',
  `subtotal` decimal(10,2) NOT NULL COMMENT '小计',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_order` (`order_id`),
  KEY `idx_book` (`book_id`),
  CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `order_items_ibfk_2` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='订单详情表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_items`
--

LOCK TABLES `order_items` WRITE;
/*!40000 ALTER TABLE `order_items` DISABLE KEYS */;
INSERT INTO `order_items` VALUES (1,4,3,'火影忍者',28.90,2,57.80,'2026-04-26 06:41:16'),(2,5,3,'火影忍者',28.90,1,28.90,'2026-04-26 07:38:25'),(3,6,3,'火影忍者',28.90,1,28.90,'2026-04-26 08:22:21'),(4,7,2,'海贼王',32.90,1,32.90,'2026-04-26 15:54:25'),(5,8,2,'海贼王',32.90,2,65.80,'2026-04-27 02:11:13'),(6,9,1,'龙珠',29.90,2,59.80,'2026-04-27 07:16:50'),(7,9,2,'海贼王',32.90,1,32.90,'2026-04-27 07:16:50');
/*!40000 ALTER TABLE `order_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `orders` (
  `id` int NOT NULL AUTO_INCREMENT,
  `order_no` varchar(50) NOT NULL COMMENT '订单号',
  `user_id` int NOT NULL COMMENT '用户ID',
  `total_amount` decimal(10,2) NOT NULL COMMENT '订单总金额',
  `status` enum('pending','paid','shipped','completed','cancelled') DEFAULT 'pending' COMMENT '订单状态',
  `receiver_name` varchar(50) NOT NULL COMMENT '收货人姓名',
  `receiver_phone` varchar(20) NOT NULL COMMENT '收货人电话',
  `receiver_address` text NOT NULL COMMENT '收货地址',
  `remark` text COMMENT '订单备注',
  `payment_method` varchar(50) DEFAULT NULL,
  `payment_time` timestamp NULL DEFAULT NULL COMMENT '支付时间',
  `ship_time` timestamp NULL DEFAULT NULL COMMENT '发货时间',
  `shipping_company` varchar(100) DEFAULT NULL,
  `tracking_number` varchar(100) DEFAULT NULL,
  `complete_time` timestamp NULL DEFAULT NULL COMMENT '完成时间',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `order_no` (`order_no`),
  KEY `idx_order_no` (`order_no`),
  KEY `idx_user` (`user_id`),
  KEY `idx_status` (`status`),
  KEY `idx_created` (`created_at`),
  CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='订单表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
INSERT INTO `orders` VALUES (1,'ORD202604212148132773',2,28.90,'pending','luo','17727302696','成华大道',NULL,'wechat',NULL,NULL,NULL,NULL,NULL,'2026-04-21 13:48:13','2026-04-21 13:48:13'),(2,'ORD202604212148151107',2,28.90,'pending','luo','17727302696','成华大道',NULL,'wechat',NULL,NULL,NULL,NULL,NULL,'2026-04-21 13:48:15','2026-04-21 13:48:15'),(3,'ORD202604212148295130',2,28.90,'pending','luo','17727302696','成华大道',NULL,'alipay',NULL,NULL,NULL,NULL,NULL,'2026-04-21 13:48:29','2026-04-21 13:48:29'),(4,'ORD202604261441165249',2,57.80,'pending','luo','17727302696','111',NULL,'alipay',NULL,NULL,NULL,NULL,NULL,'2026-04-26 06:41:16','2026-04-26 06:41:16'),(5,'ORD202604261538251826',2,28.90,'pending','luo','17727302696','111',NULL,'alipay',NULL,NULL,NULL,NULL,NULL,'2026-04-26 07:38:25','2026-04-26 07:38:25'),(6,'ORD202604261622219793',2,28.90,'pending','luo','17727302696','111',NULL,'alipay',NULL,NULL,NULL,NULL,NULL,'2026-04-26 08:22:21','2026-04-26 08:22:21'),(7,'ORD202604262354251520',2,32.90,'cancelled','jiaxiang zhang','17727302696','1',NULL,'alipay',NULL,NULL,NULL,NULL,NULL,'2026-04-26 15:54:25','2026-04-27 02:53:49'),(8,'ORD202604271011134565',2,65.80,'completed','jiaxiang zhang','17727302696','111',NULL,NULL,'2026-04-27 02:22:51',NULL,NULL,NULL,NULL,'2026-04-27 02:11:13','2026-04-27 02:49:49'),(9,'ORD202604271516504354',2,92.70,'pending','jiaxiang zhang','17727302696','112',NULL,NULL,NULL,NULL,NULL,NULL,NULL,'2026-04-27 07:16:50','2026-04-27 07:16:50');
/*!40000 ALTER TABLE `orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reviews`
--

DROP TABLE IF EXISTS `reviews`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reviews` (
  `id` int NOT NULL AUTO_INCREMENT,
  `book_id` int NOT NULL,
  `user_id` int NOT NULL,
  `order_id` int NOT NULL,
  `rating` int NOT NULL,
  `content` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_user_book_order` (`user_id`,`book_id`,`order_id`),
  KEY `book_id` (`book_id`),
  KEY `order_id` (`order_id`),
  CONSTRAINT `reviews_ibfk_1` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`) ON DELETE CASCADE,
  CONSTRAINT `reviews_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `reviews_ibfk_3` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `reviews_chk_1` CHECK (((`rating` >= 1) and (`rating` <= 5)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reviews`
--

LOCK TABLES `reviews` WRITE;
/*!40000 ALTER TABLE `reviews` DISABLE KEYS */;
/*!40000 ALTER TABLE `reviews` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL COMMENT '用户名',
  `password` varchar(255) NOT NULL COMMENT '密码（加密）',
  `email` varchar(100) NOT NULL COMMENT '邮箱',
  `phone` varchar(20) DEFAULT NULL COMMENT '手机号',
  `real_name` varchar(50) DEFAULT NULL COMMENT '真实姓名',
  `address` text COMMENT '收货地址',
  `role` enum('user','admin') DEFAULT 'user' COMMENT '角色：user-普通用户，admin-管理员',
  `status` tinyint DEFAULT '1' COMMENT '状态：0-禁用，1-启用',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `email` (`email`),
  KEY `idx_username` (`username`),
  KEY `idx_email` (`email`),
  KEY `idx_role` (`role`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'admin','$2a$11$GgFBtd1yRtyPnGUXHiDK8eB75BiI.R4D3BLxoTud/eqgmwrFHBImq','admin@bookstore.com',NULL,NULL,NULL,'admin',1,'2026-04-19 12:15:35','2026-04-20 09:22:30'),(2,'luo','$2a$11$GgFBtd1yRtyPnGUXHiDK8eB75BiI.R4D3BLxoTud/eqgmwrFHBImq','2710336414@qq.com',NULL,NULL,NULL,'user',1,'2026-04-19 13:30:14','2026-04-20 09:22:30'),(3,'testuser','$2a$11$R4DzaIo56xYoFsLvzudj1OFZ2T88qlYUxA9Dy7UFprx0e/yQMyMmK','test@test.com',NULL,NULL,NULL,'user',1,'2026-04-20 09:21:39','2026-04-20 09:21:39'),(4,'admin2','$2a$11$GgFBtd1yRtyPnGUXHiDK8eB75BiI.R4D3BLxoTud/eqgmwrFHBImq','admin2@bookstore.com',NULL,NULL,NULL,'user',1,'2026-04-20 09:22:24','2026-04-20 09:22:24');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
SET @@SESSION.SQL_LOG_BIN = @MYSQLDUMP_TEMP_LOG_BIN;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-04-27 17:01:27
