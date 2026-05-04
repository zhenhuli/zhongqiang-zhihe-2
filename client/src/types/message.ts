export interface User {
  id: number
  username: string
}

export interface MessageWithUser {
  id: number
  content: string
  userId: number
  createdAt: string | Date
  user: User
}

export interface MessagesResponse {
  data: MessageWithUser[]
  total: number
  page: number
  limit: number
}

export interface CreateMessageDto {
  content: string
}
