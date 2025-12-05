export type UserRole = 'ADMIN' | 'USER' | 'READER'

export interface User {
  id: string
  email: string
  displayName: string
  role: UserRole
}

export interface Article {
  id: string
  title: string
  slug: string
  content: string
  excerpt?: string
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
  publishedAt?: string
  createdAt: string
  updatedAt: string
  tags: string[]
  author?: {
    id: string
    displayName: string
  }
}

export interface Comment {
  id: string
  content: string
  status: 'PENDING' | 'APPROVED' | 'REJECTED'
  createdAt: string
  author: {
    id: string
    displayName: string
  }
}

export interface NewsletterSubscription {
  id: string
  email: string
  consentGivenAt: string
  consentVersion: string
  unsubscribedAt?: string
  source?: string
}

