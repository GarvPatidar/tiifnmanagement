package dto

import "time"

type CreateCustomerRequest struct {
	Name     string `json:"name" binding:"required"`
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required,min=6"`
	Phone    string `json:"phone" binding:"required"`
	Address  string `json:"address" binding:"required"`
	Status   string `json:"status" binding:"omitempty,oneof=active inactive"`
	PlanID   uint   `json:"plan_id" binding:"omitempty"`
}

type UpdateCustomerRequest struct {
	Name    string `json:"name" binding:"required"`
	Email   string `json:"email" binding:"required,email"`
	Phone   string `json:"phone" binding:"required"`
	Address string `json:"address" binding:"required"`
	Status  string `json:"status" binding:"required,oneof=active inactive"`
	PlanID  uint   `json:"plan_id" binding:"omitempty"`
}

type CustomerResponse struct {
	ID             uint                 `json:"id"`
	UserID         uint                 `json:"user_id"`
	Name           string               `json:"name"`
	Email          string               `json:"email"`
	Phone          string               `json:"phone"`
	Address        string               `json:"address"`
	Status         string               `json:"status"`
	ActivePlan     *ActivePlanSummary   `json:"active_plan,omitempty"`
	CreatedAt      time.Time            `json:"created_at"`
	UpdatedAt      time.Time            `json:"updated_at"`
}

type ActivePlanSummary struct {
	SubscriptionID uint      `json:"subscription_id"`
	PlanID         uint      `json:"plan_id"`
	PlanName       string    `json:"plan_name"`
	Price          float64   `json:"price"`
	Type           string    `json:"type"`
	StartDate      time.Time `json:"start_date"`
	EndDate        time.Time `json:"end_date"`
	Status         string    `json:"status"`
}
