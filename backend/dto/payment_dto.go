package dto

import "time"

type CreatePaymentRequest struct {
	CustomerID uint    `json:"customer_id" binding:"required"`
	Amount     float64 `json:"amount" binding:"required,gt=0"`
	Status     string  `json:"status" binding:"required,oneof=paid pending"`
	Remarks    string  `json:"remarks"`
}

type UpdatePaymentStatusRequest struct {
	Status string `json:"status" binding:"required,oneof=paid pending"`
}

type PaymentResponse struct {
	ID             uint           `json:"id"`
	CustomerID     uint           `json:"customer_id"`
	CustomerName   string         `json:"customer_name"`
	CustomerEmail  string         `json:"customer_email"`
	SubscriptionID *uint          `json:"subscription_id,omitempty"`
	PlanName       string         `json:"plan_name,omitempty"`
	Amount         float64        `json:"amount"`
	PaymentDate    time.Time      `json:"payment_date"`
	Status         string         `json:"status"`
	Remarks        string         `json:"remarks"`
	CreatedAt      time.Time      `json:"created_at"`
}
