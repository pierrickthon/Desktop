import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export const Layout = ({ children }: { children: React.ReactNode }) => {
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header style={{
        background: '#fff',
        borderBottom: '1px solid #ddd',
        padding: '1rem 2rem',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      }}>
        <nav style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          maxWidth: '1200px',
          margin: '0 auto',
        }}>
          <Link to="/" style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#333' }}>
            Blog Tech
          </Link>
          <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
            <Link to="/">Articles</Link>
            {user ? (
              <>
                {isAdmin && <Link to="/admin">Admin</Link>}
                <span style={{ color: '#666' }}>{user.displayName}</span>
                <button onClick={handleLogout} style={{
                  padding: '0.5rem 1rem',
                  background: '#dc3545',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                }}>
                  Déconnexion
                </button>
              </>
            ) : (
              <>
                <Link to="/login">Connexion</Link>
                <Link to="/register">Inscription</Link>
              </>
            )}
          </div>
        </nav>
      </header>
      <main style={{ flex: 1, maxWidth: '1200px', width: '100%', margin: '2rem auto', padding: '0 2rem' }}>
        {children}
      </main>
      <footer style={{
        background: '#333',
        color: '#fff',
        padding: '2rem',
        textAlign: 'center',
        marginTop: 'auto',
      }}>
        <p>© 2024 Blog Tech Sécurisé - Conforme RGPD</p>
      </footer>
    </div>
  )
}

