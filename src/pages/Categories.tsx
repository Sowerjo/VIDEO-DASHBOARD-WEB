import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuthStore } from '../stores/authStore'
import { Category } from '../types'
import { ArrowLeftIcon, PlusIcon, EditIcon, TrashIcon, PaletteIcon, TagIcon } from 'lucide-react'

const PRESET_COLORS = [
  '#6c5ce7', '#74b9ff', '#00b894', '#fdcb6e', '#e17055', '#d63031',
  '#a29bfe', '#fd79a8', '#00cec9', '#ffeaa7', '#fab1a0', '#e84393'
]

const PRESET_ICONS = [
  'folder', 'play', 'heart', 'star', 'bookmark', 'tag',
  'music', 'video', 'camera', 'book', 'gamepad', 'coffee'
]

export default function Categories() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  
  const [formData, setFormData] = useState({
    name: '',
    color: '#6c5ce7',
    icon: 'folder'
  })

  useEffect(() => {
    loadCategories()
  }, [])

  const loadCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('order_index')

      if (error) throw error
      if (data) setCategories(data)
    } catch (error) {
      console.error('Error loading categories:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.name.trim()) {
      alert('Por favor, insira um nome para a categoria')
      return
    }

    setLoading(true)
    
    try {
      if (editingCategory) {
        // Update existing category
        const { error } = await supabase
          .from('categories')
          .update({
            name: formData.name,
            color: formData.color,
            icon: formData.icon
          })
          .eq('id', editingCategory.id)

        if (error) throw error
      } else {
        // Create new category
        if (!user) {
          throw new Error('Usuário não autenticado')
        }
        const { error } = await supabase
          .from('categories')
          .insert([{
            user_id: user.id,
            name: formData.name,
            color: formData.color,
            icon: formData.icon,
            order_index: categories.length
          }])

        if (error) throw error
      }

      resetForm()
      loadCategories()
    } catch (error: any) {
      console.error('Error saving category:', error)
      alert('Erro ao salvar categoria: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (category: Category) => {
    setEditingCategory(category)
    setFormData({
      name: category.name,
      color: category.color,
      icon: category.icon
    })
    setShowForm(true)
  }

  const handleDelete = async (categoryId: string) => {
    if (!confirm('Tem certeza que deseja excluir esta categoria?')) return

    setLoading(true)
    try {
      const { error } = await supabase
        .from('categories')
        .delete()
        .eq('id', categoryId)

      if (error) throw error
      
      loadCategories()
    } catch (error: any) {
      console.error('Error deleting category:', error)
      alert('Erro ao excluir categoria: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setEditingCategory(null)
    setFormData({ name: '', color: '#6c5ce7', icon: 'folder' })
    setShowForm(false)
  }

  const getIconComponent = (iconName: string) => {
    // Simple icon mapping - in a real app, you'd use a proper icon library
    const iconMap: Record<string, string> = {
      folder: '📁', play: '▶️', heart: '❤️', star: '⭐', bookmark: '🔖', tag: '🏷️',
      music: '🎵', video: '🎬', camera: '📷', book: '📚', gamepad: '🎮', coffee: '☕'
    }
    return iconMap[iconName] || '📁'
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
            <h1 className="text-xl font-semibold text-white">Gerenciar Categorias</h1>
            <p className="mt-1 text-sm text-gray-300">
              Organize seus vídeos com categorias personalizadas
            </p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 neon-red"
          >
            <PlusIcon className="h-4 w-4 mr-2" />
            Nova Categoria
          </button>
        </div>

        {showForm && (
          <div className="px-6 py-4 border-b border-black bg-neutral-900">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-white mb-2">
                  Nome da Categoria *
                </label>
                <input
                  type="text"
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 input-dark"
                  placeholder="Ex: Tutoriais, Músicas, Documentários..."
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
                  disabled={loading}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 neon-red"
                >
                  {loading ? 'Salvando...' : editingCategory ? 'Atualizar' : 'Criar'}
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="px-6 py-4">
          {loading && categories.length === 0 ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
              <p className="mt-2 text-gray-300">Carregando categorias...</p>
            </div>
          ) : categories.length === 0 ? (
            <div className="text-center py-8">
              <TagIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-white">Nenhuma categoria</h3>
              <p className="mt-1 text-sm text-gray-300">
                Crie sua primeira categoria para organizar seus vídeos.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.map((category) => (
                <div
                  key={category.id}
                  className="border border-black rounded-lg p-4 hover:shadow-md transition-shadow bg-black"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center">
                      <div 
                        className="w-6 h-6 rounded-full mr-3 flex items-center justify-center text-white"
                        style={{ backgroundColor: category.color }}
                      >
                        {getIconComponent(category.icon)}
                      </div>
                      <h3 className="font-medium text-white">{category.name}</h3>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleEdit(category)}
                        className="p-1 text-red-500 hover:text-red-400"
                        title="Editar"
                      >
                        <EditIcon className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(category.id)}
                        className="p-1 text-red-500 hover:text-red-700"
                        title="Excluir"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center text-sm text-white">
                    <PaletteIcon className="h-4 w-4 mr-1" />
                    <span>Cor: </span>
                    <div 
                      className="w-4 h-4 rounded-full ml-2"
                      style={{ backgroundColor: category.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
