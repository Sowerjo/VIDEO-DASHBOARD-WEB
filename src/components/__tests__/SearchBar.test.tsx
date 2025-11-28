import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import SearchBar from '../SearchBar'

describe('SearchBar', () => {
  it('renderiza e envia consulta ao onSearch', () => {
    const onSearch = vi.fn()
    render(<SearchBar placeholder="Buscar vídeos..." onSearch={onSearch} />)

    const input = screen.getByPlaceholderText('Buscar vídeos...') as HTMLInputElement
    fireEvent.change(input, { target: { value: 'react' } })

    fireEvent.submit(input.closest('form')!)

    expect(onSearch).toHaveBeenCalledWith('react')
  })

  it('limpa a busca quando clicar em limpar', () => {
    const onSearch = vi.fn()
    render(<SearchBar placeholder="Buscar vídeos..." onSearch={onSearch} />)

    const input = screen.getByPlaceholderText('Buscar vídeos...') as HTMLInputElement
    fireEvent.change(input, { target: { value: 'test' } })

    const clearButton = screen.getByRole('button')
    fireEvent.click(clearButton)

    expect(onSearch).toHaveBeenCalledWith('')
    expect(input.value).toBe('')
  })
})
