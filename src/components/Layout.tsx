import { useState, useEffect } from 'react'
import { Outlet, useNavigate, Link, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuthStore } from '../stores/authStore'
import { useSearchStore } from '../stores/searchStore'
import { User, Video, Category, Playlist } from '../types'
import MobileSearch from './MobileSearch'
import ImportCsvModal from './ImportCsvModal'
import { 
  HomeIcon, 
  PlusIcon, 
  FolderIcon, 
  PlayIcon, 
  UserIcon,
  LogOutIcon,
  SearchIcon,
  MenuIcon,
  XIcon
} from 'lucide-react'

export default function Layout() {
  const navigate = useNavigate()
  const [currentParams] = useSearchParams()
  const { user, isAuthenticated, setUser, logout } = useAuthStore()
  const { setSearchQuery } = useSearchStore()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)
  const [importCsvOpen, setImportCsvOpen] = useState(false)
  const [searchQuery, setLocalSearchQuery] = useState('')
  const [categories, setCategories] = useState<Category[]>([])
  const [playlists, setPlaylists] = useState<Playlist[]>([])
  const [videos, setVideos] = useState<Video[]>([])

  useEffect(() => {
    checkAuth()
    if (isAuthenticated) {
      loadDashboardData()
    }
  }, [isAuthenticated])

  const checkAuth = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (session?.user) {
        const userData: User = {
          id: session.user.id,
          email: session.user.email!,
          name: session.user.user_metadata?.name || null,
          created_at: session.user.created_at,
          updated_at: session.user.updated_at || session.user.created_at
        }
        setUser(userData)
      } else {
        setUser(null)
        navigate('/auth/login')
      }
    } catch (error) {
      console.error('Auth check error:', error)
      setUser(null)
      navigate('/auth/login')
    }
  }

  const loadDashboardData = async () => {
    try {
      // Load categories
      const { data: categoriesData } = await supabase
        .from('categories')
        .select('*')
        .order('order_index')
      
      if (categoriesData) setCategories(categoriesData)

      // Load root playlists (no parent)
      const { data: playlistsData } = await supabase
        .from('playlists')
        .select('*')
        .is('parent_id', null)
        .order('order_index')
      
      if (playlistsData) setPlaylists(playlistsData)

      // Load recent videos
      const { data: videosData } = await supabase
        .from('videos')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10)
      
      if (videosData) setVideos(videosData)
    } catch (error) {
      console.error('Error loading dashboard data:', error)
    }
  }

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut()
      logout()
      navigate('/auth/login')
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setSearchQuery(searchQuery)
    const q = searchQuery.trim()
    const playlist = currentParams.get('playlist')
    const category = currentParams.get('category')
    if (q) {
      const params = new URLSearchParams()
      params.set('search', q)
      if (playlist) params.set('playlist', playlist)
      if (category) params.set('category', category)
      navigate(`/?${params.toString()}`)
    } else {
      if (playlist || category) {
        const params = new URLSearchParams()
        if (playlist) params.set('playlist', playlist)
        if (category) params.set('category', category)
        navigate(`/?${params.toString()}`)
      } else {
        navigate('/')
      }
    }
  }

  if (!isAuthenticated) {
    return null // Will be redirected by checkAuth
  }

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <header className="bg-black shadow-sm border-b border-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center flex-1">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden p-2 rounded-md text-red-500 hover:text-red-400 hover:bg-neutral-900"
              >
                {sidebarOpen ? <XIcon className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
              </button>
              <Link to="/" className="ml-2 lg:ml-0 flex items-center flex-shrink-0">
                <PlayIcon className="h-8 w-8 text-red-600" />
                <span className="ml-2 text-xl font-bold text-white hidden sm:block">Video Dashboard</span>
              </Link>
            </div>
            
            <div className="flex-1 max-w-lg mx-4 hidden md:block">
              <form onSubmit={handleSearch} className="relative">
                <input
                  type="text"
                  placeholder="Buscar vídeos, playlists..."
                  value={searchQuery}
                  onChange={(e) => setLocalSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 input-dark"
                />
                <SearchIcon className="absolute left-3 top-2.5 h-5 w-5 text-red-500" />
              </form>
            </div>
            
            {/* Mobile search button */}
            <button
              onClick={() => setMobileSearchOpen(true)}
              className="md:hidden p-2 rounded-md text-red-500 hover:text-red-400 hover:bg-neutral-900"
            >
              <SearchIcon className="h-5 w-5" />
            </button>

            <div className="flex items-center space-x-2 sm:space-x-4">
              <Link
                to="/video/add"
                className="flex items-center px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm sm:px-4 neon-red"
              >
                <PlusIcon className="h-4 w-4 sm:h-5 sm:w-5 mr-1 sm:mr-2" />
                <span className="hidden sm:inline">Adicionar</span>
                <span className="sm:hidden">+</span>
              </Link>
              <button
                onClick={() => setImportCsvOpen(true)}
                className="flex items-center px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm sm:px-4 neon-red"
              >
                Importar CSV
              </button>
              
              <div className="relative group">
                <button className="flex items-center space-x-2 p-2 rounded-lg hover:bg-neutral-900">
                  <UserIcon className="h-6 w-6 text-white" />
                  <span className="hidden sm:block text-sm text-white">{user?.name || user?.email}</span>
                </button>
                
                <div className="absolute right-0 mt-2 w-48 bg-black rounded-md shadow-lg py-1 z-10 hidden group-hover:block border border-black">
                  <Link
                    to="/profile"
                    className="block px-4 py-2 text-sm text-white hover:bg-neutral-900"
                  >
                    <UserIcon className="h-4 w-4 mr-2 inline" />
                    Perfil
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="block w-full text-left px-4 py-2 text-sm text-white hover:bg-neutral-900"
                  >
                    <LogOutIcon className="h-4 w-4 mr-2 inline" />
                    Sair
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Mobile Sidebar Overlay */}
        {sidebarOpen && (
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
        
        {/* Sidebar */}
        <aside className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 fixed lg:relative inset-y-0 left-0 z-50 w-64 bg-black shadow-sm border-r border-black min-h-screen transition-transform duration-300 ease-in-out`}>
          {/* Mobile close button */}
          <div className="lg:hidden flex justify-end p-4">
            <button
              onClick={() => setSidebarOpen(false)}
              className="p-2 rounded-md text-red-500 hover:text-red-400 hover:bg-neutral-900"
            >
              <XIcon className="h-6 w-6" />
            </button>
          </div>
          
          <nav className="mt-5 px-2">
            <Link
              to="/"
              className="group flex items-center px-2 py-2 text-base font-medium rounded-md text-white bg-neutral-900"
            >
              <HomeIcon className="mr-3 h-6 w-6 text-red-500" />
              Dashboard
            </Link>

            <div className="mt-8">
              <h3 className="px-3 text-xs font-semibold text-red-500 uppercase tracking-wider">
                Categorias
              </h3>
              <div className="mt-2 space-y-1">
                {categories.map((category) => (
                  <Link
                    key={category.id}
                    to={`/?category=${category.id}`}
                    className="group flex items-center px-3 py-2 text-sm font-medium text-white rounded-md hover:bg-neutral-900"
                  >
                    <div 
                      className="w-3 h-3 rounded-full mr-3"
                      style={{ backgroundColor: category.color }}
                    />
                    {category.name}
                  </Link>
                ))}
                <Link
                  to="/categories"
                  className="group flex items-center px-3 py-2 text-sm font-medium text-red-500 rounded-md hover:bg-neutral-900"
                >
                  <PlusIcon className="mr-3 h-4 w-4" />
                  Gerenciar categorias
                </Link>
              </div>
            </div>

            <div className="mt-8">
              <h3 className="px-3 text-xs font-semibold text-red-500 uppercase tracking-wider">
                Playlists
              </h3>
              <div className="mt-2 space-y-1">
                {playlists.map((playlist) => (
                  <Link
                    key={playlist.id}
                    to={`/?playlist=${playlist.id}`}
                    className="group flex items-center px-3 py-2 text-sm font-medium text-white rounded-md hover:bg-neutral-900"
                  >
                    <FolderIcon className="mr-3 h-4 w-4 text-gray-400" />
                    {playlist.name}
                  </Link>
                ))}
                <Link
                  to="/playlists"
                  className="group flex items-center px-3 py-2 text-sm font-medium text-red-500 rounded-md hover:bg-neutral-900"
                >
                  <PlusIcon className="mr-3 h-4 w-4" />
                  Gerenciar playlists
                </Link>
              </div>
            </div>
          </nav>
        </aside>

        {/* Main content */}
        <main className="flex-1 p-6 bg-black">
          <Outlet context={{ categories, playlists, videos, loadDashboardData }} />
        </main>
      </div>
      
      
      
      {/* Mobile Search Modal */}
      <MobileSearch 
        isOpen={mobileSearchOpen} 
        onClose={() => setMobileSearchOpen(false)} 
      />
      <ImportCsvModal isOpen={importCsvOpen} onClose={() => setImportCsvOpen(false)} />
    </div>
  )
}
