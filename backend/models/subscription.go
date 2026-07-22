package models

import (
	"time"

	"gorm.io/gorm"
)

type Subscription struct {
	ID         uint           `gorm:"primaryKey" json:"id"`
	CustomerID uint           `gorm:"not null" json:"customer_id"`
	Customer   Customer       `gorm:"constraint:OnDelete:CASCADE;" json:"customer"`
	PlanID     uint           `gorm:"not null" json:"plan_id"`
	Plan       Plan           `gorm:"constraint:OnDelete:RESTRICT;" json:"plan"`
	StartDate  time.Time      `gorm:"not null" json:"start_date"`
	EndDate    time.Time      `gorm:"not null" json:"end_date"`
	Status     string         `gorm:"type:varchar(20);default:'active';not null" json:"status"` // 'active', 'expired', 'cancelled'
	CreatedAt  time.Time      `json:"created_at"`
	UpdatedAt  time.Time      `json:"updated_at"`
	DeletedAt  gorm.DeletedAt `gorm:"index" json:"deleted_at,omitempty"`
}
