import { useState } from 'react'
import { NestedPlaylist } from '../stores/playlistStore'
import { useNavigate } from 'react-router-dom'
import { ChevronRightIcon, ChevronDownIcon, PlusIcon, EditIcon, TrashIcon } from 'lucide-react'

interface Props {
  playlists: NestedPlaylist[]
  onEdit: (playlist: NestedPlaylist) => void
  onDelete: (playlistId: string) => void
  onAddChild: (parentId: string) => void
}

export default function NestedPlaylistTreeSimple({ playlists, onEdit, onDelete, onAddChild }: Props) {
  const navigate = useNavigate()
  const [expanded, setExpanded] = useState<Set<string>>(new Set())

  const toggle = (id: string) => {
    const s = new Set(expanded)
    s.has(id) ? s.delete(id) : s.add(id)
    setExpanded(s)
  }

  const renderNode = (p: NestedPlaylist) => {
    const isExpanded = expanded.has(p.id)
    const hasChildren = p.children.length > 0
    const indent = p.level * 24
    return (
      <div key={p.id}>
        <div className="flex items-center p-2 rounded hover:bg-neutral-900" style={{ paddingLeft: `${indent + 8}px` }}>
          {hasChildren ? (
            <button onClick={() => toggle(p.id)} className="mr-2 p-1 hover:bg-neutral-900 rounded">
              {isExpanded ? <ChevronDownIcon className="h-4 w-4" /> : <ChevronRightIcon className="h-4 w-4" />}
            </button>
          ) : (
            <div className="w-6 mr-2" />
          )}

          <div
            className="w-6 h-6 rounded-full mr-3 flex items-center justify-center text-white flex-shrink-0"
            style={{ backgroundColor: p.color }}
            aria-hidden
          >
            {p.icon === 'playlist' ? '🎵' : '📁'}
          </div>

          <button
            type="button"
            onClick={() => navigate(`/?playlist=${p.id}`)}
            className="text-left font-medium text-white truncate hover:underline"
          >
            {p.level > 0 ? '↳ '.repeat(Math.min(3, p.level)) : ''}{p.name}
          </button>

          <div className="ml-auto flex items-center space-x-1">
            <button onClick={() => onAddChild(p.id)} className="p-1 text-red-500 hover:text-red-400" title="Adicionar sub-playlist">
              <PlusIcon className="h-4 w-4" />
            </button>
            <button onClick={() => onEdit(p)} className="p-1 text-red-500 hover:text-red-400" title="Editar">
              <EditIcon className="h-4 w-4" />
            </button>
            <button onClick={() => onDelete(p.id)} className="p-1 text-red-500 hover:text-red-700" title="Excluir">
              <TrashIcon className="h-4 w-4" />
            </button>
          </div>
        </div>

        {isExpanded && hasChildren && (
          <div className="mt-1">
            {p.children.map((c) => renderNode(c))}
          </div>
        )}
      </div>
    )
  }

  if (playlists.length === 0) {
    return <div className="text-center py-8 text-white">Nenhuma playlist</div>
  }

  return <div className="space-y-1">{playlists.map((p) => renderNode(p))}</div>
}
