import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuthStore } from '../stores/authStore'
import { getYouTubeId } from '../lib/youtube'
import { Category, Playlist } from '../types'
import { XIcon, LoaderIcon, CheckIcon } from 'lucide-react'

interface ImportCsvModalProps {
  isOpen: boolean
  onClose: () => void
}

interface ParsedVideoItem {
  url: string
  id: string | null
  title: string
  author: string
  thumbnail_url: string
  selected: boolean
}

export default function ImportCsvModal({ isOpen, onClose }: ImportCsvModalProps) {
  const { user } = useAuthStore()
  const [loading, setLoading] = useState(false)
  const [parsing, setParsing] = useState(false)
  const [items, setItems] = useState<ParsedVideoItem[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [playlists, setPlaylists] = useState<Playlist[]>([])
  const [playlistMap, setPlaylistMap] = useState<Map<string, Playlist>>(new Map())
  const [playlistOptions, setPlaylistOptions] = useState<{ id: string, label: string }[]>([])
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedPlaylist, setSelectedPlaylist] = useState('')
  const [resultMessage, setResultMessage] = useState('')
  const selectedCount = items.filter(i => i.selected).length

  useEffect(() => {
    if (!isOpen) return
    loadCategoriesAndPlaylists()
    setItems([])
    setSelectedCategory('')
    setSelectedPlaylist('')
    setResultMessage('')
  }, [isOpen])

  const loadCategoriesAndPlaylists = async () => {
    try {
      const [{ data: categoriesData }, { data: playlistsData }] = await Promise.all([
        supabase.from('categories').select('*').order('order_index'),
        supabase.from('playlists').select('*').order('order_index')
      ])
      if (categoriesData) setCategories(categoriesData)
      if (playlistsData) {
        setPlaylists(playlistsData)
        const map = new Map<string, Playlist>()
        playlistsData.forEach(p => map.set(p.id, p))
        setPlaylistMap(map)
        const byParent = new Map<string, Playlist[]>()
        playlistsData.forEach(p => {
          const key = p.parent_id || '__root__'
          const arr = byParent.get(key) || []
          arr.push(p)
          byParent.set(key, arr)
        })
        const sortByOrder = (arr: Playlist[]) => arr.slice().sort((a,b)=> (a.order_index||0) - (b.order_index||0))
        const result: { id: string, label: string }[] = []
        const getPath = (id: string) => {
          const chain: string[] = []
          let current: string | null = id
          let guard = 0
          while (current && guard < 20) {
            const p = map.get(current)
            if (!p) break
            chain.push(p.name)
            current = p.parent_id
            guard++
          }
          return chain.reverse().join(' > ')
        }
        const traverse = (parentId: string | null, level: number) => {
          const key = parentId || '__root__'
          const children = sortByOrder(byParent.get(key) || [])
          children.forEach(child => {
            const pathLabel = getPath(child.id)
            result.push({ id: child.id, label: pathLabel })
            traverse(child.id, level + 1)
          })
        }
        traverse(null, 0)
        setPlaylistOptions(result)
      }
    } catch (error) {
      console.error('Error loading categories and playlists:', error)
    }
  }

  const parseCsv = async (file: File) => {
    setParsing(true)
    setItems([])
    const text = await file.text()
    const lines = text.split(/\r?\n/).map(l => l.trim()).filter(l => l)
    const unique = Array.from(new Set(lines))
    const initial: ParsedVideoItem[] = unique.map(url => {
      const id = getYouTubeId(url)
      const thumb = id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : ''
      return { url, id, title: url, author: '', thumbnail_url: thumb, selected: true }
    })
    setItems(initial)
    await fetchMetadata(initial)
    setParsing(false)
  }

  const fetchMetadata = async (list: ParsedVideoItem[]) => {
    const updated = await Promise.all(list.map(async (item) => {
      try {
        const res = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(item.url)}&format=json`)
        if (!res.ok) return item
        const data = await res.json()
        return {
          ...item,
          title: data.title || item.title,
          author: data.author_name || item.author,
          thumbnail_url: item.id ? `https://img.youtube.com/vi/${item.id}/maxresdefault.jpg` : item.thumbnail_url
        }
      } catch {
        return item
      }
    }))
    setItems(updated)
  }

  const toggleSelect = (idx: number) => {
    setItems(prev => prev.map((it, i) => i === idx ? { ...it, selected: !it.selected } : it))
  }

  const importSelected = async () => {
    if (!user) return
    const selected = items.filter(i => i.selected && i.id)
    if (!selectedCategory || !selectedPlaylist) {
      setResultMessage('Escolha uma categoria e uma playlist de destino.')
      return
    }
    if (selected.length === 0) {
      setResultMessage('Nenhum vídeo selecionado')
      return
    }
    setLoading(true)
    try {
      const rows = selected.map(i => ({
        user_id: user.id,
        youtube_url: i.url,
        title: i.title,
        description: i.author ? `Por ${i.author}` : '',
        category_id: selectedCategory || null,
        playlist_id: selectedPlaylist || null,
        thumbnail_url: i.thumbnail_url,
        duration: null
      }))
      const { error } = await supabase.from('videos').insert(rows)
      if (error) throw error
      setResultMessage(`${rows.length} vídeo(s) importado(s) com sucesso`)
      onClose()
    } catch (err: any) {
      setResultMessage(`Erro ao importar: ${err.message || 'Falha'}`)
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4">
      <div className="bg-black rounded-lg border border-black max-w-6xl w-full max-h-full overflow-hidden text-white">
        <div className="flex items-center justify-between p-4 border-b border-black">
          <h2 className="text-lg font-semibold">Importar CSV de Vídeos</h2>
          <button onClick={onClose} className="p-2 text-red-500 hover:text-red-400 rounded-full hover:bg-neutral-900">
            <XIcon className="h-5 w-5" />
          </button>
        </div>
        <div className="p-4 space-y-4 overflow-y-auto max-h-[70vh]">
          <div className="flex items-center gap-3">
            <input type="file" accept=".csv,text/csv" onChange={(e) => { const f = e.target.files?.[0]; if (f) parseCsv(f) }} className="text-sm" />
            {parsing && (
              <span className="flex items-center text-sm text-gray-300">
                <LoaderIcon className="h-4 w-4 mr-1 animate-spin" />
                Lendo CSV...
              </span>
            )}
          </div>
          {items.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="text-sm">Selecionados: {selectedCount} de {items.length}</div>
                <div className="flex gap-2">
                  <button onClick={() => setItems(prev => prev.map(i => ({ ...i, selected: true })))} className="px-2 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-700">Selecionar todos</button>
                  <button onClick={() => setItems(prev => prev.map(i => ({ ...i, selected: false })))} className="px-2 py-1 text-sm border border-black rounded text-white hover:bg-neutral-900">Limpar</button>
                </div>
              </div>
              {items.map((item, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => toggleSelect(idx)}
                  className={`w-full text-left rounded-lg border px-3 py-2 flex items-center gap-3 ${item.selected ? 'border-green-600 bg-black/40' : 'border-neutral-700'} hover:bg-neutral-900`}
                >
                  <div className="w-20 h-12 bg-neutral-800 rounded overflow-hidden flex-shrink-0">
                    {item.thumbnail_url ? (
                      <img src={item.thumbnail_url} alt={item.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs">Sem preview</div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{item.title}</div>
                    {item.author && <div className="text-xs text-gray-300 truncate">{item.author}</div>}
                    <div className="mt-1 text-xs break-all text-gray-400">{item.url}</div>
                  </div>
                  <div className={`p-1 rounded ${item.selected ? 'text-green-500' : 'text-white'}`}>
                    <CheckIcon className="h-4 w-4" />
                  </div>
                </button>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Categoria</label>
              <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)} className="w-full px-3 py-2 input-dark">
                <option value="">Selecione uma categoria</option>
                {categories.map(c => (<option key={c.id} value={c.id}>{c.name}</option>))}
              </select>
              {!selectedCategory && <p className="mt-1 text-xs text-red-500">Obrigatório</p>}
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Playlist (destino)</label>
              <select value={selectedPlaylist} onChange={(e) => setSelectedPlaylist(e.target.value)} className="w-full px-3 py-2 input-dark">
                <option value="">Selecione uma playlist</option>
                {playlistOptions.map(opt => (<option key={opt.id} value={opt.id}>{opt.label}</option>))}
              </select>
              {!selectedPlaylist && <p className="mt-1 text-xs text-red-500">Obrigatório</p>}
            </div>
          </div>

          {resultMessage && <div className="text-sm">{resultMessage}</div>}

          <div className="flex justify-end gap-3">
            <button onClick={onClose} className="px-4 py-2 border border-black rounded-md text-white hover:bg-neutral-900">Fechar</button>
            <button disabled={loading || items.length === 0 || !selectedCategory || !selectedPlaylist || selectedCount === 0} onClick={importSelected} className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50">Importar Selecionados</button>
          </div>
        </div>
      </div>
    </div>
  )
}
