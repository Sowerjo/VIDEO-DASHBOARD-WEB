import { useState, useEffect } from 'react'

export default function ResponsiveTest() {
  const [viewport, setViewport] = useState({ width: 0, height: 0 })
  const [isMobile, setIsMobile] = useState(false)
  const [isTablet, setIsTablet] = useState(false)
  const [isDesktop, setIsDesktop] = useState(false)

  useEffect(() => {
    const updateViewport = () => {
      const width = window.innerWidth
      const height = window.innerHeight
      
      setViewport({ width, height })
      setIsMobile(width < 640)
      setIsTablet(width >= 640 && width < 1024)
      setIsDesktop(width >= 1024)
    }

    updateViewport()
    window.addEventListener('resize', updateViewport)
    
    return () => window.removeEventListener('resize', updateViewport)
  }, [])

  return (
    <div className="fixed bottom-4 right-4 bg-black text-white p-3 rounded-lg text-xs font-mono z-50">
      <div className="mb-1">
        <span className="font-bold">Viewport:</span> {viewport.width}px × {viewport.height}px
      </div>
      <div className="flex gap-2">
        <span className={`px-2 py-1 rounded ${isMobile ? 'bg-red-500' : 'bg-gray-600'}`}>
          Mobile
        </span>
        <span className={`px-2 py-1 rounded ${isTablet ? 'bg-yellow-500' : 'bg-gray-600'}`}>
          Tablet
        </span>
        <span className={`px-2 py-1 rounded ${isDesktop ? 'bg-green-500' : 'bg-gray-600'}`}>
          Desktop
        </span>
      </div>
    </div>
  )
}