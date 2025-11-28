import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { Playlist } from '../types'
import { useAuthStore } from '../stores/authStore'
import { usePlaylistStore } from '../stores/playlistStore'
import { NestedPlaylist } from '../stores/playlistStore'
import NestedPlaylistTreeSimple from '../components/NestedPlaylistTreeSimple'
import { ArrowLeftIcon, PlusIcon, EditIcon, TrashIcon, FolderIcon, PaletteIcon } from 'lucide-react'

const PRESET_COLORS = [
  '#74b9ff', '#6c5ce7', '#00b894', '#fdcb6e', '#e17055', '#d63031',
  '#a29bfe', '#fd79a8', '#00cec9', '#ffeaa7', '#fab1a0', '#e84393'
]

const PRESET_ICONS = [
  'playlist', 'folder', 'heart', 'star', 'bookmark', 'tag',
  'music', 'video', 'camera', 'book', 'gamepad', 'coffee'
]

export default function Playlists() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const { playlists, nestedPlaylists, loadPlaylists, isLoading, addPlaylist, updatePlaylist, deletePlaylist } = usePlaylistStore()
  const [showForm, setShowForm] = useState(false)
  const [editingPlaylist, setEditingPlaylist] = useState<Playlist | NestedPlaylist | null>(null)
  const [parentPlaylistId, setParentPlaylistId] = useState<string | null>(null)
  const [formLoading, setFormLoading] = useState(false)
  
  const [formData, setFormData] = useState({
    name: '',
    color: '#74b9ff',
    icon: 'playlist',
    cover_url: ''
  })

  useEffect(() => {
    loadPlaylists()
  }, [])

  const handleAddChild = (parentId: string) => {
    setParentPlaylistId(parentId)
    setEditingPlaylist(null)
    setFormData({ name: '', color: '#74b9ff', icon: 'folder', cover_url: '' })
    setShowForm(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.name.trim()) {
      alert('Por favor, insira um nome para a playlist')
      return
    }

    setFormLoading(true)
    
    try {
      if (editingPlaylist) {
        // Update existing playlist
        const { error } = await supabase
          .from('playlists')
          .update({
            name: formData.name,
            color: formData.color,
            icon: formData.icon,
            cover_url: formData.cover_url || null
          })
          .eq('id', editingPlaylist.id)

        if (error) throw error
        
        updatePlaylist(editingPlaylist.id, formData)
      } else {
        // Create new playlist
        if (!user) {
          throw new Error('Usuário não autenticado')
        }
        const siblingsCount = playlists.filter(p => p.parent_id === parentPlaylistId).length
        const { data, error } = await supabase
          .from('playlists')
          .insert([{
            user_id: user.id,
            name: formData.name,
            color: formData.color,
            icon: formData.icon,
            parent_id: parentPlaylistId,
            order_index: parentPlaylistId ? siblingsCount : nestedPlaylists.length,
            cover_url: formData.cover_url || null
          }])
          .select()
          .single()

        if (error) throw error
        
        // Create local playlist object
          const newPlaylist: Playlist = {
            id: data.id,
            user_id: data.user_id,
            parent_id: parentPlaylistId,
            name: formData.name,
            color: formData.color,
            icon: formData.icon,
            order_index: parentPlaylistId ? siblingsCount : nestedPlaylists.length,
            cover_url: data.cover_url || formData.cover_url || null,
            created_at: data.created_at,
            updated_at: data.updated_at
          }
        
        addPlaylist(newPlaylist)
      }

      resetForm()
    } catch (error: any) {
      console.error('Error saving playlist:', error)
      alert('Erro ao salvar playlist: ' + error.message)
    } finally {
      setFormLoading(false)
    }
  }

  const handleEdit = (playlist: Playlist) => {
    setEditingPlaylist(playlist)
    setFormData({
      name: playlist.name,
      color: playlist.color,
      icon: playlist.icon,
      cover_url: playlist.cover_url || ''
    })
    setShowForm(true)
  }

  const handleDelete = async (playlistId: string) => {
    if (!confirm('Tem certeza que deseja excluir esta playlist?')) return

    try {
      const { error } = await supabase
        .from('playlists')
        .delete()
        .eq('id', playlistId)

      if (error) throw error
      
      deletePlaylist(playlistId)
    } catch (error: any) {
      console.error('Error deleting playlist:', error)
      alert('Erro ao excluir playlist: ' + error.message)
    }
  }

  const resetForm = () => {
    setEditingPlaylist(null)
    setParentPlaylistId(null)
    setFormData({ name: '', color: '#74b9ff', icon: 'playlist', cover_url: '' })
    setShowForm(false)
  }

  const getIconComponent = (iconName: string) => {
    const iconMap: Record<string, string> = {
      playlist: '🎵', folder: '📁', heart: '❤️', star: '⭐', bookmark: '🔖', tag: '🏷️',
      music: '🎵', video: '🎬', camera: '📷', book: '📚', gamepad: '🎮', coffee: '☕'
    }
    return iconMap[iconName] || '🎵'
  }

  return (
    <div className="max-w-4xl mx-auto text-white">
      <div className="mb-6">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-white hover:text-red-500"
        >
          <ArrowLeftIcon className="h-5 w-5 mr-2" />
          Voltar
        </button>
      </div>

      <div className="bg-black rounded-lg border border-black">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-white">Gerenciar Playlists</h1>
            <p className="mt-1 text-sm text-gray-300">
              Organize seus vídeos em playlists personalizadas
            </p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 neon-red"
          >
            <PlusIcon className="h-4 w-4 mr-2" />
            Nova Playlist
          </button>
        </div>

        {showForm && (
          <div className="px-6 py-4 border-b border-black bg-neutral-900">
            <form onSubmit={handleSubmit} className="space-y-4">
              {parentPlaylistId && (
                <div className="bg-indigo-50 border border-indigo-200 rounded-md p-3">
                  <p className="text-sm text-red-500">
                    Criando sub-playlist dentro da pasta pai
                  </p>
                </div>
              )}
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-white mb-2">
                  Nome da Playlist *
                </label>
                <input
                  type="text"
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 input-dark"
                  placeholder="Ex: Favoritos, Tutoriais, Músicas..."
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  Cor
                </label>
                <div className="grid grid-cols-6 gap-2">
                  {PRESET_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, color }))}
                      className={`w-10 h-10 rounded-full border-2 ${
                        formData.color === color ? 'border-gray-800' : 'border-gray-300'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  Ícone
                </label>
                <div className="grid grid-cols-6 gap-2">
                  {PRESET_ICONS.map((icon) => (
                    <button
                      key={icon}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, icon }))}
                      className={`w-10 h-10 rounded-lg border-2 flex items-center justify-center text-lg ${
                        formData.icon === icon ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {getIconComponent(icon)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  Capa da Playlist (opcional)
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                  {coverChoices.map((url) => (
                    <button
                      key={url}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, cover_url: url }))}
                      className={`relative rounded-lg overflow-hidden border ${formData.cover_url === url ? 'border-red-600 neon-red' : 'border-neutral-700'}`}
                    >
                      <img src={url} alt="Capa" className="w-full h-20 object-cover" />
                    </button>
                  ))}
                </div>
                {formData.cover_url && (
                  <p className="mt-2 text-xs text-red-500">Capa selecionada.</p>
                )}
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 border border-black rounded-md text-white hover:bg-neutral-900"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 neon-red"
                >
                  {formLoading ? 'Salvando...' : editingPlaylist ? 'Atualizar' : 'Criar'}
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="px-6 py-4">
          {isLoading && nestedPlaylists.length === 0 ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600 mx-auto"></div>
              <p className="mt-2 text-gray-300">Carregando playlists...</p>
            </div>
          ) : (
            <NestedPlaylistTreeSimple
              playlists={nestedPlaylists}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onAddChild={handleAddChild}
            />
          )}
        </div>
      </div>
    </div>
  )
}
  const coverChoices = (() => {
    const modules = import.meta.glob('/capas/*', { eager: true, import: 'default', query: '?url' }) as Record<string, string>
    return Object.values(modules)
  })()
