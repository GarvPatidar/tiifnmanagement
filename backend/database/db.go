package database

import (
	"fmt"
	"log"

	"tiffin-backend/config"
	"tiffin-backend/models"

	"github.com/glebarez/sqlite"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

var DB *gorm.DB

func InitDB() {
	dsn := fmt.Sprintf("host=%s user=%s password=%s dbname=%s port=%s sslmode=%s",
		config.AppConfig.DBHost,
		config.AppConfig.DBUser,
		config.AppConfig.DBPass,
		config.AppConfig.DBName,
		config.AppConfig.DBPort,
		config.AppConfig.DBSSLMode,
	)

	log.Println("Attempting to connect to PostgreSQL...")
	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Printf("PostgreSQL connection failed: %v. Trying template db connection...\n", err)
		
		defaultDsn := fmt.Sprintf("host=%s user=%s password=%s port=%s sslmode=%s dbname=postgres",
			config.AppConfig.DBHost,
			config.AppConfig.DBUser,
			config.AppConfig.DBPass,
			config.AppConfig.DBPort,
			config.AppConfig.DBSSLMode,
		)
		tempDb, errTemp := gorm.Open(postgres.Open(defaultDsn), &gorm.Config{})
		if errTemp == nil {
			log.Printf("Connected to postgres template db. Creating database %s if not exists...\n", config.AppConfig.DBName)
			tempDb.Exec(fmt.Sprintf("CREATE DATABASE %s", config.AppConfig.DBName))
			db, err = gorm.Open(postgres.Open(dsn), &gorm.Config{})
		}
	}

	if err != nil {
		log.Printf("PostgreSQL setup failed. Falling back to local SQLite database (tiffin.db) for testing...\n")
		db, err = gorm.Open(sqlite.Open("tiffin.db"), &gorm.Config{})
		if err != nil {
			log.Fatalf("Failed to initialize SQLite database fallback: %v", err)
		}
		log.Println("Successfully connected to SQLite database (tiffin.db)")
	} else {
		log.Println("Successfully connected to PostgreSQL database")
	}

	DB = db

	log.Println("Running GORM AutoMigrations...")
	err = DB.AutoMigrate(
		&models.User{},
		&models.Customer{},
		&models.Plan{},
		&models.Subscription{},
		&models.Payment{},
	)
	if err != nil {
		log.Fatalf("Migration failed: %v", err)
	}

	log.Println("Migrations completed successfully.")
	SeedData()
}

func SeedData() {
	var ownerCount int64
	DB.Model(&models.User{}).Where("role = ?", "owner").Count(&ownerCount)
	if ownerCount == 0 {
		owner := models.User{
			Name:     "Tiffin Owner",
			Email:    "owner@tiffin.com",
			Password: "password123",
			Role:     "owner",
		}
		if err := owner.HashPassword(); err == nil {
			DB.Create(&owner)
			log.Println("Seeded default owner account: owner@tiffin.com / password123")
		}
	}

	var planCount int64
	DB.Model(&models.Plan{}).Count(&planCount)
	if planCount == 0 {
		plans := []models.Plan{
			{
				Name:        "Daily Basic Tiffin",
				Description: "Includes 4 Roti, 1 Sabji, Rice, and Dal. Perfect for a single meal.",
				Price:       80.00,
				Type:        "daily",
			},
			{
				Name:        "Weekly Premium Tiffin",
				Description: "Premium meals for 7 days. Includes special dish on Sunday.",
				Price:       500.00,
				Type:        "weekly",
			},
			{
				Name:        "Monthly Standard Tiffin",
				Description: "Standard home-style lunch or dinner for 30 days.",
				Price:       2000.00,
				Type:        "monthly",
			},
		}
		DB.Create(&plans)
		log.Println("Seeded default plans (Daily, Weekly, Monthly)")
	}
}
