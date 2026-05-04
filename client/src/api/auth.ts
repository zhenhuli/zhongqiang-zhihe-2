import http from './http'
import type { LoginDto, RegisterDto, LoginResponse } from '@/types/user'

export const login = async (data: LoginDto): Promise<LoginResponse> => {
  const response = await http.post('/auth/login', data)
  return response.data
}

export const register = async (data: RegisterDto): Promise<LoginResponse> => {
  const response = await http.post('/auth/register', data)
  return response.data
}
