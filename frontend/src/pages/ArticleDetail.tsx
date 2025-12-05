import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useParams, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { articlesApi, commentsApi } from '../lib/api'
import { useAuth } from '../contexts/AuthContext'

export const ArticleDetail = () => {
  const { slug } = useParams<{ slug: string }>()
  const { user, isUser } = useAuth()
  const navigate = useNavigate()
  const [commentContent, setCommentContent] = useState('')

  const { data: article, isLoading } = useQuery({
    queryKey: ['article', slug],
    queryFn: () => articlesApi.getBySlug(slug!),
    enabled: !!slug,
  })

  const { data: comments, refetch: refetchComments } = useQuery({
    queryKey: ['comments', article?.id],
    queryFn: () => commentsApi.getByArticle(article!.id),
    enabled: !!article,
  })

  const queryClient = useQueryClient()

  const createCommentMutation = useMutation({
    mutationFn: (content: string) => commentsApi.create(article!.id, content),
    onSuccess: () => {
      setCommentContent('')
      refetchComments()
    },
  })

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault()
    if (commentContent.trim() && article) {
      createCommentMutation.mutate(commentContent.trim())
    }
  }

  if (isLoading) {
    return <div style={{ textAlign: 'center', padding: '2rem' }}>Chargement...</div>
  }

  if (!article) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem' }}>
        <p>Article non trouvé</p>
        <button onClick={() => navigate('/')} style={{
          marginTop: '1rem',
          padding: '0.5rem 1rem',
          background: '#007bff',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
        }}>
          Retour à l'accueil
        </button>
      </div>
    )
  }

  return (
    <div>
      <article style={{
        background: '#fff',
        padding: '2rem',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        marginBottom: '2rem',
      }}>
        <h1 style={{ marginBottom: '1rem', fontSize: '2.5rem' }}>{article.title}</h1>
        <div style={{ marginBottom: '1.5rem', color: '#666', fontSize: '0.9rem' }}>
          {article.publishedAt && (
            <span>Publié le {new Date(article.publishedAt).toLocaleDateString('fr-FR')}</span>
          )}
          {article.tags.length > 0 && (
            <div style={{ marginTop: '0.5rem' }}>
              {article.tags.map((tag) => (
                <span key={tag} style={{
                  display: 'inline-block',
                  marginRight: '0.5rem',
                  padding: '0.25rem 0.5rem',
                  background: '#f0f0f0',
                  borderRadius: '4px',
                  fontSize: '0.85rem',
                }}>
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
        <div
          style={{ lineHeight: '1.8', color: '#333' }}
          dangerouslySetInnerHTML={{ __html: article.content }}
        />
      </article>

      <section style={{
        background: '#fff',
        padding: '2rem',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      }}>
        <h2 style={{ marginBottom: '1.5rem' }}>Commentaires ({comments?.length || 0})</h2>

        {isUser ? (
          <form onSubmit={handleSubmitComment} style={{ marginBottom: '2rem' }}>
            <textarea
              value={commentContent}
              onChange={(e) => setCommentContent(e.target.value)}
              placeholder="Écrivez votre commentaire..."
              rows={4}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '1rem',
                marginBottom: '1rem',
                fontFamily: 'inherit',
              }}
              required
            />
            <button
              type="submit"
              disabled={createCommentMutation.isPending}
              style={{
                padding: '0.75rem 1.5rem',
                background: '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '1rem',
              }}
            >
              {createCommentMutation.isPending ? 'Envoi...' : 'Publier le commentaire'}
            </button>
          </form>
        ) : (
          <p style={{ marginBottom: '1rem', color: '#666' }}>
            <a href="/login" style={{ color: '#007bff' }}>Connectez-vous</a> pour commenter.
          </p>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {comments && comments.length > 0 ? (
            comments.map((comment) => (
              <div
                key={comment.id}
                style={{
                  padding: '1rem',
                  background: '#f9f9f9',
                  borderRadius: '4px',
                  borderLeft: '3px solid #007bff',
                }}
              >
                <div style={{ marginBottom: '0.5rem', fontWeight: 'bold' }}>
                  {comment.author.displayName}
                </div>
                <div style={{ color: '#333', whiteSpace: 'pre-wrap' }}>
                  {comment.content}
                </div>
                <div style={{ marginTop: '0.5rem', fontSize: '0.85rem', color: '#999' }}>
                  {new Date(comment.createdAt).toLocaleDateString('fr-FR', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </div>
              </div>
            ))
          ) : (
            <p style={{ color: '#666', fontStyle: 'italic' }}>Aucun commentaire pour le moment.</p>
          )}
        </div>
      </section>
    </div>
  )
}

