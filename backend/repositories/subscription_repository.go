package repositories

import (
	"time"
	"tiffin-backend/models"

	"gorm.io/gorm"
)

type SubscriptionRepository interface {
	Create(sub *models.Subscription) error
	GetByID(id uint) (*models.Subscription, error)
	GetActiveByCustomerID(customerID uint) (*models.Subscription, error)
	DeactivateActiveSubscriptions(customerID uint) error
	ListByCustomerID(customerID uint) ([]models.Subscription, error)
	Update(sub *models.Subscription) error
}

type subscriptionRepository struct {
	db *gorm.DB
}

func NewSubscriptionRepository(db *gorm.DB) SubscriptionRepository {
	return &subscriptionRepository{db: db}
}

func (r *subscriptionRepository) Create(sub *models.Subscription) error {
	return r.db.Create(sub).Error
}

func (r *subscriptionRepository) GetByID(id uint) (*models.Subscription, error) {
	var sub models.Subscription
	err := r.db.Preload("Customer").Preload("Plan").First(&sub, id).Error
	if err != nil {
		return nil, err
	}
	return &sub, nil
}

func (r *subscriptionRepository) GetActiveByCustomerID(customerID uint) (*models.Subscription, error) {
	var sub models.Subscription
	err := r.db.Preload("Plan").
		Where("customer_id = ? AND status = ? AND end_date >= ?", customerID, "active", time.Now()).
		First(&sub).Error
	if err != nil {
		return nil, err
	}
	return &sub, nil
}

func (r *subscriptionRepository) DeactivateActiveSubscriptions(customerID uint) error {
	return r.db.Model(&models.Subscription{}).
		Where("customer_id = ? AND status = ?", customerID, "active").
		Update("status", "cancelled").Error
}

func (r *subscriptionRepository) ListByCustomerID(customerID uint) ([]models.Subscription, error) {
	var subs []models.Subscription
	err := r.db.Preload("Plan").Where("customer_id = ?", customerID).Order("created_at desc").Find(&subs).Error
	return subs, err
}

func (r *subscriptionRepository) Update(sub *models.Subscription) error {
	return r.db.Save(sub).Error
}
