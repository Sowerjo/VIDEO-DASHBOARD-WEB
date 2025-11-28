import { useState } from 'react'
import { NestedPlaylist } from '../stores/playlistStore'
import { useNavigate } from 'react-router-dom'
import { ChevronRightIcon, ChevronDownIcon, FolderIcon, PlusIcon, EditIcon, TrashIcon, GripVerticalIcon } from 'lucide-react'
import { usePlaylistStore } from '../stores/playlistStore'

interface NestedPlaylistTreeProps {
  playlists: NestedPlaylist[]
  onEdit: (playlist: NestedPlaylist) => void
  onDelete: (playlistId: string) => void
  onAddChild: (parentId: string) => void
}

interface DraggedItem {
  playlistId: string
  parentId: string | null
  orderIndex: number
}

export default function NestedPlaylistTree({ 
  playlists, 
  onEdit, 
  onDelete, 
  onAddChild 
}: NestedPlaylistTreeProps) {
  const navigate = useNavigate()
  const { movePlaylist } = usePlaylistStore()
  const [draggedItem, setDraggedItem] = useState<DraggedItem | null>(null)
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set())
  const [dragOverRowId, setDragOverRowId] = useState<string | null>(null)
  const [dragOverIntoId, setDragOverIntoId] = useState<string | null>(null)
  const handleDropRoot = async (e: React.DragEvent) => {
    e.preventDefault()
    if (!draggedItem) return
    try {
      await movePlaylist(draggedItem.playlistId, null, 9999)
    } catch (error) {
      console.error('Failed to move playlist to root:', error)
    }
    setDraggedItem(null)
    setDragOverRowId(null)
    setDragOverIntoId(null)
  }

  const toggleExpanded = (playlistId: string) => {
    const newExpanded = new Set(expandedNodes)
    if (newExpanded.has(playlistId)) {
      newExpanded.delete(playlistId)
    } else {
      newExpanded.add(playlistId)
    }
    setExpandedNodes(newExpanded)
  }

  const handleDragStart = () => {}

  const handleDragOverRow = (e: React.DragEvent, playlistId: string) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setDragOverRowId(playlistId)
    setDragOverIntoId(null)
  }

  const handleDragOverInto = (e: React.DragEvent, playlistId: string) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setDragOverIntoId(playlistId)
    setDragOverRowId(null)
  }

  const handleDrop = async (e: React.DragEvent, targetPlaylistId: string | null, targetIndex?: number) => {
    e.preventDefault()
    
    if (!draggedItem) return

    // Prevent dropping on self or descendants
    if (targetPlaylistId === draggedItem.playlistId) return

    try {
      await movePlaylist(
        draggedItem.playlistId,
        targetPlaylistId,
        targetIndex ?? draggedItem.orderIndex
      )
    } catch (error) {
      console.error('Failed to move playlist:', error)
    }

    setDraggedItem(null)
    setDragOverRowId(null)
    setDragOverIntoId(null)
  }

  const handleDropInto = async (e: React.DragEvent, newParentId: string) => {
    e.preventDefault()
    if (!draggedItem) return
    if (newParentId === draggedItem.playlistId) return
    try {
      await movePlaylist(draggedItem.playlistId, newParentId, 9999)
    } catch (error) {
      console.error('Failed to move playlist into target:', error)
    }
    setDraggedItem(null)
    setDragOverRowId(null)
    setDragOverIntoId(null)
  }

  const getIconComponent = (iconName: string) => {
    const iconMap: Record<string, string> = {
      playlist: '🎵', folder: '📁', heart: '❤️', star: '⭐', bookmark: '🔖', tag: '🏷️',
      music: '🎵', video: '🎬', camera: '📷', book: '📚', gamepad: '🎮', coffee: '☕'
    }
    return iconMap[iconName] || '🎵'
  }

  const renderPlaylist = (playlist: NestedPlaylist, index: number, parentId?: string) => {
    const isExpanded = expandedNodes.has(playlist.id)
    const hasChildren = playlist.children.length > 0
    const indentLevel = playlist.level * 24

    return (
      <div key={playlist.id}>
        <div
          className={`relative flex items-center group hover:bg-neutral-900 rounded-lg p-2 transition-colors`}
          style={{ paddingLeft: `${indentLevel + 8}px` }}
          onDragOver={(e) => {}}
          onDrop={(e) => {}}
          onDragLeave={() => {}}
        >
          <div className="flex items-center flex-1 min-w-0">
            <GripVerticalIcon className="h-4 w-4 text-red-500 mr-2" />
            
            {hasChildren && (
              <button
                onClick={() => toggleExpanded(playlist.id)}
                className="mr-2 p-1 hover:bg-neutral-900 rounded"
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
              title={''}
            >
              {getIconComponent(playlist.icon)}
            </div>
            
            <button
              type="button"
              onClick={() => navigate(`/?playlist=${playlist.id}`)}
              className="text-left font-medium text-white truncate hover:underline"
            >
              {playlist.level > 0 ? '↳ '.repeat(Math.min(3, playlist.level)) : ''}{playlist.name}
            </button>
          </div>
          
          <div className="flex items-center space-x-1">
            <button
              onClick={() => onAddChild(playlist.id)}
              className="p-1 text-red-500 hover:text-red-400"
              title="Adicionar sub-playlist"
            >
              <PlusIcon className="h-4 w-4" />
            </button>
            <button
              onClick={() => onEdit(playlist)}
              className="p-1 text-red-500 hover:text-red-400"
              title="Editar"
            >
              <EditIcon className="h-4 w-4" />
            </button>
            <button
              onClick={() => onDelete(playlist.id)}
              className="p-1 text-red-500 hover:text-red-700"
              title="Excluir"
            >
              <TrashIcon className="h-4 w-4" />
            </button>
          </div>
          
        </div>
        
        {isExpanded && hasChildren && (
          <div className="mt-1">
            {playlist.children.map((child, childIndex) => 
              renderPlaylist(child, childIndex, playlist.id)
            )}
          </div>
        )}
      </div>
    )
  }

  if (playlists.length === 0) {
    return (
      <div className="text-center py-8 text-white">
        <FolderIcon className="mx-auto h-12 w-12 text-red-500" />
        <h3 className="mt-2 text-sm font-medium text-white">Nenhuma playlist</h3>
        <p className="mt-1 text-sm text-white">
          Crie sua primeira playlist para organizar seus vídeos.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-1" onDragOver={(e) => handleDragOverRow(e as any, '__root__')} onDrop={handleDropRoot as any}>
      {draggedItem && (
        <div 
          className={`mb-2 p-2 border-2 border-dashed rounded text-xs ${dragOverRowId === '__root__' ? 'border-red-600 text-red-500' : 'border-neutral-700 text-white'} bg-black/40`}
        >
          Solte aqui para mover para a raiz
        </div>
      )}
      {playlists.map((playlist, index) => 
        renderPlaylist(playlist, index)
      )}
    </div>
  )
}
