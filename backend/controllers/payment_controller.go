package controllers

import (
	"net/http"
	"strconv"

	"tiffin-backend/dto"
	"tiffin-backend/services"
	"tiffin-backend/utils"

	"github.com/gin-gonic/gin"
)

type PaymentController struct {
	paymentService services.PaymentService
}

func NewPaymentController(paymentService services.PaymentService) *PaymentController {
	return &PaymentController{paymentService: paymentService}
}

func (ctrl *PaymentController) Create(c *gin.Context) {
	var req dto.CreatePaymentRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.SendErrorResponse(c, http.StatusBadRequest, err.Error())
		return
	}

	res, err := ctrl.paymentService.CreatePayment(&req)
	if err != nil {
		utils.SendErrorResponse(c, http.StatusBadRequest, err.Error())
		return
	}

	utils.SendSuccessResponse(c, http.StatusCreated, "Payment recorded successfully", res)
}

func (ctrl *PaymentController) UpdateStatus(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseUint(idStr, 10, 32)
	if err != nil {
		utils.SendErrorResponse(c, http.StatusBadRequest, "Invalid payment ID")
		return
	}

	var req dto.UpdatePaymentStatusRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.SendErrorResponse(c, http.StatusBadRequest, err.Error())
		return
	}

	res, err := ctrl.paymentService.UpdatePaymentStatus(uint(id), &req)
	if err != nil {
		utils.SendErrorResponse(c, http.StatusBadRequest, err.Error())
		return
	}

	utils.SendSuccessResponse(c, http.StatusOK, "Payment status updated successfully", res)
}

func (ctrl *PaymentController) List(c *gin.Context) {
	userIDVal, exists := c.Get("userID")
	roleVal, exists2 := c.Get("role")

	if !exists || !exists2 {
		utils.SendErrorResponse(c, http.StatusUnauthorized, "Unauthorized")
		return
	}

	userID := userIDVal.(uint)
	role := roleVal.(string)

	res, err := ctrl.paymentService.ListPayments(userID, role)
	if err != nil {
		utils.SendErrorResponse(c, http.StatusBadRequest, err.Error())
		return
	}

	utils.SendSuccessResponse(c, http.StatusOK, "Payments retrieved successfully", res)
}
