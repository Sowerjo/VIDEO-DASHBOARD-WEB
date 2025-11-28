export interface Video {
  id: string
  user_id: string
  category_id: string | null
  playlist_id: string | null
  youtube_url: string
  title: string
  description: string | null
  thumbnail_url: string | null
  duration: number | null
  created_at: string
  updated_at: string
}

export interface VideoWithRelations extends Video {
  categories?: Category
  playlists?: Playlist
}

export interface Category {
  id: string
  user_id: string
  name: string
  color: string
  icon: string
  order_index: number
  created_at: string
}

export interface Playlist {
  id: string
  user_id: string
  parent_id: string | null
  name: string
  color: string
  icon: string
  order_index: number
  cover_url?: string | null
  created_at: string
  updated_at: string
}

export interface User {
  id: string
  email: string
  name: string | null
  created_at: string
  updated_at: string
}
