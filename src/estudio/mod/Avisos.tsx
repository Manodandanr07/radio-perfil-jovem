import { useEffect, useState } from 'react'
import { Plus, Save, Trash2 } from 'lucide-react'
import { api } from '../../shared/backend'
import { useAssinar, useConfig } from '../../shared/hooks'
import type { ItemProgramacao } from '../../shared/tipos'
import { Campo } from '../../shared/ui/base'
import { Bloco, Interruptor, confirmar } from '../ui'

export function ModAvisos() {
  const config = useConfig()
  const [aviso, setAviso] = useState(config.aviso)
  useEffect(() => setAviso(config.aviso), [config.aviso])
  const salvarAviso = (a = aviso) => api.salvarConfig({ aviso: { ...a, em: Date.now() } })

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
      <Bloco titulo="Aviso no topo do app">
        <Campo rotulo="Texto"><textarea className="campo min-h-[90px]" maxLength={220} value={aviso.texto} onChange={(e) => setAviso({ ...aviso, texto: e.target.value })} /></Campo>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {(['info', 'urgente'] as const).map((n) => (
            <button key={n} onClick={() => setAviso({ ...aviso, nivel: n })} aria-pressed={aviso.nivel === n}
              className={`rounded-xl border p-3 text-sm font-bold ${aviso.nivel === n ? (n === 'urgente' ? 'border-radio bg-radio text-white' : 'border-sol bg-sol text-[#141414]') : 'border-linha'}`}>
              {n === 'info' ? 'Informativo (amarelo)' : 'Urgente (vermelho)'}
            </button>
          ))}
        </div>
        <div className="mt-3"><Interruptor rotulo="Mostrar agora" ligado={aviso.ativo} onChange={(v) => { const a = { ...aviso, ativo: v }; setAviso(a); salvarAviso(a) }} /></div>
        <button onClick={() => salvarAviso()} className="btn-primario mt-3"><Save size={17} /> Salvar aviso</button>
      </Bloco>
      <Programacao />
    </div>
  )
}

function Programacao() {
  const itens = useAssinar<ItemProgramacao[]>((cb) => api.observarProgramacao(cb), [], [])
  const hoje = new Date().toISOString().slice(0, 10)
  const [novo, setNovo] = useState({ dia: hoje, hora: '', titulo: '', descricao: '' })
  async function adicionar() {
    if (!novo.hora || !novo.titulo.trim()) return
    await api.salvarItemProgramacao(novo)
    setNovo({ ...novo, hora: '', titulo: '', descricao: '' })
  }
  return (
    <Bloco titulo="Programação">
      <div className="grid gap-2 sm:grid-cols-[150px_110px_minmax(0,1fr)]">
        <input className="campo" type="date" value={novo.dia} onChange={(e) => setNovo({ ...novo, dia: e.target.value })} />
        <input className="campo" type="time" value={novo.hora} onChange={(e) => setNovo({ ...novo, hora: e.target.value })} />
        <input className="campo" placeholder="Nome do programa" value={novo.titulo} onChange={(e) => setNovo({ ...novo, titulo: e.target.value })} />
        <input className="campo sm:col-span-3" placeholder="Descrição (opcional)" value={novo.descricao} onChange={(e) => setNovo({ ...novo, descricao: e.target.value })} />
      </div>
      <button onClick={adicionar} className="btn-fantasma mt-2 py-2 text-sm"><Plus size={16} /> Adicionar</button>
      <ul className="-mx-5 mt-4 divide-y divide-linha border-t border-linha">
        {itens.map((i) => (
          <li key={i.id} className="flex items-center gap-3 px-5 py-2.5">
            <span className="w-24 flex-none text-xs tabular-nums text-suave">{i.dia.split('-').reverse().slice(0, 2).join('/')} · {i.hora}</span>
            <span className="min-w-0 flex-1 truncate"><b>{i.titulo}</b> <span className="text-suave">{i.descricao && `· ${i.descricao}`}</span></span>
            <button onClick={() => confirmar(`Remover “${i.titulo}”?`) && api.removerItemProgramacao(i.id)} className="text-suave hover:text-radio" aria-label="Remover"><Trash2 size={16} /></button>
          </li>
        ))}
      </ul>
    </Bloco>
  )
}
