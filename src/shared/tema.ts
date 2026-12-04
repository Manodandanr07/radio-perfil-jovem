import { useSyncExternalStore } from 'react'

export type Tema = 'escuro' | 'claro'
const CHAVE = 'rpj-tema'
const ouvintes = new Set<() => void>()
let atual: Tema = (localStorage.getItem(CHAVE) as Tema) || 'escuro'

function aplicar(t: Tema) {
  document.documentElement.classList.toggle('dark', t === 'escuro')
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'escuro' ? '#0A0A0A' : '#F6F4F1')
}
aplicar(atual)

function definir(t: Tema) {
  atual = t
  localStorage.setItem(CHAVE, t)
  aplicar(t)
  ouvintes.forEach((f) => f())
}
window.addEventListener('storage', (e) => { if (e.key === CHAVE && e.newValue) { atual = e.newValue as Tema; aplicar(atual); ouvintes.forEach((f) => f()) } })

/** Tema claro/escuro compartilhado por todo o app (e entre abas). */
export function useTema() {
  const tema = useSyncExternalStore((f) => { ouvintes.add(f); return () => ouvintes.delete(f) }, () => atual)
  return { tema, alternar: () => definir(atual === 'escuro' ? 'claro' : 'escuro') }
}
