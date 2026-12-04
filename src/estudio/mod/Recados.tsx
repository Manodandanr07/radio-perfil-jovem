import { useState } from 'react'
import { Check, CheckCheck, Clock3, Music2, RotateCcw, ShieldAlert, X } from 'lucide-react'
import { api } from '../../shared/backend'
import { useRelogio } from '../../shared/hooks'
import { origem, type Recado } from '../../shared/tipos'
import { haQuanto } from '../../shared/util'
import { Abas, confirmar } from '../ui'
import { MusicaIndicada } from '../paginas/NoAr'

const TIPO: Record<Recado['tipo'], string> = { recado: 'Recado', oracao: 'Oração', aniversario: 'Aniversário', dedicatoria: 'Dedicatória', achados: 'Achados' }

export function ModRecados({ recados }: { recados: Recado[] }) {
  useRelogio()
  const [aba, setAba] = useState<'pendentes' | 'fila' | 'lidos'>('pendentes')
  const [soMusica, setSoMusica] = useState(false)
  const grupos = {
    pendentes: recados.filter((r) => r.status === 'pendente' || r.status === 'suspeito'),
    fila: recados.filter((r) => r.status === 'aprovado' || r.status === 'depois'),
    lidos: recados.filter((r) => r.status === 'lido'),
  }
  const lista = grupos[aba].filter((r) => !soMusica || r.musica)
  const set = (r: Recado, status: Recado['status']) => api.atualizarRecado(r.id, { status })

  async function aprovarTodos() {
    const ok = grupos.pendentes.filter((r) => r.status === 'pendente')
    if (ok.length && confirmar(`Aprovar ${ok.length} recados de uma vez? (Os marcados como suspeitos ficam de fora.)`)) await Promise.all(ok.map((r) => set(r, 'aprovado')))
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Abas valor={aba} onChange={setAba} opcoes={[['pendentes', `Para revisar (${grupos.pendentes.length})`], ['fila', `Na fila do locutor (${grupos.fila.length})`], ['lidos', `Lidos (${grupos.lidos.length})`]]} />
        <button onClick={() => setSoMusica(!soMusica)} aria-pressed={soMusica}
          className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-semibold ${soMusica ? 'border-radio bg-radio/10 text-radio' : 'border-linha text-suave'}`}>
          <Music2 size={16} /> Só com música ({grupos[aba].filter((r) => r.musica).length})
        </button>
        {aba === 'pendentes' && grupos.pendentes.length > 1 && <button onClick={aprovarTodos} className="btn-fantasma py-2 text-sm"><CheckCheck size={16} /> Aprovar todos</button>}
      </div>
      {!lista.length && <p className="py-10 text-center text-suave">Nada por aqui.</p>}
      <ul className="grid gap-3 xl:grid-cols-2">
        {lista.map((r) => (
          <li key={r.id} className={`cartao flex flex-col gap-3 p-4 ${r.status === 'suspeito' ? 'border-radio/60' : ''}`}>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-md bg-elevado px-2 py-0.5 font-bold uppercase">{TIPO[r.tipo]}</span>
              {r.status === 'suspeito' && <span className="flex items-center gap-1 rounded-md bg-radio px-2 py-0.5 font-bold uppercase text-white"><ShieldAlert size={12} /> Filtro automático</span>}
              {r.status === 'depois' && <span className="rounded-md bg-sol px-2 py-0.5 font-bold uppercase text-[#141414]">Guardado</span>}
              <span className="ml-auto text-suave">{haQuanto(r.criadoEm)}</span>
            </div>
            {r.texto && <p className="leading-relaxed">{r.texto}</p>}
            {r.musica && <MusicaIndicada m={r.musica} />}
            <p className="text-sm"><b>{r.nome}</b> <span className="text-suave">{origem(r)}</span></p>
            <div className="flex flex-wrap gap-2">
              {aba === 'pendentes' && <>
                <button onClick={() => set(r, 'aprovado')} className="btn bg-emerald-600 py-2 text-sm text-white"><Check size={16} /> Aprovar</button>
                <button onClick={() => set(r, 'recusado')} className="btn-fantasma py-2 text-sm"><X size={16} /> Recusar</button>
              </>}
              {aba === 'fila' && <>
                <button onClick={() => set(r, 'lido')} className="btn bg-emerald-600 py-2 text-sm text-white"><Check size={16} /> Marcar como lido</button>
                {r.status !== 'depois' && <button onClick={() => set(r, 'depois')} className="btn-fantasma py-2 text-sm"><Clock3 size={16} /> Depois</button>}
                <button onClick={() => set(r, 'recusado')} className="btn-fantasma py-2 text-sm"><X size={16} /> Tirar da fila</button>
              </>}
              {aba === 'lidos' && <button onClick={() => set(r, 'aprovado')} className="btn-fantasma py-2 text-sm"><RotateCcw size={16} /> Voltar para a fila</button>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
