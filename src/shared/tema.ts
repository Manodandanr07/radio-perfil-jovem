import { useSyncExternalStore } from 'react'

export type Tema = 'escuro' | 'claro'
/** Preferência da pessoa. "auto" = claro de dia, escuro das 18h às 6h. */
export type PreferenciaTema = 'auto' | Tema

const CHAVE = 'rpj-tema-pref'
const ouvintes = new Set<() => void>()

const ehNoite = (d = new Date()) => d.getHours() >= 18 || d.getHours() < 6
let preferencia: PreferenciaTema = (localStorage.getItem(CHAVE) as PreferenciaTema) || 'auto'
let forcado: Tema | null = null // telão força o escuro
const resolver = (): Tema => forcado ?? (preferencia === 'auto' ? (ehNoite() ? 'escuro' : 'claro') : preferencia)
let atual: Tema = resolver()
let estado = { tema: atual, preferencia }

function aplicar() {
  atual = resolver()
  estado = { tema: atual, preferencia }
  document.documentElement.classList.toggle('dark', atual === 'escuro')
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', atual === 'escuro' ? '#0B0B0C' : '#F7F5F2')
  ouvintes.forEach((f) => f())
}
aplicar()
// No modo automático, troca sozinho quando der 18h (e volta às 6h).
setInterval(() => { if (preferencia === 'auto' && resolver() !== atual) aplicar() }, 60_000)

function definir(p: PreferenciaTema) {
  preferencia = p
  localStorage.setItem(CHAVE, p)
  aplicar()
}
window.addEventListener('storage', (e) => { if (e.key === CHAVE && e.newValue) { preferencia = e.newValue as PreferenciaTema; aplicar() } })

/** Força um tema (ex.: telão sempre escuro). */
export function forcarTema(t: Tema | null) { forcado = t; aplicar() }

/** Tema compartilhado por todo o app (e entre abas). */
export function useTema() {
  const e = useSyncExternalStore((f) => { ouvintes.add(f); return () => ouvintes.delete(f) }, () => estado)
  return {
    tema: e.tema,
    preferencia: e.preferencia,
    definir,
    /** Botão rápido do topo: troca para o oposto do que está na tela. */
    alternar: () => definir(e.tema === 'escuro' ? 'claro' : 'escuro'),
  }
}
