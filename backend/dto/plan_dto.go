package dto

type PlanRequest struct {
	Name        string  `json:"name" binding:"required"`
	Description string  `json:"description"`
	Price       float64 `json:"price" binding:"required,gt=0"`
	Type        string  `json:"type" binding:"required,oneof=daily weekly monthly"`
}
