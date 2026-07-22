package repositories

import (
	"tiffin-backend/models"

	"gorm.io/gorm"
)

type PaymentRepository interface {
	Create(payment *models.Payment) error
	GetByID(id uint) (*models.Payment, error)
	ListAll() ([]models.Payment, error)
	ListByCustomerID(customerID uint) ([]models.Payment, error)
	Update(payment *models.Payment) error
}

type paymentRepository struct {
	db *gorm.DB
}

func NewPaymentRepository(db *gorm.DB) PaymentRepository {
	return &paymentRepository{db: db}
}

func (r *paymentRepository) Create(payment *models.Payment) error {
	return r.db.Create(payment).Error
}

func (r *paymentRepository) GetByID(id uint) (*models.Payment, error) {
	var payment models.Payment
	err := r.db.Preload("Customer.User").Preload("Subscription.Plan").First(&payment, id).Error
	if err != nil {
		return nil, err
	}
	return &payment, nil
}

func (r *paymentRepository) ListAll() ([]models.Payment, error) {
	var payments []models.Payment
	err := r.db.Preload("Customer.User").Preload("Subscription.Plan").Order("created_at desc").Find(&payments).Error
	return payments, err
}

func (r *paymentRepository) ListByCustomerID(customerID uint) ([]models.Payment, error) {
	var payments []models.Payment
	err := r.db.Preload("Customer.User").Preload("Subscription.Plan").Where("customer_id = ?", customerID).Order("created_at desc").Find(&payments).Error
	return payments, err
}

func (r *paymentRepository) Update(payment *models.Payment) error {
	return r.db.Save(payment).Error
}
