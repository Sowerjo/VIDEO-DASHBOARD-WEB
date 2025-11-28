import { create } from 'zustand'
import { Video, VideoWithRelations } from '../types'

interface SearchStore {
  searchQuery: string
  searchResults: Video[] | VideoWithRelations[]
  isSearching: boolean
  setSearchQuery: (query: string) => void
  searchVideos: (videos: Video[] | VideoWithRelations[], query: string) => void
  clearSearch: () => void
}

export const useSearchStore = create<SearchStore>((set) => ({
  searchQuery: '',
  searchResults: [],
  isSearching: false,

  setSearchQuery: (query: string) => {
    set({ searchQuery: query })
  },

  searchVideos: (videos: Video[] | VideoWithRelations[], query: string) => {
    if (!query.trim()) {
      set({ searchResults: [], isSearching: false, searchQuery: '' })
      return
    }

    set({ isSearching: true, searchQuery: query })

    const lowercaseQuery = query.toLowerCase()
    const results = videos.filter(video => {
      // Search in title
      if (video.title.toLowerCase().includes(lowercaseQuery)) {
        return true
      }
      
      // Search in description
      if (video.description && video.description.toLowerCase().includes(lowercaseQuery)) {
        return true
      }
      
      // Search in category name if available
      if ('categories' in video && video.categories) {
        const category = video.categories as any
        if (category.name && category.name.toLowerCase().includes(lowercaseQuery)) {
          return true
        }
      }
      
      // Search in playlist name if available
      if ('playlists' in video && video.playlists) {
        const playlist = video.playlists as any
        if (playlist.name && playlist.name.toLowerCase().includes(lowercaseQuery)) {
          return true
        }
      }
      
      return false
    })

    set({ searchResults: results, isSearching: false })
  },

  clearSearch: () => {
    set({ searchQuery: '', searchResults: [], isSearching: false })
  }
}))