package routes

import (
	"tiffin-backend/controllers"
	"tiffin-backend/middleware"

	"github.com/gin-gonic/gin"
)

func SetupRouter(
	authCtrl *controllers.AuthController,
	customerCtrl *controllers.CustomerController,
	planCtrl *controllers.PlanController,
	paymentCtrl *controllers.PaymentController,
) *gin.Engine {
	r := gin.Default()

	// CORS Middleware
	r.Use(func(c *gin.Context) {
		c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
		c.Writer.Header().Set("Access-Control-Allow-Credentials", "true")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Content-Length, Accept-Encoding, X-CSRF-Token, Authorization, accept, origin, Cache-Control, X-Requested-With")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS, GET, PUT, DELETE")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}

		c.Next()
	})

	api := r.Group("/api")
	{
		// Authentication Routes (Public)
		auth := api.Group("/auth")
		{
			auth.POST("/register", authCtrl.Register)
			auth.POST("/login", authCtrl.Login)
			auth.GET("/profile", middleware.JWTAuthMiddleware(), authCtrl.GetProfile)
		}

		// Protected Routes
		protected := api.Group("")
		protected.Use(middleware.JWTAuthMiddleware())
		{
			// Customer Routes (Owner Only)
			customers := protected.Group("/customers")
			customers.Use(middleware.RoleMiddleware("owner"))
			{
				customers.GET("", customerCtrl.List)
				customers.POST("", customerCtrl.Create)
				customers.PUT("/:id", customerCtrl.Update)
				customers.DELETE("/:id", customerCtrl.Delete)
			}

			// Plan Routes
			plans := protected.Group("/plans")
			{
				plans.GET("", planCtrl.List)
				plans.POST("", middleware.RoleMiddleware("owner"), planCtrl.Create)
				plans.PUT("/:id", middleware.RoleMiddleware("owner"), planCtrl.Update)
				plans.DELETE("/:id", middleware.RoleMiddleware("owner"), planCtrl.Delete)
			}

			// Payment Routes
			payments := protected.Group("/payments")
			{
				payments.GET("", paymentCtrl.List)
				payments.POST("", middleware.RoleMiddleware("owner"), paymentCtrl.Create)
				payments.PUT("/:id", middleware.RoleMiddleware("owner"), paymentCtrl.UpdateStatus)
			}
		}
	}

	return r
}
