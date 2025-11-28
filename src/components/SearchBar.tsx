import { useState, useEffect } from 'react'
import { SearchIcon, XIcon } from 'lucide-react'
import { useSearchStore } from '../stores/searchStore'

interface SearchBarProps {
  placeholder?: string
  onSearch?: (query: string) => void
  showClear?: boolean
}

export default function SearchBar({ 
  placeholder = "Buscar vídeos...", 
  onSearch,
  showClear = true 
}: SearchBarProps) {
  const { searchQuery, setSearchQuery, clearSearch } = useSearchStore()
  const [localQuery, setLocalQuery] = useState(searchQuery)

  useEffect(() => {
    setLocalQuery(searchQuery)
  }, [searchQuery])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSearchQuery(localQuery)
    if (onSearch) {
      onSearch(localQuery)
    }
  }

  const handleClear = () => {
    setLocalQuery('')
    clearSearch()
    if (onSearch) {
      onSearch('')
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalQuery(e.target.value)
  }

  return (
    <form onSubmit={handleSubmit} className="relative">
      <div className="relative">
        <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-red-500" />
        <input
          type="text"
          value={localQuery}
          onChange={handleInputChange}
          placeholder={placeholder}
          className="w-full pl-10 pr-10 py-2 input-dark"
        />
        {localQuery && showClear && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 text-red-500 hover:text-red-400"
          >
            <XIcon className="h-4 w-4" />
          </button>
        )}
      </div>
    </form>
  )
}
