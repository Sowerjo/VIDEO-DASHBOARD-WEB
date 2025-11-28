import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Video, VideoWithRelations } from '../types'
import { XIcon, ExternalLinkIcon, EditIcon, TrashIcon } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { getYouTubeId } from '../lib/youtube'

interface VideoModalProps {
  video: Video | VideoWithRelations
  onClose: () => void
}

export default function VideoModal({ video, onClose }: VideoModalProps) {
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const videoId = getYouTubeId(video.youtube_url)

  const handleDelete = async () => {
    if (!confirm('Tem certeza que deseja excluir este vídeo?')) return
    
    setLoading(true)
    try {
      const { error } = await supabase
        .from('videos')
        .delete()
        .eq('id', video.id)

      if (error) throw error
      
      onClose()
    } catch (error) {
      console.error('Error deleting video:', error)
      alert('Erro ao excluir vídeo')
    } finally {
      setLoading(false)
    }
  }

  const formatDuration = (seconds: number | null) => {
    if (!seconds) return ''
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-black rounded-lg max-w-6xl w-full max-h-full overflow-hidden border border-black">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-black">
          <h2 className="text-lg font-semibold text-white truncate">
            {video.title}
          </h2>
          <div className="flex items-center space-x-2">
            <a
              href={video.youtube_url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 text-red-500 hover:text-red-400 rounded-full hover:bg-neutral-900"
              title="Abrir no YouTube"
            >
              <ExternalLinkIcon className="h-5 w-5" />
            </a>
            <button
              onClick={() => { onClose(); navigate(`/video/add?video=${video.id}`) }}
              className="p-2 text-red-500 hover:text-red-400 rounded-full hover:bg-neutral-900"
              title="Editar vídeo"
            >
              <EditIcon className="h-5 w-5" />
            </button>
            <button
              onClick={handleDelete}
              disabled={loading}
              className="p-2 text-red-500 hover:text-red-700 rounded-full hover:bg-neutral-900 disabled:opacity-50"
              title="Excluir vídeo"
            >
              <TrashIcon className="h-5 w-5" />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-red-500 hover:text-red-400 rounded-full hover:bg-neutral-900"
            >
              <XIcon className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex flex-col lg:flex-row">
          {/* Video Player */}
          <div className="lg:w-2/3">
            <div className="aspect-video bg-black">
              {videoId ? (
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&modestbranding=1&rel=0&playsinline=1`}
                  title={video.title}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  className="w-full h-full"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-white">
                  <div className="text-center">
                    <p className="text-lg mb-2">Erro ao carregar vídeo</p>
                    <a
                      href={video.youtube_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-400 hover:text-blue-300 underline"
                    >
                      Abrir no YouTube
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:w-1/3 p-6 overflow-y-auto max-h-96 lg:max-h-full text-white">
            {/* Category */}
            {'categories' in video && video.categories && (
              <div className="mb-4">
                <h3 className="text-sm font-medium text-red-500 mb-1">Categoria</h3>
                <span 
                  className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium text-white"
                  style={{ backgroundColor: video.categories.color || '#6c5ce7' }}
                >
                  {video.categories.name}
                </span>
              </div>
            )}

            {/* Playlist */}
            {'playlists' in video && video.playlists && (
              <div className="mb-4">
                <h3 className="text-sm font-medium text-red-500 mb-1">Playlist</h3>
                <div className="flex items-center text-white">
                  <span className="font-medium">{video.playlists.name}</span>
                </div>
              </div>
            )}

            {/* Duration */}
            {video.duration && (
              <div className="mb-4">
                <h3 className="text-sm font-medium text-red-500 mb-1">Duração</h3>
                <p className="text-white">{formatDuration(video.duration)}</p>
              </div>
            )}

            {/* Description */}
            {video.description && (
              <div className="mb-4">
                <h3 className="text-sm font-medium text-red-500 mb-1">Descrição</h3>
                <p className="text-white text-sm leading-relaxed">
                  {video.description}
                </p>
              </div>
            )}

            {/* YouTube URL */}
            <div className="mb-4">
              <h3 className="text-sm font-medium text-red-500 mb-1">Link do YouTube</h3>
              <a
                href={video.youtube_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 text-sm break-all"
              >
                {video.youtube_url}
              </a>
            </div>

            {/* Added date */}
            <div className="mb-4">
              <h3 className="text-sm font-medium text-red-500 mb-1">Adicionado em</h3>
              <p className="text-white text-sm">{formatDate(video.created_at)}</p>
            </div>

            {/* Last updated */}
            {video.updated_at !== video.created_at && (
              <div>
                <h3 className="text-sm font-medium text-red-500 mb-1">Última atualização</h3>
                <p className="text-white text-sm">{formatDate(video.updated_at)}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
