import { useState } from 'react'
import { Video, VideoWithRelations } from '../types'
import { PlayIcon, ClockIcon, CalendarIcon } from 'lucide-react'
import VideoModal from './VideoModal'
import { getYouTubeId } from '../lib/youtube'

interface VideoCardProps {
  video: Video | VideoWithRelations
}

export default function VideoCard({ video }: VideoCardProps) {
  const [showModal, setShowModal] = useState(false)

  const getYouTubeThumbnail = (url: string) => {
    const videoId = getYouTubeId(url)
    return videoId ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg` : ''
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
      month: '2-digit',
      year: 'numeric'
    })
  }

  const getCategoryColor = (categoryColor: string | null) => {
    return categoryColor || '#6c5ce7'
  }

  return (
    <>
      <div 
        className="bg-black rounded-lg border border-black overflow-hidden hover:shadow-md transition-shadow cursor-pointer neon-red"
        onClick={() => setShowModal(true)}
      >
        {/* Thumbnail */}
        <div className="aspect-video bg-gray-200 relative overflow-hidden">
          {video.thumbnail_url || getYouTubeId(video.youtube_url) ? (
            <img 
              src={video.thumbnail_url || getYouTubeThumbnail(video.youtube_url)} 
              alt={video.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                // Fallback to default thumbnail if maxres doesn't exist
                const img = e.target as HTMLImageElement
                const videoId = getYouTubeId(video.youtube_url)
                if (videoId) {
                  const current = img.src
                  if (current.includes('maxresdefault')) {
                    img.src = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`
                  } else if (current.includes('hqdefault')) {
                    img.src = `https://img.youtube.com/vi/${videoId}/default.jpg`
                  }
                }
              }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <PlayIcon className="h-12 w-12 text-white" />
            </div>
          )}
          
          {/* Duration badge */}
          {video.duration && (
            <div className="absolute bottom-2 right-2 bg-black bg-opacity-75 text-white text-xs px-2 py-1 rounded">
              {formatDuration(video.duration)}
            </div>
          )}
          
          {/* Play overlay */}
          <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-20 transition-all flex items-center justify-center">
            <PlayIcon className="h-16 w-16 text-white opacity-0 hover:opacity-100 transition-opacity" />
          </div>
        </div>

        {/* Content */}
        <div className="p-4 text-white">
          <h3 className="font-semibold text-white line-clamp-2 mb-2">
            {video.title}
          </h3>
          
          {video.description && (
            <p className="text-sm text-gray-300 line-clamp-2 mb-3">
              {video.description}
            </p>
          )}

          {/* Category badge */}
          {'categories' in video && video.categories && (
            <div className="flex items-center mb-3">
              <span 
                className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium text-white"
                style={{ backgroundColor: getCategoryColor(video.categories.color) }}
              >
                {video.categories.name}
              </span>
            </div>
          )}

          {/* Metadata */}
          <div className="flex items-center justify-between text-xs text-gray-300">
            <div className="flex items-center">
              <CalendarIcon className="h-3 w-3 mr-1" />
              {formatDate(video.created_at)}
            </div>
            {video.duration && (
              <div className="flex items-center">
                <ClockIcon className="h-3 w-3 mr-1" />
                {formatDuration(video.duration)}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Video Modal */}
      {showModal && (
        <VideoModal 
          video={video} 
          onClose={() => setShowModal(false)} 
        />
      )}
    </>
  )
}
