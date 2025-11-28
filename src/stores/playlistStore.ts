import { create } from 'zustand'
import { supabase } from '../lib/supabase'
import { Playlist } from '../types'

interface PlaylistStore {
  playlists: Playlist[]
  nestedPlaylists: NestedPlaylist[]
  isLoading: boolean
  loadPlaylists: () => Promise<void>
  buildNestedStructure: () => void
  movePlaylist: (playlistId: string, newParentId: string | null, newOrder: number) => Promise<void>
  addPlaylist: (playlist: Playlist) => void
  updatePlaylist: (playlistId: string, updates: Partial<Playlist>) => void
  deletePlaylist: (playlistId: string) => void
}

export interface NestedPlaylist extends Playlist {
  children: NestedPlaylist[]
  level: number
}

export const usePlaylistStore = create<PlaylistStore>((set, get) => ({
  playlists: [],
  nestedPlaylists: [],
  isLoading: false,

  loadPlaylists: async () => {
    set({ isLoading: true })
    try {
      const { data, error } = await supabase
        .from('playlists')
        .select('*')
        .order('order_index')

      if (error) throw error
      if (data) {
        set({ playlists: data })
        get().buildNestedStructure()
      }
    } catch (error) {
      console.error('Error loading playlists:', error)
    } finally {
      set({ isLoading: false })
    }
  },

  buildNestedStructure: () => {
    const { playlists } = get()
    const playlistMap = new Map<string, NestedPlaylist>()
    const rootPlaylists: NestedPlaylist[] = []

    // Create nested playlist objects
    playlists.forEach(playlist => {
      playlistMap.set(playlist.id, {
        ...playlist,
        children: [],
        level: 0
      })
    })

    // Build hierarchy (parents may come later, so don't rely on parent level yet)
    playlists.forEach(playlist => {
      const nestedPlaylist = playlistMap.get(playlist.id)!
      const parentId = playlist.parent_id
      if (parentId) {
        const parent = playlistMap.get(parentId)
        if (parent) {
          parent.children.push(nestedPlaylist)
        } else {
          // Missing parent in local list – treat as root to avoid dropping the item
          rootPlaylists.push(nestedPlaylist)
        }
      } else {
        rootPlaylists.push(nestedPlaylist)
      }
    })

    // Assign correct levels via DFS
    const assignLevels = (node: NestedPlaylist, level: number) => {
      node.level = level
      // Sort children before descending
      node.children = node.children.sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0))
      node.children.forEach(child => assignLevels(child, level + 1))
    }

    const sortedRoots = rootPlaylists.sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0))
    sortedRoots.forEach(root => assignLevels(root, 0))

    set({ nestedPlaylists: sortedRoots })
  },

  movePlaylist: async (playlistId: string, newParentId: string | null, newOrder: number) => {
    try {
      const { error } = await supabase
        .from('playlists')
        .update({ 
          parent_id: newParentId,
          order_index: newOrder
        })
        .eq('id', playlistId)

      if (error) throw error

      // Update local state
      const { playlists } = get()
      let updatedPlaylists = playlists.map(p => 
        p.id === playlistId 
          ? { ...p, parent_id: newParentId, order_index: newOrder }
          : p
      )
      // Resequence order_index among siblings for consistent ordering
      const siblings = updatedPlaylists
        .filter(p => p.parent_id === newParentId)
        .sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0))
      const resequenced = siblings.map((p, idx) => ({ ...p, order_index: idx }))
      // Persist resequencing (best-effort)
      await Promise.all(resequenced.map(async (p, idx) => {
        if (p.order_index !== idx) {
          await supabase.from('playlists').update({ order_index: idx }).eq('id', p.id)
        }
      }))
      // Merge resequenced back
      updatedPlaylists = updatedPlaylists.map(p => {
        const changed = resequenced.find(s => s.id === p.id)
        return changed ? { ...p, order_index: changed.order_index } : p
      })
      set({ playlists: updatedPlaylists })
      get().buildNestedStructure()
    } catch (error) {
      console.error('Error moving playlist:', error)
      throw error
    }
  },

  addPlaylist: (playlist: Playlist) => {
    const { playlists } = get()
    set({ playlists: [...playlists, playlist] })
    get().buildNestedStructure()
  },

  updatePlaylist: (playlistId: string, updates: Partial<Playlist>) => {
    const { playlists } = get()
    const updatedPlaylists = playlists.map(p => 
      p.id === playlistId ? { ...p, ...updates } : p
    )
    set({ playlists: updatedPlaylists })
    get().buildNestedStructure()
  },

  deletePlaylist: (playlistId: string) => {
    const { playlists } = get()
    const filteredPlaylists = playlists.filter(p => p.id !== playlistId)
    set({ playlists: filteredPlaylists })
    get().buildNestedStructure()
  }
}))
