// types/index.ts
// 共享类型定义

export interface WeeklyReport {
  id: string
  title: string
  weekNumber: number | null
  startDate: Date
  endDate: Date
  achievements: string
  challenges?: string | null
  nextWeekPlan?: string | null
  feedback?: string | null
  status: ReportStatus
  userId: string
  createdAt: Date
  updatedAt: Date
  user?: {
    id: string
    name: string | null
    email: string
    image: string | null
  }
}

export interface User {
  id: string
  name: string | null
  email: string
  image: string | null
  role: Role
  department?: string | null
  position?: string | null
  isActive: boolean
  createdAt: Date
  updatedAt: Date
  weeklyReports?: WeeklyReport[]
}

export enum Role {
  USER = 'USER',
  MANAGER = 'MANAGER',
  ADMIN = 'ADMIN'
}

export enum ReportStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  NEEDS_IMPROVEMENT = 'NEEDS_IMPROVEMENT'
}

export interface DashboardStats {
  totalUsers: number
  weeklyReports: number
  submitRate: number
  approvedReports: number
  pendingReports: number
}

export interface WeeklySubmission {
  week: string
  submissions: number
  approved: number
  pending: number
}

export interface UserSubmission {
  user: {
    id: string
    name: string | null
    email: string
    department: string | null
  }
  submissionCount: number
  lastSubmitted: Date | null
  status: 'submitted' | 'pending' | 'overdue'
}

// API响应类型
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T = any> extends ApiResponse<T> {
  pagination?: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}
