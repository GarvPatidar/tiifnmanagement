package controllers

import (
	"net/http"

	"tiffin-backend/dto"
	"tiffin-backend/services"
	"tiffin-backend/utils"

	"github.com/gin-gonic/gin"
)

type AuthController struct {
	authService services.AuthService
}

func NewAuthController(authService services.AuthService) *AuthController {
	return &AuthController{authService: authService}
}

func (ctrl *AuthController) Register(c *gin.Context) {
	var req dto.RegisterRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.SendErrorResponse(c, http.StatusBadRequest, err.Error())
		return
	}

	res, err := ctrl.authService.Register(&req)
	if err != nil {
		utils.SendErrorResponse(c, http.StatusBadRequest, err.Error())
		return
	}

	utils.SendSuccessResponse(c, http.StatusCreated, "Registration successful", res)
}

func (ctrl *AuthController) Login(c *gin.Context) {
	var req dto.LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.SendErrorResponse(c, http.StatusBadRequest, err.Error())
		return
	}

	res, err := ctrl.authService.Login(&req)
	if err != nil {
		utils.SendErrorResponse(c, http.StatusUnauthorized, err.Error())
		return
	}

	utils.SendSuccessResponse(c, http.StatusOK, "Login successful", res)
}

func (ctrl *AuthController) GetProfile(c *gin.Context) {
	userIDVal, exists := c.Get("userID")
	roleVal, exists2 := c.Get("role")

	if !exists || !exists2 {
		utils.SendErrorResponse(c, http.StatusUnauthorized, "Unauthorized")
		return
	}

	userID := userIDVal.(uint)
	role := roleVal.(string)

	profile, err := ctrl.authService.GetProfile(userID, role)
	if err != nil {
		utils.SendErrorResponse(c, http.StatusNotFound, err.Error())
		return
	}

	utils.SendSuccessResponse(c, http.StatusOK, "Profile retrieved successfully", profile)
}
