export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
  hasNextPage: boolean
  hasPrevPage: boolean
}

export interface ApiErrorDetail {
  code: string
  message: string
  field?: string
}

export interface ApiResponse<T> {
  success: boolean
  data: T
  message: string
  meta?: PaginationMeta
  errors?: ApiErrorDetail[]
  timestamp: string
}
