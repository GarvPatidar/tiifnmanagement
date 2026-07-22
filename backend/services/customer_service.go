package services

import (
	"errors"
	"time"
	"tiffin-backend/dto"
	"tiffin-backend/models"
	"tiffin-backend/repositories"
)

type CustomerService interface {
	CreateCustomer(req *dto.CreateCustomerRequest) (*dto.CustomerResponse, error)
	UpdateCustomer(id uint, req *dto.UpdateCustomerRequest) (*dto.CustomerResponse, error)
	DeleteCustomer(id uint) error
	GetCustomer(id uint) (*dto.CustomerResponse, error)
	GetCustomerByUserID(userID uint) (*dto.CustomerResponse, error)
	ListCustomers(search string) ([]dto.CustomerResponse, error)
}

type customerService struct {
	userRepo     repositories.UserRepository
	customerRepo repositories.CustomerRepository
	planRepo     repositories.PlanRepository
	subRepo      repositories.SubscriptionRepository
	paymentRepo  repositories.PaymentRepository
}

func NewCustomerService(
	userRepo repositories.UserRepository,
	customerRepo repositories.CustomerRepository,
	planRepo repositories.PlanRepository,
	subRepo repositories.SubscriptionRepository,
	paymentRepo repositories.PaymentRepository,
) CustomerService {
	return &customerService{
		userRepo:     userRepo,
		customerRepo: customerRepo,
		planRepo:     planRepo,
		subRepo:      subRepo,
		paymentRepo:  paymentRepo,
	}
}

func (s *customerService) CreateCustomer(req *dto.CreateCustomerRequest) (*dto.CustomerResponse, error) {
	existing, _ := s.userRepo.GetByEmail(req.Email)
	if existing != nil {
		return nil, errors.New("email is already registered")
	}

	user := models.User{
		Name:     req.Name,
		Email:    req.Email,
		Password: req.Password,
		Role:     "customer",
	}
	if err := user.HashPassword(); err != nil {
		return nil, err
	}
	if err := s.userRepo.Create(&user); err != nil {
		return nil, err
	}

	status := req.Status
	if status == "" {
		status = "active"
	}

	customer := models.Customer{
		UserID:  user.ID,
		Phone:   req.Phone,
		Address: req.Address,
		Status:  status,
	}
	if err := s.customerRepo.Create(&customer); err != nil {
		return nil, err
	}

	var activePlanSummary *dto.ActivePlanSummary
	if req.PlanID > 0 {
		sub, err := s.assignPlan(customer.ID, req.PlanID)
		if err == nil {
			activePlanSummary = &dto.ActivePlanSummary{
				SubscriptionID: sub.ID,
				PlanID:         sub.PlanID,
				PlanName:       sub.Plan.Name,
				Price:          sub.Plan.Price,
				Type:           sub.Plan.Type,
				StartDate:      sub.StartDate,
				EndDate:        sub.EndDate,
				Status:         sub.Status,
			}
		}
	}

	return &dto.CustomerResponse{
		ID:         customer.ID,
		UserID:     customer.UserID,
		Name:       user.Name,
		Email:      user.Email,
		Phone:      customer.Phone,
		Address:    customer.Address,
		Status:     customer.Status,
		ActivePlan: activePlanSummary,
		CreatedAt:  customer.CreatedAt,
		UpdatedAt:  customer.UpdatedAt,
	}, nil
}

func (s *customerService) UpdateCustomer(id uint, req *dto.UpdateCustomerRequest) (*dto.CustomerResponse, error) {
	customer, err := s.customerRepo.GetByID(id)
	if err != nil {
		return nil, errors.New("customer not found")
	}

	user, err := s.userRepo.GetByID(customer.UserID)
	if err != nil {
		return nil, errors.New("associated user account not found")
	}

	user.Name = req.Name
	user.Email = req.Email
	if err := s.userRepo.Update(user); err != nil {
		return nil, err
	}

	customer.Phone = req.Phone
	customer.Address = req.Address
	customer.Status = req.Status
	if err := s.customerRepo.Update(customer); err != nil {
		return nil, err
	}

	var activePlanSummary *dto.ActivePlanSummary
	
	currentSub, _ := s.subRepo.GetActiveByCustomerID(customer.ID)
	
	if req.PlanID > 0 {
		if currentSub == nil || currentSub.PlanID != req.PlanID {
			sub, err := s.assignPlan(customer.ID, req.PlanID)
			if err == nil {
				activePlanSummary = &dto.ActivePlanSummary{
					SubscriptionID: sub.ID,
					PlanID:         sub.PlanID,
					PlanName:       sub.Plan.Name,
					Price:          sub.Plan.Price,
					Type:           sub.Plan.Type,
					StartDate:      sub.StartDate,
					EndDate:        sub.EndDate,
					Status:         sub.Status,
				}
			}
		} else {
			activePlanSummary = &dto.ActivePlanSummary{
				SubscriptionID: currentSub.ID,
				PlanID:         currentSub.PlanID,
				PlanName:       currentSub.Plan.Name,
				Price:          currentSub.Plan.Price,
				Type:           currentSub.Plan.Type,
				StartDate:      currentSub.StartDate,
				EndDate:        currentSub.EndDate,
				Status:         currentSub.Status,
			}
		}
	} else if currentSub != nil {
		activePlanSummary = &dto.ActivePlanSummary{
			SubscriptionID: currentSub.ID,
			PlanID:         currentSub.PlanID,
			PlanName:       currentSub.Plan.Name,
			Price:          currentSub.Plan.Price,
			Type:           currentSub.Plan.Type,
			StartDate:      currentSub.StartDate,
			EndDate:        currentSub.EndDate,
			Status:         currentSub.Status,
		}
	}

	return &dto.CustomerResponse{
		ID:         customer.ID,
		UserID:     customer.UserID,
		Name:       user.Name,
		Email:      user.Email,
		Phone:      customer.Phone,
		Address:    customer.Address,
		Status:     customer.Status,
		ActivePlan: activePlanSummary,
		CreatedAt:  customer.CreatedAt,
		UpdatedAt:  customer.UpdatedAt,
	}, nil
}

func (s *customerService) DeleteCustomer(id uint) error {
	return s.customerRepo.Delete(id)
}

func (s *customerService) GetCustomer(id uint) (*dto.CustomerResponse, error) {
	customer, err := s.customerRepo.GetByID(id)
	if err != nil {
		return nil, errors.New("customer not found")
	}

	var activePlanSummary *dto.ActivePlanSummary
	currentSub, _ := s.subRepo.GetActiveByCustomerID(customer.ID)
	if currentSub != nil {
		activePlanSummary = &dto.ActivePlanSummary{
			SubscriptionID: currentSub.ID,
			PlanID:         currentSub.PlanID,
			PlanName:       currentSub.Plan.Name,
			Price:          currentSub.Plan.Price,
			Type:           currentSub.Plan.Type,
			StartDate:      currentSub.StartDate,
			EndDate:        currentSub.EndDate,
			Status:         currentSub.Status,
		}
	}

	return &dto.CustomerResponse{
		ID:         customer.ID,
		UserID:     customer.UserID,
		Name:       customer.User.Name,
		Email:      customer.User.Email,
		Phone:      customer.Phone,
		Address:    customer.Address,
		Status:     customer.Status,
		ActivePlan: activePlanSummary,
		CreatedAt:  customer.CreatedAt,
		UpdatedAt:  customer.UpdatedAt,
	}, nil
}

func (s *customerService) GetCustomerByUserID(userID uint) (*dto.CustomerResponse, error) {
	customer, err := s.customerRepo.GetByUserID(userID)
	if err != nil {
		return nil, errors.New("customer profile not found")
	}

	var activePlanSummary *dto.ActivePlanSummary
	currentSub, _ := s.subRepo.GetActiveByCustomerID(customer.ID)
	if currentSub != nil {
		activePlanSummary = &dto.ActivePlanSummary{
			SubscriptionID: currentSub.ID,
			PlanID:         currentSub.PlanID,
			PlanName:       currentSub.Plan.Name,
			Price:          currentSub.Plan.Price,
			Type:           currentSub.Plan.Type,
			StartDate:      currentSub.StartDate,
			EndDate:        currentSub.EndDate,
			Status:         currentSub.Status,
		}
	}

	return &dto.CustomerResponse{
		ID:         customer.ID,
		UserID:     customer.UserID,
		Name:       customer.User.Name,
		Email:      customer.User.Email,
		Phone:      customer.Phone,
		Address:    customer.Address,
		Status:     customer.Status,
		ActivePlan: activePlanSummary,
		CreatedAt:  customer.CreatedAt,
		UpdatedAt:  customer.UpdatedAt,
	}, nil
}

func (s *customerService) ListCustomers(search string) ([]dto.CustomerResponse, error) {
	customers, err := s.customerRepo.ListAll(search)
	if err != nil {
		return nil, err
	}

	var responseList []dto.CustomerResponse
	for _, customer := range customers {
		var activePlanSummary *dto.ActivePlanSummary
		currentSub, _ := s.subRepo.GetActiveByCustomerID(customer.ID)
		if currentSub != nil {
			activePlanSummary = &dto.ActivePlanSummary{
				SubscriptionID: currentSub.ID,
				PlanID:         currentSub.PlanID,
				PlanName:       currentSub.Plan.Name,
				Price:          currentSub.Plan.Price,
				Type:           currentSub.Plan.Type,
				StartDate:      currentSub.StartDate,
				EndDate:        currentSub.EndDate,
				Status:         currentSub.Status,
			}
		}

		responseList = append(responseList, dto.CustomerResponse{
			ID:         customer.ID,
			UserID:     customer.UserID,
			Name:       customer.User.Name,
			Email:      customer.User.Email,
			Phone:      customer.Phone,
			Address:    customer.Address,
			Status:     customer.Status,
			ActivePlan: activePlanSummary,
			CreatedAt:  customer.CreatedAt,
			UpdatedAt:  customer.UpdatedAt,
		})
	}

	return responseList, nil
}

func (s *customerService) assignPlan(customerID uint, planID uint) (*models.Subscription, error) {
	plan, err := s.planRepo.GetByID(planID)
	if err != nil {
		return nil, errors.New("selected plan not found")
	}

	s.subRepo.DeactivateActiveSubscriptions(customerID)

	startDate := time.Now()
	var endDate time.Time
	switch plan.Type {
	case "daily":
		endDate = startDate.AddDate(0, 0, 1)
	case "weekly":
		endDate = startDate.AddDate(0, 0, 7)
	case "monthly":
		endDate = startDate.AddDate(0, 0, 30)
	default:
		endDate = startDate.AddDate(0, 0, 30)
	}

	sub := models.Subscription{
		CustomerID: customerID,
		PlanID:     planID,
		StartDate:  startDate,
		EndDate:    endDate,
		Status:     "active",
	}
	if err := s.subRepo.Create(&sub); err != nil {
		return nil, err
	}
	
	sub.Plan = *plan

	payment := models.Payment{
		CustomerID:     customerID,
		SubscriptionID: &sub.ID,
		Amount:         plan.Price,
		PaymentDate:    time.Now(),
		Status:         "pending",
		Remarks:        "Subscription started: " + plan.Name,
	}
	_ = s.paymentRepo.Create(&payment)

	return &sub, nil
}
