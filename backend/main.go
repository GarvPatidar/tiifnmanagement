package main

import (
	"fmt"
	"log"

	"tiffin-backend/config"
	"tiffin-backend/controllers"
	"tiffin-backend/database"
	"tiffin-backend/repositories"
	"tiffin-backend/routes"
	"tiffin-backend/services"
)

func main() {
	config.LoadConfig()

	database.InitDB()

	userRepo := repositories.NewUserRepository(database.DB)
	customerRepo := repositories.NewCustomerRepository(database.DB)
	planRepo := repositories.NewPlanRepository(database.DB)
	subRepo := repositories.NewSubscriptionRepository(database.DB)
	paymentRepo := repositories.NewPaymentRepository(database.DB)

	authService := services.NewAuthService(userRepo, customerRepo)
	customerService := services.NewCustomerService(userRepo, customerRepo, planRepo, subRepo, paymentRepo)
	planService := services.NewPlanService(planRepo)
	paymentService := services.NewPaymentService(paymentRepo, customerRepo)

	authCtrl := controllers.NewAuthController(authService)
	customerCtrl := controllers.NewCustomerController(customerService)
	planCtrl := controllers.NewPlanController(planService)
	paymentCtrl := controllers.NewPaymentController(paymentService)

	r := routes.SetupRouter(authCtrl, customerCtrl, planCtrl, paymentCtrl)

	port := config.AppConfig.Port
	log.Printf("Starting backend server on port %s...\n", port)
	if err := r.Run(fmt.Sprintf(":%s", port)); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}
