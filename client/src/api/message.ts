import http from './http'
import type { MessagesResponse, MessageWithUser, CreateMessageDto } from '@/types/message'

export const getMessages = async (page: number = 1, limit: number = 10): Promise<MessagesResponse> => {
  const response = await http.get(`/messages?page=${page}&limit=${limit}`)
  return response.data
}

export const getLatestMessages = async (timestamp: Date): Promise<MessageWithUser[]> => {
  const response = await http.get(`/messages/latest?timestamp=${timestamp.toISOString()}`)
  return response.data
}

export const createMessage = async (data: CreateMessageDto): Promise<MessageWithUser> => {
  const response = await http.post('/messages', data)
  return response.data
}
