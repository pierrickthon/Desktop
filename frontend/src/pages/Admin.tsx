import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { articlesApi, commentsApi, newsletterApi } from '../lib/api'
import { ProtectedRoute } from '../components/ProtectedRoute'

const AdminContent = () => {
  const [activeTab, setActiveTab] = useState<'articles' | 'comments' | 'newsletter'>('articles')
  const queryClient = useQueryClient()

  const { data: articles } = useQuery({
    queryKey: ['articles', 'all'],
    queryFn: () => articlesApi.list({ page: 1, limit: 100 }),
  })

  const { data: newsletterSubs } = useQuery({
    queryKey: ['newsletter'],
    queryFn: () => newsletterApi.list(),
    enabled: activeTab === 'newsletter',
  })

  const deleteArticleMutation = useMutation({
    mutationFn: articlesApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['articles'] })
    },
  })

  const moderateCommentMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'APPROVED' | 'REJECTED' }) =>
      commentsApi.moderate(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments'] })
    },
  })

  return (
    <div>
      <h1 style={{ marginBottom: '2rem' }}>Panneau d'administration</h1>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '2px solid #ddd' }}>
        <button
          onClick={() => setActiveTab('articles')}
          style={{
            padding: '0.75rem 1.5rem',
            background: activeTab === 'articles' ? '#007bff' : 'transparent',
            color: activeTab === 'articles' ? 'white' : '#333',
            border: 'none',
            borderBottom: activeTab === 'articles' ? '2px solid #007bff' : 'none',
            cursor: 'pointer',
            fontWeight: activeTab === 'articles' ? 'bold' : 'normal',
          }}
        >
          Articles
        </button>
        <button
          onClick={() => setActiveTab('comments')}
          style={{
            padding: '0.75rem 1.5rem',
            background: activeTab === 'comments' ? '#007bff' : 'transparent',
            color: activeTab === 'comments' ? 'white' : '#333',
            border: 'none',
            borderBottom: activeTab === 'comments' ? '2px solid #007bff' : 'none',
            cursor: 'pointer',
            fontWeight: activeTab === 'comments' ? 'bold' : 'normal',
          }}
        >
          Commentaires
        </button>
        <button
          onClick={() => setActiveTab('newsletter')}
          style={{
            padding: '0.75rem 1.5rem',
            background: activeTab === 'newsletter' ? '#007bff' : 'transparent',
            color: activeTab === 'newsletter' ? 'white' : '#333',
            border: 'none',
            borderBottom: activeTab === 'newsletter' ? '2px solid #007bff' : 'none',
            cursor: 'pointer',
            fontWeight: activeTab === 'newsletter' ? 'bold' : 'normal',
          }}
        >
          Newsletter
        </button>
      </div>

      {activeTab === 'articles' && (
        <div>
          <h2>Gestion des articles</h2>
          <div style={{ display: 'grid', gap: '1rem', marginTop: '1rem' }}>
            {articles?.items.map((article) => (
              <div
                key={article.id}
                style={{
                  background: '#fff',
                  padding: '1.5rem',
                  borderRadius: '8px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <h3>{article.title}</h3>
                  <p style={{ color: '#666', fontSize: '0.9rem' }}>
                    Statut: {article.status} | {article.publishedAt ? new Date(article.publishedAt).toLocaleDateString('fr-FR') : 'Non publié'}
                  </p>
                </div>
                <button
                  onClick={() => deleteArticleMutation.mutate(article.id)}
                  disabled={deleteArticleMutation.isPending}
                  style={{
                    padding: '0.5rem 1rem',
                    background: '#dc3545',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                  }}
                >
                  Archiver
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'comments' && (
        <div>
          <h2>Modération des commentaires</h2>
          <p style={{ color: '#666', marginTop: '1rem' }}>
            Pour voir les commentaires en attente, consultez les articles individuels.
          </p>
        </div>
      )}

      {activeTab === 'newsletter' && (
        <div>
          <h2>Abonnés à la newsletter</h2>
          <div style={{ marginTop: '1rem' }}>
            <p style={{ marginBottom: '1rem', fontWeight: 'bold' }}>
              Total: {newsletterSubs?.length || 0} abonnés
            </p>
            <div style={{ display: 'grid', gap: '0.5rem' }}>
              {newsletterSubs?.map((sub) => (
                <div
                  key={sub.id}
                  style={{
                    padding: '1rem',
                    background: '#fff',
                    borderRadius: '4px',
                    display: 'flex',
                    justifyContent: 'space-between',
                  }}
                >
                  <span>{sub.email}</span>
                  <span style={{ color: '#666', fontSize: '0.9rem' }}>
                    {new Date(sub.consentGivenAt).toLocaleDateString('fr-FR')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export const Admin = () => {
  return (
    <ProtectedRoute requiredRole="ADMIN">
      <AdminContent />
    </ProtectedRoute>
  )
}

