import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { Video, Category, Playlist, VideoWithRelations } from '../types'
import VideoCard from '../components/VideoCard'
import PlaylistCard from '../components/PlaylistCard'
import SearchBar from '../components/SearchBar'
import { useSearchStore } from '../stores/searchStore'
import { PlayIcon, FolderIcon } from 'lucide-react'

export default function Dashboard() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [videos, setVideos] = useState<Video[]>([])
  const [filteredVideos, setFilteredVideos] = useState<Video[]>([])
  const [playlists, setPlaylists] = useState<Playlist[]>([])
  const [childPlaylists, setChildPlaylists] = useState<Playlist[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const { searchQuery, clearSearch, setSearchQuery } = useSearchStore()
  const [playlistBreadcrumb, setPlaylistBreadcrumb] = useState<Playlist[]>([])
  
  const categoryId = searchParams.get('category')
  const playlistId = searchParams.get('playlist')
  const searchParam = searchParams.get('search')

  useEffect(() => {
    loadData()
  }, [categoryId, playlistId])

  useEffect(() => {
    if (searchParam) {
      setSearchQuery(searchParam)
    } else {
      clearSearch()
    }
  }, [searchParam])

  useEffect(() => {
    const buildBreadcrumb = async (startId: string) => {
      try {
        const chain: Playlist[] = []
        let currentId: string | null = startId
        let guard = 0
        while (currentId && guard < 20) {
          const { data } = await supabase
            .from('playlists')
            .select('*')
            .eq('id', currentId)
            .single()
          if (!data) break
          chain.push(data as Playlist)
          currentId = data.parent_id
          guard++
        }
        setPlaylistBreadcrumb(chain.reverse())
      } catch (err) {
        console.error('Error building playlist breadcrumb:', err)
        setPlaylistBreadcrumb([])
      }
    }

    if (playlistId) {
      buildBreadcrumb(playlistId)
    } else {
      setPlaylistBreadcrumb([])
    }
  }, [playlistId])

  useEffect(() => {
    if (searchQuery.trim()) {
      setFilteredVideos(applyFilter(videos, searchQuery))
    } else {
      setFilteredVideos(videos)
    }
  }, [searchQuery, videos])

  const applyFilter = (list: Video[] | VideoWithRelations[], query: string) => {
    const q = query.toLowerCase()
    return list.filter((video: any) => {
      if (video.title?.toLowerCase().includes(q)) return true
      if (video.description && video.description.toLowerCase().includes(q)) return true
      if (video.categories && video.categories.name?.toLowerCase().includes(q)) return true
      if (video.playlists && video.playlists.name?.toLowerCase().includes(q)) return true
      return false
    })
  }

  const loadData = async () => {
    setLoading(true)
    try {
      // Load videos based on filters
      let query = supabase
        .from('videos')
        .select(`*, categories(*), playlists(*)`)
        .order('created_at', { ascending: false })

      if (categoryId) {
        query = query.eq('category_id', categoryId)
      }
      
      if (playlistId) {
        query = query.eq('playlist_id', playlistId)
      }

      const { data: videosData } = await query
      
      // Load categories for filtering display
      const { data: categoriesData } = await supabase
        .from('categories')
        .select('*')
        .order('order_index')

      // Load playlists for filtering display
      const { data: playlistsData } = await supabase
        .from('playlists')
        .select('*')
        .is('parent_id', null)
        .order('order_index')

      // Load child playlists when viewing a playlist
      let childData: Playlist[] | null = null
      if (playlistId) {
        const { data } = await supabase
          .from('playlists')
          .select('*')
          .eq('parent_id', playlistId)
          .order('order_index')
        childData = data || null
      }

      if (videosData) {
        setVideos(videosData)
        setFilteredVideos(videosData)
      }
      if (categoriesData) setCategories(categoriesData)
      if (playlistsData) setPlaylists(playlistsData)
      if (childData) setChildPlaylists(childData)
    } catch (error) {
      console.error('Error loading dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getCurrentFilterName = () => {
    if (categoryId) {
      const category = categories.find(c => c.id === categoryId)
      return category?.name || 'Categoria'
    }
    if (playlistId) {
      const playlist = playlists.find(p => p.id === playlistId)
      return playlist?.name || 'Playlist'
    }
    return 'Todos os vídeos'
  }

  return (
    <div className="space-y-6 text-white">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">
            {getCurrentFilterName()}
          </h1>
          {playlistId && playlistBreadcrumb.length > 0 && (
            <div className="mt-1 text-sm text-white flex flex-wrap items-center">
              {playlistBreadcrumb.map((p, idx) => (
                <span key={p.id} className="flex items-center">
                  <button
                    onClick={() => navigate(`/?playlist=${p.id}`)}
                    className="hover:text-red-500 font-medium"
                  >
                    {p.name}
                  </button>
                  {idx < playlistBreadcrumb.length - 1 && (
                    <span className="mx-2">&gt;</span>
                  )}
                </span>
              ))}
            </div>
          )}
          <p className="mt-1 text-sm text-red-400">
            {searchQuery ? `${filteredVideos.length} resultado(s) para "${searchQuery}"` : `${filteredVideos.length} vídeo(s) encontrado(s)`}
          </p>
        </div>
        <div className="w-full sm:w-80">
          <SearchBar 
            placeholder="Buscar vídeos por título, descrição, categoria..."
            onSearch={(q) => {
              const query = q.trim()
              const params = new URLSearchParams()
              if (query) params.set('search', query)
              if (playlistId) params.set('playlist', playlistId)
              if (categoryId) params.set('category', categoryId)
              navigate(params.toString() ? `/?${params.toString()}` : '/')
            }}
          />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      ) : (
        <>
          {/* Root Playlists Grid */}
          {!categoryId && !playlistId && playlists.length > 0 && (
            <div>
              <div className="flex items-center mb-4">
                <FolderIcon className="h-5 w-5 text-red-500 mr-2" />
                <h2 className="text-lg font-semibold text-white">Playlists</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {playlists.map((playlist) => (
                  <PlaylistCard key={playlist.id} playlist={playlist} />
                ))}
              </div>
            </div>
          )}

          {/* Child Playlists Grid when viewing a playlist */}
          {playlistId && childPlaylists.length > 0 && (
            <div>
              <div className="flex items-center mb-4">
                <FolderIcon className="h-5 w-5 text-red-500 mr-2" />
                <h2 className="text-lg font-semibold text白">Subplaylists</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {childPlaylists.map((playlist) => (
                  <PlaylistCard key={playlist.id} playlist={playlist} />
                ))}
              </div>
            </div>
          )}

          {/* Videos Grid */}
          {filteredVideos.length > 0 && (
            <div>
              <div className="flex items-center mb-4">
                <PlayIcon className="h-5 w-5 text-red-500 mr-2" />
                <h2 className="text-lg font-semibold text白">
                  {searchQuery ? 'Resultados da Busca' : 'Vídeos'}
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredVideos.map((video) => (
                  <VideoCard key={video.id} video={video} />
                ))}
              </div>
            </div>
          )}

          {/* Empty State */}
          {filteredVideos.length === 0 && !loading && (
            <div className="text-center py-12 text白">
              <PlayIcon className="mx-auto h-12 w-12 text-red-500" />
              <h3 className="mt-2 text-sm font-medium text白">
                {searchQuery ? 'Nenhum resultado encontrado' : 'Nenhum vídeo encontrado'}
              </h3>
              <p className="mt-1 text-sm text-white">
                {searchQuery 
                  ? `Nenhum vídeo corresponde à busca "${searchQuery}".`
                  : categoryId || playlistId 
                    ? 'Nenhum vídeo nesta categoria/playlist.' 
                    : 'Comece adicionando seu primeiro vídeo!'
              }
              </p>
              {searchQuery && (
                <div className="mt-6">
                  <button
                    onClick={() => clearSearch()}
                    className="inline-flex items-center px-4 py-2 border border-black text-sm font-medium rounded-md text-white bg-black hover:bg-neutral-900"
                  >
                    Limpar Busca
                  </button>
                </div>
              )}
              {!searchQuery && (
                <div className="mt-6">
                  <a
                    href="/video/add"
                    className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
                  >
                    Adicionar Vídeo
                  </a>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}
