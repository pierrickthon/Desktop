import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { newsletterApi } from '../lib/api'

const CONSENT_VERSION = '1.0'

export const NewsletterForm = () => {
  const [email, setEmail] = useState('')
  const [consent, setConsent] = useState(false)
  const [message, setMessage] = useState('')

  const subscribeMutation = useMutation({
    mutationFn: (email: string) =>
      newsletterApi.subscribe({
        email,
        consent: true,
        consentVersion: CONSENT_VERSION,
        source: 'website',
      }),
    onSuccess: () => {
      setMessage('Inscription réussie ! Merci de votre intérêt.')
      setEmail('')
      setConsent(false)
    },
    onError: () => {
      setMessage('Erreur lors de l\'inscription. Veuillez réessayer.')
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setMessage('')
    if (!consent) {
      setMessage('Vous devez accepter les conditions pour vous abonner.')
      return
    }
    subscribeMutation.mutate(email)
  }

  return (
    <div style={{
      background: '#fff',
      padding: '2rem',
      borderRadius: '8px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      marginTop: '2rem',
    }}>
      <h3 style={{ marginBottom: '1rem' }}>Newsletter</h3>
      <p style={{ marginBottom: '1rem', color: '#666', fontSize: '0.9rem' }}>
        Recevez les dernières actualités sur la tech, l'IA et les nouvelles technologies.
      </p>
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Votre email"
          required
          style={{
            width: '100%',
            padding: '0.75rem',
            border: '1px solid #ddd',
            borderRadius: '4px',
            fontSize: '1rem',
            marginBottom: '1rem',
          }}
        />
        <label style={{ display: 'flex', alignItems: 'start', marginBottom: '1rem', fontSize: '0.9rem' }}>
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            required
            style={{ marginRight: '0.5rem', marginTop: '0.2rem' }}
          />
          <span>
            J'accepte de recevoir la newsletter et je comprends que je peux me désabonner à tout moment.
            Conformément au RGPD, vos données seront utilisées uniquement pour l'envoi de la newsletter.
          </span>
        </label>
        {message && (
          <div style={{
            padding: '0.75rem',
            background: message.includes('Erreur') ? '#f8d7da' : '#d4edda',
            color: message.includes('Erreur') ? '#721c24' : '#155724',
            borderRadius: '4px',
            marginBottom: '1rem',
            fontSize: '0.9rem',
          }}>
            {message}
          </div>
        )}
        <button
          type="submit"
          disabled={subscribeMutation.isPending}
          style={{
            width: '100%',
            padding: '0.75rem',
            background: subscribeMutation.isPending ? '#ccc' : '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            fontSize: '1rem',
            cursor: subscribeMutation.isPending ? 'not-allowed' : 'pointer',
          }}
        >
          {subscribeMutation.isPending ? 'Inscription...' : 'S\'abonner'}
        </button>
      </form>
    </div>
  )
}

