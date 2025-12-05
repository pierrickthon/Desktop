import axios from 'axios'
import type { User, Article, Comment, NewsletterSubscription } from '../types'

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Intercepteur pour ajouter le token d'authentification
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Intercepteur pour gérer les erreurs 401 (token expiré)
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      const refreshToken = localStorage.getItem('refreshToken')
      if (refreshToken) {
        try {
          const { data } = await axios.post('/api/auth/refresh', { refreshToken })
          localStorage.setItem('accessToken', data.accessToken)
          // Réessayer la requête originale
          error.config.headers.Authorization = `Bearer ${data.accessToken}`
          return api.request(error.config)
        } catch {
          // Refresh token invalide, déconnexion
          localStorage.removeItem('accessToken')
          localStorage.removeItem('refreshToken')
          window.location.href = '/login'
        }
      } else {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

// Auth API
export const authApi = {
  register: async (data: { email: string; password: string; displayName: string }) => {
    const response = await api.post('/auth/register', data)
    return response.data
  },
  login: async (data: { email: string; password: string }) => {
    const response = await api.post('/auth/login', data)
    if (response.data.accessToken) {
      localStorage.setItem('accessToken', response.data.accessToken)
      localStorage.setItem('refreshToken', response.data.refreshToken)
    }
    return response.data
  },
  logout: () => {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
  },
  me: async (): Promise<{ user: User }> => {
    const response = await api.get('/auth/me')
    return response.data
  },
}

// Articles API
export const articlesApi = {
  list: async (params?: { page?: number; limit?: number }): Promise<{
    items: Article[]
    total: number
    page: number
    limit: number
  }> => {
    const response = await api.get('/articles', { params })
    return response.data
  },
  getBySlug: async (slug: string): Promise<Article> => {
    const response = await api.get(`/articles/${slug}`)
    return response.data
  },
  create: async (data: {
    title: string
    content: string
    excerpt?: string
    status?: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
    tags?: string[]
  }): Promise<Article> => {
    const response = await api.post('/articles', data)
    return response.data
  },
  update: async (id: string, data: Partial<{
    title: string
    content: string
    excerpt?: string
    status?: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
    tags?: string[]
  }>): Promise<Article> => {
    const response = await api.patch(`/articles/${id}`, data)
    return response.data
  },
  delete: async (id: string): Promise<Article> => {
    const response = await api.delete(`/articles/${id}`)
    return response.data
  },
}

// Comments API
export const commentsApi = {
  getByArticle: async (articleId: string): Promise<Comment[]> => {
    const response = await api.get(`/comments/article/${articleId}`)
    return response.data
  },
  create: async (articleId: string, content: string): Promise<Comment> => {
    const response = await api.post(`/comments/article/${articleId}`, { content })
    return response.data
  },
  moderate: async (id: string, status: 'PENDING' | 'APPROVED' | 'REJECTED'): Promise<Comment> => {
    const response = await api.patch(`/comments/${id}`, { status })
    return response.data
  },
  delete: async (id: string): Promise<void> => {
    await api.delete(`/comments/${id}`)
  },
}

// Newsletter API
export const newsletterApi = {
  subscribe: async (data: {
    email: string
    consent: true
    consentVersion: string
    source?: string
  }): Promise<NewsletterSubscription> => {
    const response = await api.post('/newsletter/subscribe', data)
    return response.data
  },
  unsubscribe: async (email: string): Promise<{ message: string }> => {
    const response = await api.post('/newsletter/unsubscribe', { email })
    return response.data
  },
  list: async (): Promise<NewsletterSubscription[]> => {
    const response = await api.get('/newsletter/subscriptions')
    return response.data
  },
}

