import { useState } from 'react'
import { NestedPlaylist } from '../stores/playlistStore'
import { ChevronRightIcon, ChevronDownIcon, FolderIcon, PlusIcon, EditIcon, TrashIcon, GripVerticalIcon } from 'lucide-react'

// Demo component to test drag and drop functionality
interface PlaylistDragDropDemoProps {
  playlists: NestedPlaylist[]
}

export default function PlaylistDragDropDemo({ playlists }: PlaylistDragDropDemoProps) {
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set())
  const [draggedItem, setDraggedItem] = useState<string | null>(null)

  const toggleExpanded = (playlistId: string) => {
    const newExpanded = new Set(expandedNodes)
    if (newExpanded.has(playlistId)) {
      newExpanded.delete(playlistId)
    } else {
      newExpanded.add(playlistId)
    }
    setExpandedNodes(newExpanded)
  }

  const handleDragStart = (e: React.DragEvent, playlistId: string) => {
    setDraggedItem(playlistId)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleDrop = (e: React.DragEvent, targetPlaylistId: string) => {
    e.preventDefault()
    
    if (!draggedItem || draggedItem === targetPlaylistId) return

    console.log(`Moved playlist ${draggedItem} to ${targetPlaylistId}`)
    setDraggedItem(null)
  }

  const getIconComponent = (iconName: string) => {
    const iconMap: Record<string, string> = {
      playlist: '🎵', folder: '📁', heart: '❤️', star: '⭐', bookmark: '🔖', tag: '🏷️',
      music: '🎵', video: '🎬', camera: '📷', book: '📚', gamepad: '🎮', coffee: '☕'
    }
    return iconMap[iconName] || '🎵'
  }

  const renderDemoPlaylist = (playlist: NestedPlaylist, index: number) => {
    const isExpanded = expandedNodes.has(playlist.id)
    const hasChildren = playlist.children.length > 0
    const indentLevel = playlist.level * 24

    return (
      <div key={playlist.id}>
        <div
          className={`flex items-center group hover:bg-gray-50 rounded-lg p-2 transition-colors border-2 border-dashed ${
            draggedItem === playlist.id ? 'opacity-50 border-blue-300' : 'border-transparent'
          }`}
          style={{ paddingLeft: `${indentLevel + 8}px` }}
          draggable
          onDragStart={(e) => handleDragStart(e, playlist.id)}
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, playlist.id)}
        >
          <div className="flex items-center flex-1 min-w-0">
            <GripVerticalIcon className="h-4 w-4 text-gray-400 cursor-move mr-2" />
            
            {hasChildren && (
              <button
                onClick={() => toggleExpanded(playlist.id)}
                className="mr-2 p-1 hover:bg-gray-200 rounded"
              >
                {isExpanded ? (
                  <ChevronDownIcon className="h-4 w-4" />
                ) : (
                  <ChevronRightIcon className="h-4 w-4" />
                )}
              </button>
            )}
            
            {!hasChildren && <div className="w-6 mr-2" />}
            
            <div 
              className="w-6 h-6 rounded-full mr-3 flex items-center justify-center text-white flex-shrink-0"
              style={{ backgroundColor: playlist.color }}
            >
              {getIconComponent(playlist.icon)}
            </div>
            
            <span className="font-medium text-gray-900 truncate">
              {playlist.name}
            </span>
          </div>
          
          <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => console.log('Add child to', playlist.name)}
              className="p-1 text-gray-400 hover:text-indigo-600"
              title="Adicionar sub-playlist"
            >
              <PlusIcon className="h-4 w-4" />
            </button>
            <button
              onClick={() => console.log('Edit', playlist.name)}
              className="p-1 text-gray-400 hover:text-gray-600"
              title="Editar"
            >
              <EditIcon className="h-4 w-4" />
            </button>
            <button
              onClick={() => console.log('Delete', playlist.name)}
              className="p-1 text-gray-400 hover:text-red-600"
              title="Excluir"
            >
              <TrashIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
        
        {isExpanded && hasChildren && (
          <div className="mt-1">
            {playlist.children.map((child, childIndex) => 
              renderDemoPlaylist(child, childIndex)
            )}
          </div>
        )}
      </div>
    )
  }

  if (playlists.length === 0) {
    return (
      <div className="text-center py-8">
        <FolderIcon className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhuma playlist para demonstração</h3>
        <p className="mt-1 text-sm text-gray-500">
          Crie algumas playlists primeiro para testar o arrastar e soltar.
        </p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
      <h3 className="text-lg font-medium text-gray-900 mb-4">Demonstração de Arrastar e Soltar</h3>
      <p className="text-sm text-gray-600 mb-4">
        Arraste as playlists para reorganizá-las. Clique nas setas para expandir/colapsar sub-playlists.
      </p>
      <div className="space-y-1">
        {playlists.map((playlist, index) => 
          renderDemoPlaylist(playlist, index)
        )}
      </div>
    </div>
  )
}