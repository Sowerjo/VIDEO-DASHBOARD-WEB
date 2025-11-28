import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import { supabase } from './lib/supabase'
import { useAuthStore } from './stores/authStore'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import Register from './pages/Register'
import AddVideo from './pages/AddVideo'
import Categories from './pages/Categories'
import Playlists from './pages/Playlists'

function App() {
  const { user, isAuthenticated, setUser, setLoading } = useAuthStore()

  useEffect(() => {
    // Check for existing session
    const checkSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (session?.user) {
          setUser({
            id: session.user.id,
            email: session.user.email!,
            name: session.user.user_metadata?.name || null,
            created_at: session.user.created_at,
            updated_at: session.user.updated_at || session.user.created_at
          })
        }
      } catch (error) {
        console.error('Session check error:', error)
      } finally {
        setLoading(false)
      }
    }

    checkSession()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        setUser({
          id: session.user.id,
          email: session.user.email!,
          name: session.user.user_metadata?.name || null,
          created_at: session.user.created_at,
          updated_at: session.user.updated_at || session.user.created_at
        })
      } else {
        setUser(null)
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [setUser, setLoading])

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/auth/login" element={!isAuthenticated ? <Login /> : <Navigate to="/" replace />} />
        <Route path="/auth/register" element={!isAuthenticated ? <Register /> : <Navigate to="/" replace />} />
        <Route path="/" element={isAuthenticated ? <Layout /> : <Navigate to="/auth/login" replace />}>
          <Route index element={<Dashboard />} />
          <Route path="video/add" element={<AddVideo />} />
          <Route path="categories" element={<Categories />} />
          <Route path="playlists" element={<Playlists />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App