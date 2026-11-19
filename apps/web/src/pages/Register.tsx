import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'

export default function Register() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [error, setError] = useState('')
  const { signUp } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const { error } = await signUp(email, password, username, 'red_team')
    if (error) setError(error.message)
    else navigate('/onboarding')
  }

  return (
    <form onSubmit={handleSubmit} className="auth-form">
      <h2>Crear Cuenta</h2>
      {error && <div className="error">{error}</div>}
      <div>
        <label>Usuario: <input type="text" value={username} onChange={e => setUsername(e.target.value)} required minLength={3} maxLength={20} /></label>
      </div>
      <div>
        <label>Email: <input type="email" value={email} onChange={e => setEmail(e.target.value)} required /></label>
      </div>
      <div>
        <label>Contraseña: <input type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={8} /></label>
      </div>
      <button type="submit">Registrar</button>
      <p>¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></p>
    </form>
  )
}