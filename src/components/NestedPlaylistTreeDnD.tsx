import { DndContext, DragEndEvent, useDraggable, useDroppable, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { NestedPlaylist } from '../stores/playlistStore'
import { usePlaylistStore } from '../stores/playlistStore'
import { useNavigate } from 'react-router-dom'
import { ChevronRightIcon, ChevronDownIcon, FolderIcon, PlusIcon, EditIcon, TrashIcon, GripVerticalIcon } from 'lucide-react'
import { useState } from 'react'

interface Props {
  playlists: NestedPlaylist[]
  onEdit: (playlist: NestedPlaylist) => void
  onDelete: (playlistId: string) => void
  onAddChild: (parentId: string) => void
}

function DraggableGrip({ id, children }: { id: string; children: React.ReactNode }) {
  const { attributes, listeners } = useDraggable({ id })
  return (
    <span {...listeners} {...attributes} className="inline-flex align-middle cursor-move">
      {children}
    </span>
  )
}

function DroppableZone({ id, className, children }: { id: string; className?: string; children?: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id })
  return (
    <div ref={setNodeRef} className={className}>{children || (isOver ? <div className="h-0.5 bg-red-500" /> : null)}</div>
  )
}

export default function NestedPlaylistTreeDnD({ playlists, onEdit, onDelete, onAddChild }: Props) {
  const { movePlaylist } = usePlaylistStore()
  const navigate = useNavigate()
  const [expanded, setExpanded] = useState<Set<string>>(new Set())

  const toggle = (id: string) => {
    const s = new Set(expanded)
    s.has(id) ? s.delete(id) : s.add(id)
    setExpanded(s)
  }

  const onDragEnd = async (e: DragEndEvent) => {
    const activeId = e.active.id as string
    const overId = (e.over?.id as string) || null
    if (!overId) return
    const dragPlaylistId = activeId.replace('row:', '')
    if (overId === 'root') {
      await movePlaylist(dragPlaylistId, null, 9999)
      return
    }
    if (overId.startsWith('into:')) {
      const parentId = overId.split(':')[1]
      await movePlaylist(dragPlaylistId, parentId, 9999)
      return
    }
    if (overId.startsWith('before:')) {
      const [, targetId, parentId, indexStr] = overId.split(':')
      const newOrder = parseInt(indexStr, 10)
      await movePlaylist(dragPlaylistId, parentId === 'null' ? null : parentId, newOrder)
      return
    }
  }

  const renderNode = (p: NestedPlaylist, index: number, parentId: string | null) => {
    const isExpanded = expanded.has(p.id)
    const hasChildren = p.children.length > 0
    const indent = p.level * 24
    return (
      <div key={p.id}>
        <DroppableZone id={`before:${p.id}:${parentId ?? 'null'}:${index}`} className="h-2" />
        <div className={`flex items-center p-2 rounded hover:bg-neutral-900`} style={{ paddingLeft: `${indent + 8}px` }}>
          <DraggableGrip id={`row:${p.id}`}>
            <GripVerticalIcon className="h-4 w-4 text-red-500 mr-2" />
          </DraggableGrip>
          {hasChildren && (
            <button onClick={() => toggle(p.id)} className="mr-2 p-1 hover:bg-neutral-900 rounded">
              {isExpanded ? <ChevronDownIcon className="h-4 w-4" /> : <ChevronRightIcon className="h-4 w-4" />}
            </button>
          )}
          {!hasChildren && <div className="w-6 mr-2" />}
          <DroppableZone id={`into:${p.id}`} className="w-6 h-6 rounded-full mr-3 flex items-center justify-center text-white flex-shrink-0" >
            <div className="w-6 h-6 rounded-full mr-3 flex items-center justify-center text-white flex-shrink-0" style={{ backgroundColor: p.color }}>
              {p.icon === 'playlist' ? '🎵' : '📁'}
            </div>
          </DroppableZone>
          <button type="button" onClick={() => navigate(`/?playlist=${p.id}`)} className="text-left font-medium text-white truncate hover:underline">
            {p.level > 0 ? '↳ '.repeat(Math.min(3, p.level)) : ''}{p.name}
          </button>
          <div className="ml-auto flex items-center space-x-1">
            <button onClick={() => onAddChild(p.id)} className="p-1 text-red-500 hover:text-red-400"><PlusIcon className="h-4 w-4" /></button>
            <button onClick={() => onEdit(p)} className="p-1 text-red-500 hover:text-red-400"><EditIcon className="h-4 w-4" /></button>
            <button onClick={() => onDelete(p.id)} className="p-1 text-red-500 hover:text-red-700"><TrashIcon className="h-4 w-4" /></button>
          </div>
        </div>
        {isExpanded && hasChildren && (
          <div className="mt-1">
            {p.children.map((c, i) => renderNode(c, i, p.id))}
          </div>
        )}
      </div>
    )
  }

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }))

  return (
    <DndContext onDragEnd={onDragEnd} sensors={sensors}>
      <DroppableZone id="root" className="mb-2 p-2 border-2 border-dashed rounded text-xs text-white bg-black/40">
        Solte aqui para mover para a raiz
      </DroppableZone>
      <div className="space-y-1">
        {playlists.map((p, i) => renderNode(p, i, null))}
      </div>
    </DndContext>
  )
}
