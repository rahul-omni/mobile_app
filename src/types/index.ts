// src/types/index.ts
export * from './navigation';

// User types
export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  avatar?: string;
  role: 'lawyer' | 'client';
  createdAt: string;
  updatedAt: string;
}

// Case types
export interface Case {
  id: string;
  title: string;
  description: string;
  status: 'open' | 'in_progress' | 'closed';
  priority: 'low' | 'medium' | 'high';
  category: string;
  clientId: string;
  lawyerId?: string;
  createdAt: string;
  updatedAt: string;
  dueDate?: string;
}

// Case Data from API (matches web response)
export interface CaseData {
  id: string;
  serialNumber?: string;
  diaryNumber: string;
  caseNumber?: string;
  court: string;
  bench?: string;
  judgmentBy?: string;
  judgmentDate?: string;
  judgmentText?: string;
  judgmentUrl?: string;
  parties?: string;
  advocates?: string;
  date?: string;
  createdAt: string;
  updatedAt: string;
  file_path?: string;
  judgmentType?: string;
  caseType?: string;
  city?: string;
  district?: string;
  courtComplex?: string;
  courtType?: string;
  status?: string;
}

// Chat types
export interface ChatMessage {
  id: string;
  chatId: string;
  senderId: string;
  content: string;
  type: 'text' | 'image' | 'document';
  timestamp: string;
  isRead: boolean;
}

export interface Chat {
  id: string;
  caseId?: string;
  participants: string[];
  lastMessage?: ChatMessage;
  createdAt: string;
  updatedAt: string;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}
