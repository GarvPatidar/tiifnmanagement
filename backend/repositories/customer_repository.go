package repositories

import (
	"fmt"
	"tiffin-backend/models"

	"gorm.io/gorm"
)

type CustomerRepository interface {
	Create(customer *models.Customer) error
	GetByID(id uint) (*models.Customer, error)
	GetByUserID(userID uint) (*models.Customer, error)
	ListAll(search string) ([]models.Customer, error)
	Update(customer *models.Customer) error
	Delete(id uint) error
}

type customerRepository struct {
	db *gorm.DB
}

func NewCustomerRepository(db *gorm.DB) CustomerRepository {
	return &customerRepository{db: db}
}

func (r *customerRepository) Create(customer *models.Customer) error {
	return r.db.Create(customer).Error
}

func (r *customerRepository) GetByID(id uint) (*models.Customer, error) {
	var customer models.Customer
	err := r.db.Preload("User").First(&customer, id).Error
	if err != nil {
		return nil, err
	}
	return &customer, nil
}

func (r *customerRepository) GetByUserID(userID uint) (*models.Customer, error) {
	var customer models.Customer
	err := r.db.Preload("User").Where("user_id = ?", userID).First(&customer).Error
	if err != nil {
		return nil, err
	}
	return &customer, nil
}

func (r *customerRepository) ListAll(search string) ([]models.Customer, error) {
	var customers []models.Customer
	query := r.db.Preload("User").Joins("JOIN users ON users.id = customers.user_id")
	if search != "" {
		likePattern := fmt.Sprintf("%%%s%%", search)
		query = query.Where("users.name ILIKE ? OR users.email ILIKE ? OR customers.phone ILIKE ? OR customers.address ILIKE ?", 
			likePattern, likePattern, likePattern, likePattern)
	}
	err := query.Find(&customers).Error
	return customers, err
}

func (r *customerRepository) Update(customer *models.Customer) error {
	return r.db.Save(customer).Error
}

func (r *customerRepository) Delete(id uint) error {
	var customer models.Customer
	if err := r.db.First(&customer, id).Error; err == nil {
		r.db.Delete(&models.Customer{}, id)
		return r.db.Delete(&models.User{}, customer.UserID).Error
	}
	return gorm.ErrRecordNotFound
}
