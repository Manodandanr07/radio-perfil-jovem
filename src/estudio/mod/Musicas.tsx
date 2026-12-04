import { useMemo, useState } from 'react'
import { Check, Play, Search, Trash2, Upload, X } from 'lucide-react'
import { api } from '../../shared/backend'
import { useAssinar } from '../../shared/hooks'
import type { Musica, Pedido } from '../../shared/tipos'
import { haQuanto } from '../../shared/util'
import { Abas, Bloco, confirmar } from '../ui'

export function ModMusicas({ pedidos }: { pedidos: Pedido[] }) {
  const [aba, setAba] = useState<'pedidos' | 'catalogo'>('pedidos')
  return (
    <div className="flex flex-col gap-4">
      <Abas valor={aba} onChange={setAba} opcoes={[['pedidos', 'Pedidos e fila'], ['catalogo', 'Catálogo da rádio']]} />
      {aba === 'pedidos' ? <Pedidos pedidos={pedidos} /> : <Catalogo />}
    </div>
  )
}

function Pedidos({ pedidos }: { pedidos: Pedido[] }) {
  const pendentes = pedidos.filter((p) => p.status === 'pendente')
  const fila = pedidos.filter((p) => p.status === 'aprovado').sort((a, b) => b.votos - a.votos)
  const set = (p: Pedido, status: Pedido['status']) => api.atualizarPedido(p.id, { status })
  async function tocar(p: Pedido) {
    await set(p, 'tocou')
    await api.salvarConfig({ tocandoAgora: { titulo: p.titulo, artista: p.artista, desde: Date.now() } })
  }
  const Linha = ({ p, children }: { p: Pedido; children: React.ReactNode }) => (
    <li className="flex flex-wrap items-center gap-3 px-4 py-3">
      <div className="min-w-0 flex-1">
        <b className="block truncate">{p.titulo} <span className="font-normal text-suave">· {p.artista || 'sem artista'}</span></b>
        <span className="block truncate text-xs text-suave">
          {p.votos} pedidos · {p.nome}{p.clube && ` (${p.clube})`} · {haQuanto(p.criadoEm)}{!p.musicaId && ' · fora do catálogo'}
        </span>
        {p.dedicatoria && <span className="mt-1 block text-sm">“{p.dedicatoria}”</span>}
      </div>
      <div className="flex gap-2">{children}</div>
    </li>
  )
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <Bloco titulo={`Para aprovar (${pendentes.length})`}>
        {!pendentes.length ? <p className="text-suave">Nenhum pedido novo.</p> : (
          <ul className="-mx-5 divide-y divide-linha">
            {pendentes.map((p) => (
              <Linha key={p.id} p={p}>
                <button onClick={() => set(p, 'aprovado')} className="btn bg-emerald-600 px-3 py-2 text-sm text-white" aria-label="Aprovar"><Check size={16} /></button>
                <button onClick={() => set(p, 'recusado')} className="btn-fantasma px-3 py-2 text-sm" aria-label="Recusar"><X size={16} /></button>
              </Linha>
            ))}
          </ul>
        )}
      </Bloco>
      <Bloco titulo={`Fila (${fila.length})`}>
        {!fila.length ? <p className="text-suave">Fila vazia.</p> : (
          <ul className="-mx-5 divide-y divide-linha">
            {fila.map((p) => (
              <Linha key={p.id} p={p}>
                <button onClick={() => tocar(p)} className="btn-primario px-3 py-2 text-sm"><Play size={15} /> Tocou</button>
                <button onClick={() => set(p, 'recusado')} className="btn-fantasma px-3 py-2 text-sm" aria-label="Remover da fila"><X size={16} /></button>
              </Linha>
            ))}
          </ul>
        )}
      </Bloco>
    </div>
  )
}

function Catalogo() {
  const catalogo = useAssinar<Musica[]>((cb) => api.observarCatalogo(cb), [], [])
  const [busca, setBusca] = useState('')
  const [texto, setTexto] = useState('')
  const [msg, setMsg] = useState('')
  const lista = useMemo(() => {
    const q = busca.toLowerCase()
    return catalogo.filter((m) => `${m.titulo} ${m.artista}`.toLowerCase().includes(q))
  }, [catalogo, busca])

  function interpretar(t: string): Omit<Musica, 'id'>[] {
    return t.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => {
      const partes = l.includes(';') ? l.split(';') : l.includes('\t') ? l.split('\t') : l.split(/\s+[-–—]\s+/)
      return { titulo: (partes[0] ?? '').trim().slice(0, 80), artista: (partes[1] ?? '').trim().slice(0, 60) }
    }).filter((m) => m.titulo)
  }
  async function importar() {
    const itens = interpretar(texto)
    if (!itens.length) return
    const n = await api.importarCatalogo(itens)
    setMsg(`${n} músicas adicionadas.`); setTexto('')
  }
  async function arquivo(f: File | undefined) { if (f) setTexto(await f.text()) }

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
      <Bloco titulo={`Catálogo (${catalogo.length})`}>
        <label className="relative mb-3 block">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-suave" />
          <input className="campo pl-10" placeholder="Buscar" value={busca} onChange={(e) => setBusca(e.target.value)} />
        </label>
        <ul className="-mx-5 max-h-[60vh] divide-y divide-linha overflow-y-auto">
          {lista.map((m) => (
            <li key={m.id} className="flex items-center gap-3 px-5 py-2.5">
              <span className="min-w-0 flex-1 truncate"><b>{m.titulo}</b> <span className="text-suave">· {m.artista}</span></span>
              <button onClick={() => confirmar(`Remover “${m.titulo}” do catálogo?`) && api.removerMusica(m.id)} className="text-suave hover:text-radio" aria-label="Remover"><Trash2 size={16} /></button>
            </li>
          ))}
        </ul>
      </Bloco>
      <Bloco titulo="Adicionar músicas">
        <p className="mb-3 text-sm text-suave">Uma música por linha, no formato <b>Título - Artista</b>. Também aceita planilha salva como CSV (Título;Artista).</p>
        <textarea className="campo min-h-[180px] font-mono text-sm" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder={'Sempre Desbravador - Coral Jovem\nFogueira de Louvor - Banda Caminho'} />
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={importar} disabled={!texto.trim()} className="btn-primario py-2.5 text-sm">Adicionar {interpretar(texto).length || ''}</button>
          <label className="btn-fantasma cursor-pointer py-2.5 text-sm"><Upload size={16} /> Abrir CSV<input type="file" accept=".csv,.txt" hidden onChange={(e) => arquivo(e.target.files?.[0])} /></label>
        </div>
        {msg && <p className="mt-2 text-sm font-semibold text-emerald-600">{msg}</p>}
      </Bloco>
    </div>
  )
}
