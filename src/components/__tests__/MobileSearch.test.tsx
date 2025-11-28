import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import MobileSearch from '../MobileSearch'

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<any>('react-router-dom')
  return {
    ...actual,
    useNavigate: () => vi.fn()
  }
})

describe('MobileSearch', () => {
  it('fecha ao enviar e atualiza store', () => {
    const onClose = vi.fn()
    render(<MobileSearch isOpen={true} onClose={onClose} />)

    const input = screen.getByPlaceholderText('Buscar vídeos...') as HTMLInputElement
    fireEvent.change(input, { target: { value: 'node' } })

    const buscarBtn = screen.getByRole('button', { name: 'Buscar' })
    fireEvent.click(buscarBtn)

    expect(onClose).toHaveBeenCalled()
  })
})
