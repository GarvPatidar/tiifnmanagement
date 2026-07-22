package services

import (
	"errors"
	"tiffin-backend/dto"
	"tiffin-backend/models"
	"tiffin-backend/repositories"
	"tiffin-backend/utils"
)

type AuthService interface {
	Register(req *dto.RegisterRequest) (*dto.AuthResponse, error)
	Login(req *dto.LoginRequest) (*dto.AuthResponse, error)
	GetProfile(userID uint, role string) (interface{}, error)
}

type authService struct {
	userRepo     repositories.UserRepository
	customerRepo repositories.CustomerRepository
}

func NewAuthService(userRepo repositories.UserRepository, customerRepo repositories.CustomerRepository) AuthService {
	return &authService{userRepo: userRepo, customerRepo: customerRepo}
}

func (s *authService) Register(req *dto.RegisterRequest) (*dto.AuthResponse, error) {
	existing, _ := s.userRepo.GetByEmail(req.Email)
	if existing != nil {
		return nil, errors.New("email is already registered")
	}

	user := models.User{
		Name:     req.Name,
		Email:    req.Email,
		Password: req.Password,
		Role:     req.Role,
	}

	if err := user.HashPassword(); err != nil {
		return nil, err
	}

	if err := s.userRepo.Create(&user); err != nil {
		return nil, err
	}

	if user.Role == "customer" {
		customer := models.Customer{
			UserID:  user.ID,
			Phone:   "-",
			Address: "-",
			Status:  "active",
		}
		if err := s.customerRepo.Create(&customer); err != nil {
			return nil, err
		}
	}

	token, err := utils.GenerateToken(user.ID, user.Email, user.Role)
	if err != nil {
		return nil, err
	}

	return &dto.AuthResponse{
		Token: token,
		User: dto.UserSummary{
			ID:    user.ID,
			Name:  user.Name,
			Email: user.Email,
			Role:  user.Role,
		},
	}, nil
}

func (s *authService) Login(req *dto.LoginRequest) (*dto.AuthResponse, error) {
	user, err := s.userRepo.GetByEmail(req.Email)
	if err != nil {
		return nil, errors.New("invalid email or password")
	}

	if !user.CheckPassword(req.Password) {
		return nil, errors.New("invalid email or password")
	}

	token, err := utils.GenerateToken(user.ID, user.Email, user.Role)
	if err != nil {
		return nil, err
	}

	return &dto.AuthResponse{
		Token: token,
		User: dto.UserSummary{
			ID:    user.ID,
			Name:  user.Name,
			Email: user.Email,
			Role:  user.Role,
		},
	}, nil
}

func (s *authService) GetProfile(userID uint, role string) (interface{}, error) {
	user, err := s.userRepo.GetByID(userID)
	if err != nil {
		return nil, err
	}

	if role == "customer" {
		customer, err := s.customerRepo.GetByUserID(userID)
		if err != nil {
			return nil, err
		}
		return customer, nil
	}

	return user, nil
}
