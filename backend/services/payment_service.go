package services

import (
	"errors"
	"time"
	"tiffin-backend/dto"
	"tiffin-backend/models"
	"tiffin-backend/repositories"
)

type PaymentService interface {
	CreatePayment(req *dto.CreatePaymentRequest) (*dto.PaymentResponse, error)
	UpdatePaymentStatus(id uint, req *dto.UpdatePaymentStatusRequest) (*dto.PaymentResponse, error)
	ListPayments(userID uint, role string) ([]dto.PaymentResponse, error)
}

type paymentService struct {
	paymentRepo  repositories.PaymentRepository
	customerRepo repositories.CustomerRepository
}

func NewPaymentService(paymentRepo repositories.PaymentRepository, customerRepo repositories.CustomerRepository) PaymentService {
	return &paymentService{paymentRepo: paymentRepo, customerRepo: customerRepo}
}

func (s *paymentService) CreatePayment(req *dto.CreatePaymentRequest) (*dto.PaymentResponse, error) {
	customer, err := s.customerRepo.GetByID(req.CustomerID)
	if err != nil {
		return nil, errors.New("customer not found")
	}

	payment := models.Payment{
		CustomerID:  req.CustomerID,
		Amount:      req.Amount,
		PaymentDate: time.Now(),
		Status:      req.Status,
		Remarks:     req.Remarks,
	}

	if err := s.paymentRepo.Create(&payment); err != nil {
		return nil, err
	}

	return &dto.PaymentResponse{
		ID:            payment.ID,
		CustomerID:    payment.CustomerID,
		CustomerName:  customer.User.Name,
		CustomerEmail: customer.User.Email,
		Amount:        payment.Amount,
		PaymentDate:   payment.PaymentDate,
		Status:        payment.Status,
		Remarks:       payment.Remarks,
		CreatedAt:     payment.CreatedAt,
	}, nil
}

func (s *paymentService) UpdatePaymentStatus(id uint, req *dto.UpdatePaymentStatusRequest) (*dto.PaymentResponse, error) {
	payment, err := s.paymentRepo.GetByID(id)
	if err != nil {
		return nil, errors.New("payment record not found")
	}

	payment.Status = req.Status
	if req.Status == "paid" {
		payment.PaymentDate = time.Now()
	}

	if err := s.paymentRepo.Update(payment); err != nil {
		return nil, err
	}

	var planName string
	if payment.Subscription != nil {
		planName = payment.Subscription.Plan.Name
	}

	return &dto.PaymentResponse{
		ID:             payment.ID,
		CustomerID:     payment.CustomerID,
		CustomerName:   payment.Customer.User.Name,
		CustomerEmail:  payment.Customer.User.Email,
		SubscriptionID: payment.SubscriptionID,
		PlanName:       planName,
		Amount:         payment.Amount,
		PaymentDate:    payment.PaymentDate,
		Status:         payment.Status,
		Remarks:        payment.Remarks,
		CreatedAt:      payment.CreatedAt,
	}, nil
}

func (s *paymentService) ListPayments(userID uint, role string) ([]dto.PaymentResponse, error) {
	var payments []models.Payment
	var err error

	if role == "owner" {
		payments, err = s.paymentRepo.ListAll()
	} else {
		customer, errProfile := s.customerRepo.GetByUserID(userID)
		if errProfile != nil {
			return nil, errors.New("customer profile not found")
		}
		payments, err = s.paymentRepo.ListByCustomerID(customer.ID)
	}

	if err != nil {
		return nil, err
	}

	var responses []dto.PaymentResponse
	for _, p := range payments {
		var planName string
		if p.Subscription != nil {
			planName = p.Subscription.Plan.Name
		}

		responses = append(responses, dto.PaymentResponse{
			ID:             p.ID,
			CustomerID:     p.CustomerID,
			CustomerName:   p.Customer.User.Name,
			CustomerEmail:  p.Customer.User.Email,
			SubscriptionID: p.SubscriptionID,
			PlanName:       planName,
			Amount:         p.Amount,
			PaymentDate:    p.PaymentDate,
			Status:         p.Status,
			Remarks:        p.Remarks,
			CreatedAt:      p.CreatedAt,
		})
	}

	return responses, nil
}
