import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'

export default function Onboarding() {
  const [role, setRole] = useState<'red_team' | 'blue_team'>('red_team')
  const [saving, setSaving] = useState(false)
  const { user } = useAuth()
  const navigate = useNavigate()

  const handleComplete = async () => {
    if (!user) return
    setSaving(true)
    const { error } = await supabase
      .from('profiles')
      .upsert({ id: user.id, username: user.user_metadata.username, role })
    if (!error) navigate('/game')
    setSaving(false)
  }

  return (
    <div className="onboarding">
      <h2>Elige tu bando</h2>
      <div className="role-cards">
        <button
          className={role === 'red_team' ? 'selected' : ''}
          onClick={() => setRole('red_team')}
        >
          <h3>🔴 Red Team</h3>
          <p>Atacante: Recon, Exploit, Persistencia, Exfiltración</p>
        </button>
        <button
          className={role === 'blue_team' ? 'selected' : ''}
          onClick={() => setRole('blue_team')}
        >
          <h3>🔵 Blue Team</h3>
          <p>Defensor: Monitor, Detección, Respuesta, Forense</p>
        </button>
      </div>
      <button onClick={handleComplete} disabled={saving}>
        {saving ? 'Guardando...' : 'Comenzar'}
      </button>
    </div>
  )
}