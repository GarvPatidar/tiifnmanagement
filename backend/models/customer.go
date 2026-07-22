package models

import (
	"time"

	"gorm.io/gorm"
)

type Customer struct {
	ID        uint           `gorm:"primaryKey" json:"id"`
	UserID    uint           `gorm:"uniqueIndex;not null" json:"user_id"`
	User      User           `gorm:"constraint:OnDelete:CASCADE;" json:"user"`
	Phone     string         `gorm:"type:varchar(20);not null" json:"phone"`
	Address   string         `gorm:"type:text;not null" json:"address"`
	Status    string         `gorm:"type:varchar(20);default:'active';not null" json:"status"` // 'active' or 'inactive'
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"deleted_at,omitempty"`
}
