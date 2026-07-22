export type UserRole = 'owner' | 'customer';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface Plan {
  id: number;
  name: string;
  description: string;
  price: number;
  type: 'daily' | 'weekly' | 'monthly';
  created_at?: string;
  updated_at?: string;
}

export interface ActivePlanSummary {
  subscription_id: number;
  plan_id: number;
  plan_name: string;
  price: number;
  type: 'daily' | 'weekly' | 'monthly';
  start_date: string;
  end_date: string;
  status: 'active' | 'expired' | 'cancelled';
}

export interface Customer {
  id: number;
  user_id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  status: 'active' | 'inactive';
  active_plan?: ActivePlanSummary | null;
  created_at: string;
  updated_at: string;
}

export interface Payment {
  id: number;
  customer_id: number;
  customer_name: string;
  customer_email: string;
  subscription_id?: number | null;
  plan_name?: string | null;
  amount: number;
  payment_date: string;
  status: 'paid' | 'pending';
  remarks: string;
  created_at: string;
}

export interface AuthResponse {
  token: string;
  user: {
    id: number;
    name: string;
    email: string;
    role: UserRole;
  };
}

export interface APIResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}
