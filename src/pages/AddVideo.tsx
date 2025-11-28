import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuthStore } from '../stores/authStore'
import { getYouTubeId } from '../lib/youtube'
import { Category, Playlist } from '../types'
import { ArrowLeftIcon, PlusIcon, LoaderIcon } from 'lucide-react'

export default function AddVideo() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { user } = useAuthStore()
  const videoIdParam = searchParams.get('video')
  const isEdit = !!videoIdParam
  const [loading, setLoading] = useState(false)
  const [urlLoading, setUrlLoading] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])
  const [playlists, setPlaylists] = useState<Playlist[]>([])
  const [playlistMap, setPlaylistMap] = useState<Map<string, Playlist>>(new Map())
  
  const [formData, setFormData] = useState({
    youtube_url: '',
    title: '',
    description: '',
    category_id: '',
    playlist_id: '',
    thumbnail_url: '',
    duration: null as number | null
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    loadCategoriesAndPlaylists()
    const preselect = searchParams.get('playlist')
    if (preselect) {
      setFormData(prev => ({ ...prev, playlist_id: preselect }))
    }
    if (videoIdParam) {
      loadVideoForEdit(videoIdParam)
    }
  }, [])

  const [playlistOptions, setPlaylistOptions] = useState<{ id: string, label: string }[]>([])

  const loadCategoriesAndPlaylists = async () => {
    try {
      const [{ data: categoriesData }, { data: playlistsData }] = await Promise.all([
        supabase.from('categories').select('*').order('order_index'),
        supabase.from('playlists').select('*').order('order_index')
      ])

      if (categoriesData) setCategories(categoriesData)
      if (playlistsData) {
        setPlaylists(playlistsData)
        // Build map for path lookup
        const map = new Map<string, Playlist>()
        playlistsData.forEach(p => map.set(p.id, p))
        setPlaylistMap(map)
        const byParent = new Map<string, Playlist[]>()
        playlistsData.forEach(p => {
          const key = p.parent_id || '__root__'
          const arr = byParent.get(key) || []
          arr.push(p)
          byParent.set(key, arr)
        })
        const sortByOrder = (arr: Playlist[]) => arr.slice().sort((a,b)=> (a.order_index||0) - (b.order_index||0))
        const result: { id: string, label: string }[] = []
        const getPath = (id: string) => {
          const chain: string[] = []
          let current: string | null = id
          let guard = 0
          while (current && guard < 20) {
            const p = map.get(current)
            if (!p) break
            chain.push(p.name)
            current = p.parent_id
            guard++
          }
          return chain.reverse().join(' > ')
        }

        const traverse = (parentId: string | null, level: number) => {
          const key = parentId || '__root__'
          const children = sortByOrder(byParent.get(key) || [])
          children.forEach((child, idx) => {
            // Use full path label for clarity
            const pathLabel = getPath(child.id)
            result.push({ id: child.id, label: pathLabel })
            traverse(child.id, level + 1)
          })
        }
        traverse(null, 0)
        setPlaylistOptions(result)
      }
    } catch (error) {
      console.error('Error loading categories and playlists:', error)
    }
  }

  const loadVideoForEdit = async (id: string) => {
    try {
      const { data, error } = await supabase
        .from('videos')
        .select('*')
        .eq('id', id)
        .single()
      if (error) throw error
      if (data) {
        setFormData({
          youtube_url: data.youtube_url || '',
          title: data.title || '',
          description: data.description || '',
          category_id: data.category_id || '',
          playlist_id: data.playlist_id || '',
          thumbnail_url: data.thumbnail_url || '',
          duration: data.duration || null
        })
      }
    } catch (err) {
      console.error('Error loading video for edit:', err)
    }
  }


  const fetchYouTubeMetadata = async (url: string) => {
    const videoId = getYouTubeId(url)
    if (!videoId) {
      setErrors({ youtube_url: 'URL do YouTube inválida' })
      return
    }

    setUrlLoading(true)
    setErrors({})

    try {
      // Fetch video metadata from YouTube API
      const response = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`)
      
      if (!response.ok) {
        throw new Error('Failed to fetch video metadata')
      }

      const data = await response.json()
      
      setFormData(prev => ({
        ...prev,
        title: data.title || '',
        description: data.author_name ? `Por ${data.author_name}` : '',
        thumbnail_url: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
        duration: null // YouTube oEmbed doesn't provide duration
      }))
    } catch (error) {
      console.error('Error fetching YouTube metadata:', error)
      // Fallback to basic thumbnail
      setFormData(prev => ({
        ...prev,
        thumbnail_url: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`
      }))
    } finally {
      setUrlLoading(false)
    }
  }

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const url = e.target.value
    setFormData(prev => ({ ...prev, youtube_url: url }))
    
    // Clear errors
    setErrors(prev => ({ ...prev, youtube_url: '' }))
    
    // Auto-fetch metadata when URL looks valid
    if (url.includes('youtube.com') || url.includes('youtu.be')) {
      const debounceTimer = setTimeout(() => {
        fetchYouTubeMetadata(url)
      }, 1000)
      return () => clearTimeout(debounceTimer)
    }
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    
    if (!formData.youtube_url) {
      newErrors.youtube_url = 'URL do YouTube é obrigatória'
    } else if (!getYouTubeId(formData.youtube_url)) {
      newErrors.youtube_url = 'URL do YouTube inválida'
    }
    
    if (!formData.title) {
      newErrors.title = 'Título é obrigatório'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) return
    
    setLoading(true)
    
    try {
      if (!user) {
        throw new Error('Usuário não autenticado')
      }
      if (isEdit) {
        const { error } = await supabase
          .from('videos')
          .update({
            youtube_url: formData.youtube_url,
            title: formData.title,
            description: formData.description,
            category_id: formData.category_id || null,
            playlist_id: formData.playlist_id || null,
            thumbnail_url: formData.thumbnail_url,
            duration: formData.duration
          })
          .eq('id', videoIdParam!)
        if (error) throw error
      } else {
        const { error } = await supabase
          .from('videos')
          .insert([{
            user_id: user.id,
            youtube_url: formData.youtube_url,
            title: formData.title,
            description: formData.description,
            category_id: formData.category_id || null,
            playlist_id: formData.playlist_id || null,
            thumbnail_url: formData.thumbnail_url,
            duration: formData.duration
          }])
        if (error) throw error
      }
      
      navigate(formData.playlist_id ? `/?playlist=${formData.playlist_id}` : '/')
    } catch (error: any) {
      console.error('Error adding video:', error)
      alert('Erro ao adicionar vídeo: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto text-white">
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
        <div className="px-6 py-4 border-b border-gray-200">
          <h1 className="text-xl font-semibold text-white">{isEdit ? 'Editar Vídeo' : 'Adicionar Vídeo'}</h1>
          <p className="mt-1 text-sm text-gray-300">
            {isEdit ? 'Atualize os dados do seu vídeo' : 'Adicione um vídeo do YouTube ao seu dashboard'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-4 space-y-6">
          {/* YouTube URL */}
          <div>
            <label htmlFor="youtube_url" className="block text-sm font-medium text-white mb-2">
              URL do YouTube *
            </label>
            <input
              type="url"
              id="youtube_url"
              value={formData.youtube_url}
              onChange={handleUrlChange}
              placeholder="https://www.youtube.com/watch?v=..."
              className={`w-full px-3 py-2 input-dark ${
                errors.youtube_url ? 'border-red-500' : ''
              }`}
              disabled={urlLoading}
            />
            {errors.youtube_url && (
              <p className="mt-1 text-sm text-red-600">{errors.youtube_url}</p>
            )}
            {urlLoading && (
              <p className="mt-1 text-sm text-gray-300 flex items-center">
                <LoaderIcon className="h-4 w-4 mr-1 animate-spin" />
                Carregando informações...
              </p>
            )}
          </div>

          {/* Title */}
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-white mb-2">
              Título *
            </label>
            <input
              type="text"
              id="title"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              className={`w-full px-3 py-2 input-dark ${
                errors.title ? 'border-red-500' : ''
              }`}
              placeholder="Título do vídeo"
            />
            {errors.title && (
              <p className="mt-1 text-sm text-red-600">{errors.title}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-white mb-2">
              Descrição
            </label>
            <textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              rows={3}
              className="w-full px-3 py-2 input-dark"
              placeholder="Descrição do vídeo (opcional)"
            />
          </div>

          {/* Category */}
          <div>
            <label htmlFor="category_id" className="block text-sm font-medium text-white mb-2">
              Categoria
            </label>
            <select
              id="category_id"
              value={formData.category_id}
              onChange={(e) => setFormData(prev => ({ ...prev, category_id: e.target.value }))}
              className="w-full px-3 py-2 input-dark"
            >
              <option value="">Selecione uma categoria</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          {/* Playlist */}
          <div>
            <label htmlFor="playlist_id" className="block text-sm font-medium text-white mb-2">
              Playlist (destino)
            </label>
            <select
              id="playlist_id"
              value={formData.playlist_id}
              onChange={(e) => setFormData(prev => ({ ...prev, playlist_id: e.target.value }))}
              className="w-full px-3 py-2 input-dark"
            >
              <option value="">Selecione uma playlist</option>
              {playlistOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
            {formData.playlist_id && (
              <p className="mt-2 text-xs text-red-500">
                Destino: {(() => {
                  const id = formData.playlist_id
                  const chain: string[] = []
                  let current: Playlist | undefined = playlistMap.get(id)
                  let guard = 0
                  while (current && guard < 20) {
                    chain.push(current.name)
                    current = current.parent_id ? playlistMap.get(current.parent_id) : undefined
                    guard++
                  }
                  return chain.reverse().join(' > ')
                })()}
              </p>
            )}
          </div>

          {/* Submit Button */}
          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-4 py-2 border border-black rounded-md text-white hover:bg-neutral-900"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading || urlLoading}
              className="flex items-center px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed neon-red"
            >
              {loading ? (
                <>
                  <LoaderIcon className="h-4 w-4 mr-2 animate-spin" />
                  Salvando...
                </>
              ) : (
                <>
                  <PlusIcon className="h-4 w-4 mr-2" />
                  {isEdit ? 'Atualizar Vídeo' : 'Adicionar Vídeo'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
