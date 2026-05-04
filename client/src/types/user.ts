export interface User {
  id: number
  username: string
}

export interface LoginResponse {
  user: User
  accessToken: string
}

export interface LoginDto {
  username: string
  password: string
}

export interface RegisterDto {
  username: string
  password: string
}
