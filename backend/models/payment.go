package models

import (
	"time"

	"gorm.io/gorm"
)

type Payment struct {
	ID             uint           `gorm:"primaryKey" json:"id"`
	CustomerID     uint           `gorm:"not null" json:"customer_id"`
	Customer       Customer       `gorm:"constraint:OnDelete:CASCADE;" json:"customer"`
	SubscriptionID *uint          `json:"subscription_id,omitempty"`
	Subscription   *Subscription  `gorm:"constraint:OnDelete:SET NULL;" json:"subscription,omitempty"`
	Amount         float64        `gorm:"type:decimal(10,2);not null" json:"amount"`
	PaymentDate    time.Time      `gorm:"not null" json:"payment_date"`
	Status         string         `gorm:"type:varchar(20);default:'pending';not null" json:"status"` // 'paid', 'pending'
	Remarks        string         `gorm:"type:varchar(255)" json:"remarks"`
	CreatedAt      time.Time      `json:"created_at"`
	UpdatedAt      time.Time      `json:"updated_at"`
	DeletedAt      gorm.DeletedAt `gorm:"index" json:"deleted_at,omitempty"`
}
