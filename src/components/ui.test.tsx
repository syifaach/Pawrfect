import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { FilterTabs, Meter, SearchField, Switch } from './ui'

it('FilterTabs menandai pilihan aktif dan mengirim pilihan baru', async () => {
  const onChange = vi.fn()
  render(<FilterTabs label="Filter" value="a" onChange={onChange} options={[{ value: 'a', label: 'Satu', count: 0 }, { value: 'b', label: 'Dua' }]} />)
  expect(screen.getByRole('button', { name: 'Satu (0)' })).toHaveAttribute('aria-pressed', 'true')
  await userEvent.click(screen.getByRole('button', { name: 'Dua' }))
  expect(onChange).toHaveBeenCalledWith('b')
})

it('Switch membalik nilainya dan diam saat dinonaktifkan', async () => {
  const onChange = vi.fn()
  const { rerender } = render(<Switch label="Food" checked onChange={onChange} />)
  await userEvent.click(screen.getByRole('switch', { name: 'Food' }))
  expect(onChange).toHaveBeenCalledExactlyOnceWith(false)
  rerender(<Switch label="Food" checked disabled onChange={onChange} />)
  await userEvent.click(screen.getByRole('switch', { name: 'Food' }))
  expect(onChange).toHaveBeenCalledTimes(1)
})

it('SearchField mengirim teks yang diketik', async () => {
  const onChange = vi.fn()
  render(<SearchField label="Cari" placeholder="Cari" value="" onChange={onChange} />)
  await userEvent.type(screen.getByRole('searchbox', { name: 'Cari' }), 'M')
  expect(onChange).toHaveBeenCalledWith('M')
})

it('Meter memberi tahu nilainya ke pembaca layar', () => {
  render(<Meter label="Sisa stok" percent={40} />)
  expect(screen.getByRole('progressbar', { name: 'Sisa stok' })).toHaveAttribute('aria-valuenow', '40')
})
