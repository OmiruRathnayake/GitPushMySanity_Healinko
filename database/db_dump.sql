-- MySQL dump 10.13  Distrib 8.3.0, for macos14 (arm64)
--
-- Host: localhost    Database: healinkodb
-- ------------------------------------------------------
-- Server version	8.3.0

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

--
-- Table structure for table `Admins`
--

DROP TABLE IF EXISTS `Admins`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Admins` (
  `Admin_ID` varchar(255) NOT NULL,
  `Full_Name` varchar(255) NOT NULL,
  `Email` varchar(255) NOT NULL,
  `Password_Hash` varchar(255) NOT NULL,
  `Created_At` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `Updated_At` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`Admin_ID`),
  UNIQUE KEY `Email` (`Email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Admins`
--

LOCK TABLES `Admins` WRITE;
/*!40000 ALTER TABLE `Admins` DISABLE KEYS */;
/*!40000 ALTER TABLE `Admins` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Appointment_Slots`
--

DROP TABLE IF EXISTS `Appointment_Slots`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Appointment_Slots` (
  `Slot_ID` int NOT NULL AUTO_INCREMENT,
  `Service_ID` int NOT NULL,
  `Officer_ID` varchar(255) DEFAULT NULL,
  `Department_ID` int NOT NULL,
  `Slot_Date` date NOT NULL,
  `Slot_Time` time NOT NULL,
  `Max_Capacity` int DEFAULT '1',
  `Current_Bookings` int DEFAULT '0',
  `Is_Available` tinyint(1) DEFAULT '1',
  `Created_At` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `Updated_At` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`Slot_ID`),
  UNIQUE KEY `uq_slot_per_service_date_time` (`Service_ID`,`Slot_Date`,`Slot_Time`,`Department_ID`),
  UNIQUE KEY `uq_slot_per_officer_date_time` (`Officer_ID`,`Slot_Date`,`Slot_Time`),
  KEY `fk_Slots_Service_ID_idx` (`Service_ID`),
  KEY `fk_Slots_Officer_ID_idx` (`Officer_ID`),
  KEY `fk_Slots_Department_ID_idx` (`Department_ID`),
  CONSTRAINT `fk_Slots_Department_ID` FOREIGN KEY (`Department_ID`) REFERENCES `Government_Departments` (`Department_ID`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_Slots_Officer_ID` FOREIGN KEY (`Officer_ID`) REFERENCES `Government_Officers` (`Officer_ID`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_Slots_Service_ID` FOREIGN KEY (`Service_ID`) REFERENCES `Services_Offered` (`Service_ID`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Appointment_Slots`
--

LOCK TABLES `Appointment_Slots` WRITE;
/*!40000 ALTER TABLE `Appointment_Slots` DISABLE KEYS */;
/*!40000 ALTER TABLE `Appointment_Slots` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Appointments`
--

DROP TABLE IF EXISTS `Appointments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Appointments` (
  `Appointment_ID` varchar(255) NOT NULL,
  `Citizen_e_ID` varchar(255) NOT NULL,
  `Service_ID` int NOT NULL,
  `Slot_ID` int NOT NULL,
  `Booked_Officer_ID` varchar(255) DEFAULT NULL,
  `Appointment_Date` date NOT NULL,
  `Appointment_Time` time NOT NULL,
  `Status` enum('Pending','Confirmed','Rescheduled','Cancelled_By_Citizen','Cancelled_By_Officer','Completed','No_Show') DEFAULT 'Pending',
  `QR_Code_Ref` varchar(255) DEFAULT NULL,
  `Reference_Number` varchar(255) NOT NULL,
  `Officer_Notes` text,
  `Created_At` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `Updated_At` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`Appointment_ID`),
  UNIQUE KEY `Reference_Number` (`Reference_Number`),
  UNIQUE KEY `QR_Code_Ref` (`QR_Code_Ref`),
  KEY `fk_Appointments_Citizen_idx` (`Citizen_e_ID`),
  KEY `fk_Appointments_Service_idx` (`Service_ID`),
  KEY `fk_Appointments_Slot_idx` (`Slot_ID`),
  KEY `fk_Appointments_Officer_idx` (`Booked_Officer_ID`),
  CONSTRAINT `fk_Appointments_Citizen` FOREIGN KEY (`Citizen_e_ID`) REFERENCES `Citizens` (`e_ID`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_Appointments_Officer` FOREIGN KEY (`Booked_Officer_ID`) REFERENCES `Government_Officers` (`Officer_ID`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_Appointments_Service` FOREIGN KEY (`Service_ID`) REFERENCES `Services_Offered` (`Service_ID`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_Appointments_Slot` FOREIGN KEY (`Slot_ID`) REFERENCES `Appointment_Slots` (`Slot_ID`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Appointments`
--

LOCK TABLES `Appointments` WRITE;
/*!40000 ALTER TABLE `Appointments` DISABLE KEYS */;
/*!40000 ALTER TABLE `Appointments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Citizens`
--

DROP TABLE IF EXISTS `Citizens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Citizens` (
  `e_ID` varchar(255) NOT NULL,
  `NIC_Number` varchar(12) NOT NULL,
  `Full_Name` varchar(255) NOT NULL,
  `Date_of_Birth` date NOT NULL,
  `Gender` enum('Male','Female','Other') DEFAULT NULL,
  `Address` varchar(255) DEFAULT NULL,
  `WhatsApp_Number` varchar(20) DEFAULT NULL,
  `Email` varchar(255) DEFAULT NULL,
  `Password_Hash` varchar(255) NOT NULL,
  `Created_At` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `Updated_At` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`e_ID`),
  UNIQUE KEY `NIC_Number` (`NIC_Number`),
  UNIQUE KEY `Email` (`Email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Citizens`
--

LOCK TABLES `Citizens` WRITE;
/*!40000 ALTER TABLE `Citizens` DISABLE KEYS */;
/*!40000 ALTER TABLE `Citizens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Feedback`
--

DROP TABLE IF EXISTS `Feedback`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Feedback` (
  `Feedback_ID` int NOT NULL AUTO_INCREMENT,
  `Citizen_e_ID` varchar(255) NOT NULL,
  `Appointment_ID` varchar(255) NOT NULL,
  `Rating` int DEFAULT NULL,
  `Comments` text,
  `Submitted_At` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`Feedback_ID`),
  UNIQUE KEY `Appointment_ID` (`Appointment_ID`),
  UNIQUE KEY `uq_Feedback_Appointment_ID_idx` (`Appointment_ID`),
  KEY `fk_Feedback_Citizen_idx` (`Citizen_e_ID`),
  CONSTRAINT `fk_Feedback_Appointment` FOREIGN KEY (`Appointment_ID`) REFERENCES `Appointments` (`Appointment_ID`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_Feedback_Citizen` FOREIGN KEY (`Citizen_e_ID`) REFERENCES `Citizens` (`e_ID`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `feedback_chk_1` CHECK (((`Rating` >= 1) and (`Rating` <= 5)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Feedback`
--

LOCK TABLES `Feedback` WRITE;
/*!40000 ALTER TABLE `Feedback` DISABLE KEYS */;
/*!40000 ALTER TABLE `Feedback` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Government_Departments`
--

DROP TABLE IF EXISTS `Government_Departments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Government_Departments` (
  `Department_ID` int NOT NULL AUTO_INCREMENT,
  `Department_Name` varchar(255) NOT NULL,
  `Contact_Info` varchar(255) DEFAULT NULL,
  `Description` text,
  `Created_At` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`Department_ID`),
  UNIQUE KEY `Department_Name` (`Department_Name`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Government_Departments`
--

LOCK TABLES `Government_Departments` WRITE;
/*!40000 ALTER TABLE `Government_Departments` DISABLE KEYS */;
INSERT INTO `Government_Departments` VALUES (1,'Department of Motor Traffic - Medical Unit',NULL,NULL,'2025-08-15 05:44:39'),(2,'Ministry of Health - Vaccination Center',NULL,NULL,'2025-08-15 05:44:39');
/*!40000 ALTER TABLE `Government_Departments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Government_Officers`
--

DROP TABLE IF EXISTS `Government_Officers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Government_Officers` (
  `Officer_ID` varchar(255) NOT NULL,
  `SLMC_ID` varchar(255) DEFAULT NULL,
  `Full_Name` varchar(255) NOT NULL,
  `Email` varchar(255) NOT NULL,
  `Phone_Number` varchar(20) DEFAULT NULL,
  `Department_ID` int NOT NULL,
  `Password_Hash` varchar(255) NOT NULL,
  `Created_At` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `Updated_At` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`Officer_ID`),
  UNIQUE KEY `Email` (`Email`),
  UNIQUE KEY `SLMC_ID` (`SLMC_ID`),
  KEY `fk_Officers_Department_ID_idx` (`Department_ID`),
  CONSTRAINT `fk_Officers_Department_ID` FOREIGN KEY (`Department_ID`) REFERENCES `Government_Departments` (`Department_ID`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Government_Officers`
--

LOCK TABLES `Government_Officers` WRITE;
/*!40000 ALTER TABLE `Government_Officers` DISABLE KEYS */;
/*!40000 ALTER TABLE `Government_Officers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Medical_Records`
--

DROP TABLE IF EXISTS `Medical_Records`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Medical_Records` (
  `Record_ID` int NOT NULL AUTO_INCREMENT,
  `Citizen_e_ID` varchar(255) NOT NULL,
  `Officer_ID` varchar(255) NOT NULL,
  `Date_of_Visit` date NOT NULL,
  `Diagnosis` text NOT NULL,
  `Report_Details` text,
  `Created_At` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `Updated_At` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`Record_ID`),
  KEY `fk_MedicalRecords_Citizen_idx` (`Citizen_e_ID`),
  KEY `fk_MedicalRecords_Officer_idx` (`Officer_ID`),
  CONSTRAINT `fk_MedicalRecords_Citizen` FOREIGN KEY (`Citizen_e_ID`) REFERENCES `Citizens` (`e_ID`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_MedicalRecords_Officer` FOREIGN KEY (`Officer_ID`) REFERENCES `Government_Officers` (`Officer_ID`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Medical_Records`
--

LOCK TABLES `Medical_Records` WRITE;
/*!40000 ALTER TABLE `Medical_Records` DISABLE KEYS */;
/*!40000 ALTER TABLE `Medical_Records` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Notifications`
--

DROP TABLE IF EXISTS `Notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Notifications` (
  `Notification_ID` int NOT NULL AUTO_INCREMENT,
  `Citizen_e_ID` varchar(255) NOT NULL,
  `Appointment_ID` varchar(255) DEFAULT NULL,
  `Type` enum('Confirmation','Reminder','Status_Update','Feedback_Request') NOT NULL,
  `Message_Content` text NOT NULL,
  `Send_Method` enum('Email','SMS','In-App') NOT NULL,
  `Sent_At` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `Is_Read` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`Notification_ID`),
  KEY `fk_Notifications_Citizen_idx` (`Citizen_e_ID`),
  KEY `fk_Notifications_Appointment_idx` (`Appointment_ID`),
  CONSTRAINT `fk_Notifications_Appointment` FOREIGN KEY (`Appointment_ID`) REFERENCES `Appointments` (`Appointment_ID`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_Notifications_Citizen` FOREIGN KEY (`Citizen_e_ID`) REFERENCES `Citizens` (`e_ID`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Notifications`
--

LOCK TABLES `Notifications` WRITE;
/*!40000 ALTER TABLE `Notifications` DISABLE KEYS */;
/*!40000 ALTER TABLE `Notifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Pre_Submitted_Documents`
--

DROP TABLE IF EXISTS `Pre_Submitted_Documents`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Pre_Submitted_Documents` (
  `Document_ID` int NOT NULL AUTO_INCREMENT,
  `Appointment_ID` varchar(255) NOT NULL,
  `Citizen_e_ID` varchar(255) NOT NULL,
  `Document_Type` varchar(100) NOT NULL,
  `File_URL` varchar(2048) NOT NULL,
  `Upload_Timestamp` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `Review_Status` enum('Pending','Approved','Rejected') DEFAULT 'Pending',
  `Reviewed_By_Officer_ID` varchar(255) DEFAULT NULL,
  `Officer_Comments` text,
  `Review_Timestamp` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`Document_ID`),
  KEY `fk_Documents_Appointment_idx` (`Appointment_ID`),
  KEY `fk_Documents_Citizen_idx` (`Citizen_e_ID`),
  KEY `fk_Documents_Officer_idx` (`Reviewed_By_Officer_ID`),
  CONSTRAINT `fk_Documents_Appointment` FOREIGN KEY (`Appointment_ID`) REFERENCES `Appointments` (`Appointment_ID`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_Documents_Citizen` FOREIGN KEY (`Citizen_e_ID`) REFERENCES `Citizens` (`e_ID`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_Documents_Officer` FOREIGN KEY (`Reviewed_By_Officer_ID`) REFERENCES `Government_Officers` (`Officer_ID`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Pre_Submitted_Documents`
--

LOCK TABLES `Pre_Submitted_Documents` WRITE;
/*!40000 ALTER TABLE `Pre_Submitted_Documents` DISABLE KEYS */;
/*!40000 ALTER TABLE `Pre_Submitted_Documents` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Services_Offered`
--

DROP TABLE IF EXISTS `Services_Offered`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Services_Offered` (
  `Service_ID` int NOT NULL AUTO_INCREMENT,
  `Service_Name` varchar(255) NOT NULL,
  `Department_ID` int NOT NULL,
  `Description` text,
  `Required_Documents_List` json DEFAULT NULL,
  `Average_Processing_Time_Minutes` int DEFAULT NULL,
  `Is_Bookable` tinyint(1) DEFAULT '1',
  `Created_At` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`Service_ID`),
  KEY `fk_Services_Department_ID_idx` (`Department_ID`),
  CONSTRAINT `fk_Services_Department_ID` FOREIGN KEY (`Department_ID`) REFERENCES `Government_Departments` (`Department_ID`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=103 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Services_Offered`
--

LOCK TABLES `Services_Offered` WRITE;
/*!40000 ALTER TABLE `Services_Offered` DISABLE KEYS */;
INSERT INTO `Services_Offered` VALUES (101,'Driver\'s License Medical Test',1,NULL,'[\"NIC Copy\", \"Application Form - Part A\", \"Eye Test Report\"]',NULL,1,'2025-08-15 05:44:49'),(102,'COVID-19 Vaccination (1st Dose)',2,NULL,'[\"NIC Copy\"]',NULL,1,'2025-08-15 05:44:49');
/*!40000 ALTER TABLE `Services_Offered` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-08-16 16:24:13
