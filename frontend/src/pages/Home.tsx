import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { articlesApi } from '../lib/api'
import { NewsletterForm } from '../components/NewsletterForm'

export const Home = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['articles'],
    queryFn: () => articlesApi.list({ page: 1, limit: 10 }),
  })

  if (isLoading) {
    return <div style={{ textAlign: 'center', padding: '2rem' }}>Chargement des articles...</div>
  }

  return (
    <div>
      <h1 style={{ marginBottom: '2rem', fontSize: '2.5rem' }}>
        Blog Tech - IA & Nouvelles Technologies
      </h1>
      <div style={{ display: 'grid', gap: '2rem' }}>
        {data?.items.map((article) => (
          <article
            key={article.id}
            style={{
              background: '#fff',
              padding: '2rem',
              borderRadius: '8px',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            }}
          >
            <Link to={`/articles/${article.slug}`}>
              <h2 style={{ marginBottom: '1rem', color: '#333' }}>{article.title}</h2>
            </Link>
            {article.excerpt && (
              <p style={{ marginBottom: '1rem', color: '#666' }}>{article.excerpt}</p>
            )}
            <div style={{ display: 'flex', gap: '1rem', fontSize: '0.9rem', color: '#999' }}>
              <span>
                {article.publishedAt
                  ? new Date(article.publishedAt).toLocaleDateString('fr-FR')
                  : 'Non publié'}
              </span>
              {article.tags.length > 0 && (
                <span>
                  Tags: {article.tags.map((tag) => (
                    <span key={tag} style={{ marginLeft: '0.5rem' }}>#{tag}</span>
                  ))}
                </span>
              )}
            </div>
          </article>
        ))}
      </div>
      {data && data.items.length === 0 && (
        <p style={{ textAlign: 'center', padding: '2rem', color: '#666' }}>
          Aucun article publié pour le moment.
        </p>
      )}
      <NewsletterForm />
    </div>
  )
}

