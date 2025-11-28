import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuthStore } from '../stores/authStore'
import { UserIcon, MailIcon, CalendarIcon, EditIcon, SaveIcon, XIcon } from 'lucide-react'

export default function Profile() {
  const navigate = useNavigate()
  const { user, setUser } = useAuthStore()
  const [loading, setLoading] = useState(false)
  const [editing, setEditing] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: ''
  })

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email
      })
    }
  }, [user])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Update user metadata
      const { data, error } = await supabase.auth.updateUser({
        data: { name: formData.name }
      })

      if (error) throw error

      if (data.user) {
        const updatedUser = {
          id: data.user.id,
          email: data.user.email!,
          name: data.user.user_metadata?.name || formData.name,
          created_at: data.user.created_at,
          updated_at: data.user.updated_at || data.user.created_at
        }
        setUser(updatedUser)
        setEditing(false)
      }
    } catch (error: any) {
      console.error('Error updating profile:', error)
      alert('Erro ao atualizar perfil: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    setEditing(false)
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email
      })
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    })
  }

  if (!user) {
    return null
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-white hover:text-red-500"
        >
          <XIcon className="h-5 w-5 mr-2" />
          Voltar
        </button>
      </div>

      <div className="bg-black rounded-lg border border-black text-white">
        <div className="px-6 py-4 border-b border-black flex items-center justify-between">
          <h1 className="text-xl font-semibold text-white">Perfil</h1>
          {!editing && (
            <button
              onClick={() => setEditing(true)}
              className="flex items-center px-3 py-1.5 text-sm bg-red-600 text-white rounded-md hover:bg-red-700"
            >
              <EditIcon className="h-4 w-4 mr-1" />
              Editar
            </button>
          )}
        </div>

        <div className="px-6 py-6">
          {editing ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-white mb-2">
                  Nome
                </label>
                <input
                  type="text"
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 input-dark"
                  placeholder="Seu nome"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-white mb-2">
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  value={formData.email}
                  disabled
                  className="w-full px-3 py-2 input-dark"
                />
                <p className="mt-1 text-sm text-white">
                  O email não pode ser alterado. Entre em contato com o suporte se precisar de ajuda.
                </p>
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-4 py-2 border border-black rounded-md text-white hover:bg-neutral-900"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
                >
                  {loading ? (
                    'Salvando...'
                  ) : (
                    <>
                      <SaveIcon className="h-4 w-4 mr-2" />
                      Salvar
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-neutral-900 rounded-full flex items-center justify-center">
                  <UserIcon className="h-8 w-8 text-red-600" />
                </div>
                <div>
                  <h2 className="text-lg font-medium text-white">
                    {user.name || 'Usuário'}
                  </h2>
                  <p className="text-sm text-white">ID: {user.id.slice(0, 8)}...</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <div className="flex items-center text-sm text-white mb-1">
                    <MailIcon className="h-4 w-4 mr-2" />
                    Email
                  </div>
                  <p className="text-white">{user.email}</p>
                </div>

                <div>
                  <div className="flex items-center text-sm text-white mb-1">
                    <CalendarIcon className="h-4 w-4 mr-2" />
                    Membro desde
                  </div>
                  <p className="text-white">{formatDate(user.created_at)}</p>
                </div>
              </div>

              <div className="pt-4 border-t border-black">
                <h3 className="text-sm font-medium text-white mb-3">Estatísticas</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-neutral-900 rounded-lg p-4">
                    <div className="text-2xl font-bold text-white">0</div>
                    <div className="text-sm text-white">Vídeos</div>
                  </div>
                  <div className="bg-neutral-900 rounded-lg p-4">
                    <div className="text-2xl font-bold text-white">0</div>
                    <div className="text-sm text-white">Categorias</div>
                  </div>
                  <div className="bg-neutral-900 rounded-lg p-4">
                    <div className="text-2xl font-bold text-white">0</div>
                    <div className="text-sm text-white">Playlists</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
