export interface User {
  id: string;
  username: string;
  email?: string;
  role: string;
  xp?: number;
  level?: number;
  XP?: number;  // Backend returns uppercase
  Level?: number;  // Backend returns uppercase
  avatar?: string;
  profileImage?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface AuthResponse {
  userId: string;
  token: string;
  username: string;
  role: string;
}
