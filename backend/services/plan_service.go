package services

import (
	"errors"
	"tiffin-backend/dto"
	"tiffin-backend/models"
	"tiffin-backend/repositories"
)

type PlanService interface {
	CreatePlan(req *dto.PlanRequest) (*models.Plan, error)
	GetPlan(id uint) (*models.Plan, error)
	ListPlans() ([]models.Plan, error)
	UpdatePlan(id uint, req *dto.PlanRequest) (*models.Plan, error)
	DeletePlan(id uint) error
}

type planService struct {
	planRepo repositories.PlanRepository
}

func NewPlanService(planRepo repositories.PlanRepository) PlanService {
	return &planService{planRepo: planRepo}
}

func (s *planService) CreatePlan(req *dto.PlanRequest) (*models.Plan, error) {
	plan := models.Plan{
		Name:        req.Name,
		Description: req.Description,
		Price:       req.Price,
		Type:        req.Type,
	}

	if err := s.planRepo.Create(&plan); err != nil {
		return nil, err
	}
	return &plan, nil
}

func (s *planService) GetPlan(id uint) (*models.Plan, error) {
	plan, err := s.planRepo.GetByID(id)
	if err != nil {
		return nil, errors.New("plan not found")
	}
	return plan, nil
}

func (s *planService) ListPlans() ([]models.Plan, error) {
	return s.planRepo.ListAll()
}

func (s *planService) UpdatePlan(id uint, req *dto.PlanRequest) (*models.Plan, error) {
	plan, err := s.planRepo.GetByID(id)
	if err != nil {
		return nil, errors.New("plan not found")
	}

	plan.Name = req.Name
	plan.Description = req.Description
	plan.Price = req.Price
	plan.Type = req.Type

	if err := s.planRepo.Update(plan); err != nil {
		return nil, err
	}
	return plan, nil
}

func (s *planService) DeletePlan(id uint) error {
	return s.planRepo.Delete(id)
}
