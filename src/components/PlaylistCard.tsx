import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Playlist } from '../types'
import { FolderIcon, PlayIcon } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { getYouTubeId } from '../lib/youtube'

interface PlaylistCardProps {
  playlist: Playlist
}

export default function PlaylistCard({ playlist }: PlaylistCardProps) {
  const navigate = useNavigate()
  const [videoCount, setVideoCount] = useState(0)
  const [previewThumbnails, setPreviewThumbnails] = useState<string[]>([])

  useEffect(() => {
    loadPlaylistData()
  }, [playlist.id])

  const loadPlaylistData = async () => {
    try {
      // If playlist has cover image, prefer it
      if (playlist.cover_url) {
        setPreviewThumbnails([playlist.cover_url])
      }
      // Get video count
      const { count } = await supabase
        .from('videos')
        .select('*', { count: 'exact', head: true })
        .eq('playlist_id', playlist.id)
      
      setVideoCount(count || 0)

      // Get preview thumbnails (first 3 videos)
      const { data: videos } = await supabase
        .from('videos')
        .select('youtube_url')
        .eq('playlist_id', playlist.id)
        .limit(3)

      if (videos && !playlist.cover_url) {
        const thumbnails = videos.map(video => {
          const videoId = extractYouTubeId(video.youtube_url)
          return videoId ? `https://img.youtube.com/vi/${videoId}/default.jpg` : ''
        }).filter(Boolean)
        
        setPreviewThumbnails(thumbnails)
      }
    } catch (error) {
      console.error('Error loading playlist data:', error)
    }
  }

  const extractYouTubeId = (url: string) => getYouTubeId(url)

  return (
    <div
      className="bg-black rounded-lg border border-black overflow-hidden hover:shadow-md transition-shadow cursor-pointer neon-red"
      onClick={() => navigate(`/?playlist=${playlist.id}`)}
    >
      {/* Preview thumbnails */}
      <div className="aspect-video bg-gray-200 relative overflow-hidden">
        {playlist.cover_url || previewThumbnails.length === 1 ? (
          <img
            src={playlist.cover_url || previewThumbnails[0]}
            alt="Capa da playlist"
            className="w-full h-full object-cover"
          />
        ) : previewThumbnails.length > 0 ? (
          <div className="grid grid-cols-3 h-full">
            {previewThumbnails.map((thumbnail, index) => (
              <div key={index} className="relative overflow-hidden">
                <img 
                  src={thumbnail} 
                  alt={`Preview ${index + 1}`}
                  className="w-full h-full object-cover"
                />
                {index === 0 && videoCount > 3 && (
                  <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                    <span className="text-white text-sm font-medium">+{videoCount - 3}</span>
                  </div>
                )}
              </div>
            ))}
            {Array.from({ length: Math.max(0, 3 - previewThumbnails.length) }).map((_, index) => (
              <div key={`empty-${index}`} className="bg-gray-300 flex items-center justify-center">
                <PlayIcon className="h-8 w-8 text-gray-500" />
              </div>
            ))}
          </div>
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <div className="text-center">
              <FolderIcon className="h-16 w-16 text-red-500 mx-auto mb-2" />
              <p className="text-sm text-white">Sem vídeos</p>
            </div>
          </div>
        )}
        
        {/* Playlist overlay */}
        <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-20 transition-all flex items-center justify-center">
          <div className="bg-white bg-opacity-90 rounded-full p-3">
            <PlayIcon className="h-8 w-8 text-white" />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 text-white">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold text-white truncate">
            {playlist.name}
          </h3>
          <div 
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: playlist.color }}
          />
        </div>
        
        <div className="flex items-center text-sm text-gray-300">
          <FolderIcon className="h-4 w-4 mr-1" />
          <span>{videoCount} vídeo{videoCount !== 1 ? 's' : ''}</span>
        </div>
      </div>
    </div>
  )
}
