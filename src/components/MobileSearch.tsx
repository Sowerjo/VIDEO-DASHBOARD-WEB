import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { SearchIcon, XIcon } from 'lucide-react'
import { useSearchStore } from '../stores/searchStore'

interface MobileSearchProps {
  isOpen: boolean
  onClose: () => void
}

export default function MobileSearch({ isOpen, onClose }: MobileSearchProps) {
  const navigate = useNavigate()
  const [currentParams] = useSearchParams()
  const { searchQuery, setSearchQuery, clearSearch } = useSearchStore()
  const [localQuery, setLocalQuery] = useState(searchQuery)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSearchQuery(localQuery)
    const q = localQuery.trim()
    const playlist = currentParams.get('playlist')
    const category = currentParams.get('category')
    const params = new URLSearchParams()
    if (q) params.set('search', q)
    if (playlist) params.set('playlist', playlist)
    if (category) params.set('category', category)
    navigate(params.toString() ? `/?${params.toString()}` : '/')
    onClose()
  }

  const handleClear = () => {
    setLocalQuery('')
    clearSearch()
    const playlist = currentParams.get('playlist')
    const category = currentParams.get('category')
    const params = new URLSearchParams()
    if (playlist) params.set('playlist', playlist)
    if (category) params.set('category', category)
    navigate(params.toString() ? `/?${params.toString()}` : '/')
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 z-50 lg:hidden">
      <div className="absolute top-0 left-0 right-0 bg-black shadow-lg border-b border-black">
        <div className="p-4">
          <div className="flex items-center space-x-3">
            <button
              onClick={onClose}
              className="p-2 rounded-md text-red-500 hover:text-red-400 hover:bg-neutral-900"
            >
              <XIcon className="h-5 w-5" />
            </button>
            
            <form onSubmit={handleSubmit} className="flex-1 relative">
              <div className="relative">
                <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-red-500" />
                <input
                  type="text"
                  value={localQuery}
                  onChange={(e) => setLocalQuery(e.target.value)}
                  placeholder="Buscar vídeos..."
                  className="w-full pl-10 pr-8 py-2 input-dark"
                  autoFocus
                />
                {localQuery && (
                  <button
                    type="button"
                    onClick={() => setLocalQuery('')}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 text-red-500 hover:text-red-400"
                  >
                    <XIcon className="h-4 w-4" />
                  </button>
                )}
              </div>
            </form>
            
            <button
              type="button"
              onClick={handleSubmit}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm neon-red"
            >
              Buscar
            </button>
          </div>
          
          {searchQuery && (
            <div className="mt-3 text-center">
              <button
                onClick={handleClear}
                className="text-sm text-red-500 hover:text-red-700"
              >
                Limpar busca atual
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
