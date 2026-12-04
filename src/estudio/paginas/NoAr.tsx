import { useState } from 'react'
import { Check, Clock3, Megaphone, Music2, Play, SkipForward, Trash2 } from 'lucide-react'
import { api } from '../../shared/backend'
import { useAssinar, useConfig, useRelogio } from '../../shared/hooks'
import { AoVivoPonto } from '../../shared/ui/base'
import type { Equipe, Pedido, Recado, Sorteio } from '../../shared/tipos'
import { haQuanto } from '../../shared/util'
import { PainelSorteio } from '../sorteio'

const NOME_TIPO: Record<Recado['tipo'], string> = {
  recado: 'Recado', oracao: 'Pedido de oração', aniversario: 'Aniversário', dedicatoria: 'Dedicatória', achados: 'Achados e perdidos',
}
const COR_TIPO: Record<Recado['tipo'], string> = {
  recado: 'bg-laranja', oracao: 'bg-sky-600', aniversario: 'bg-pink-600', dedicatoria: 'bg-radio', achados: 'bg-ambar text-[#141414]',
}

/**
 * Tela de quem está FALANDO no ar (tablet). Mostra pouca coisa, em letra grande:
 * o próximo recado, a fila de músicas e o concurso. Mesmas ações da Moderação, layout mais simples.
 */
export function NoAr({ equipe }: { equipe: Equipe }) {
  useRelogio()
  const config = useConfig()
  const recados = useAssinar<Recado[]>((cb) => api.observarRecadosEquipe(cb), [], [])
  const pedidos = useAssinar<Pedido[]>((cb) => api.observarPedidosEquipe(cb), [], [])
  const sorteios = useAssinar<Sorteio[]>((cb) => api.observarSorteios(cb, true), [], [])
  const [fixado, setFixado] = useState<string | null>(null)

  // Fila do locutor: aprovados (mais antigos primeiro), depois os deixados para "depois".
  const fila = [
    ...recados.filter((r) => r.status === 'aprovado').sort((a, b) => a.criadoEm - b.criadoEm),
    ...recados.filter((r) => r.status === 'depois').sort((a, b) => a.criadoEm - b.criadoEm),
  ]
  const atual = fila.find((r) => r.id === fixado) ?? fila[0]
  const proximos = fila.filter((r) => r !== atual).slice(0, 4)
  const aguardando = recados.filter((r) => r.status === 'pendente' || r.status === 'suspeito').length
  const musicas = pedidos.filter((p) => p.status === 'aprovado').sort((a, b) => b.votos - a.votos || a.criadoEm - b.criadoEm)
  const sorteio = sorteios.find((s) => s.status === 'aberto')

  async function marcar(r: Recado, status: Recado['status']) { setFixado(null); await api.atualizarRecado(r.id, { status }) }
  async function tocar(p: Pedido) {
    await api.atualizarPedido(p.id, { status: 'tocou' })
    await api.salvarConfig({ tocandoAgora: { titulo: p.titulo, artista: p.artista, desde: Date.now() } })
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] [&>*]:min-w-0">
      <div className="flex flex-col gap-5">
        {/* Situação do ar */}
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-linha bg-superficie px-4 py-3">
          {config.aoVivo.modo !== 'off' ? <AoVivoPonto texto="No ar" /> : <span className="rounded-md bg-elevado px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-suave">Fora do ar</span>}
          <span className="text-sm text-suave">{config.programa.nome}{config.programa.locutor && ` · ${config.programa.locutor}`}</span>
          <span className="ml-auto flex min-w-0 items-center gap-2 text-sm">
            <Music2 size={16} className="flex-none text-ambar" />
            <span className="truncate"><b>{config.tocandoAgora.titulo || '—'}</b>{config.tocandoAgora.artista && <span className="text-suave"> · {config.tocandoAgora.artista}</span>}</span>
          </span>
        </div>

        {/* Recado da vez, em letra grande */}
        <section className="relative overflow-hidden rounded-3xl border border-linha bg-superficie">
          <div className="flex items-center gap-2 border-b border-linha px-5 py-3">
            <Megaphone size={18} className="text-radio" />
            <b className="font-display">Para ler agora</b>
            <span className="ml-auto text-sm text-suave">{fila.length} na fila{aguardando > 0 && ` · ${aguardando} aguardando moderação`}</span>
          </div>
          {atual ? (
            <div className="p-5 sm:p-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-md px-2 py-0.5 text-xs font-black uppercase tracking-wider text-white ${COR_TIPO[atual.tipo]}`}>{NOME_TIPO[atual.tipo]}</span>
                {atual.status === 'depois' && <span className="rounded-md bg-elevado px-2 py-0.5 text-xs font-bold uppercase">guardado</span>}
                <span className="text-sm text-suave">{haQuanto(atual.criadoEm)}</span>
              </div>
              <p className="mt-4 text-[1.7rem] font-semibold leading-snug sm:text-[2.1rem]">{atual.texto}</p>
              <p className="mt-4 text-lg">
                <b>{atual.nome}</b>
                <span className="text-suave">{[atual.clube && `Clube ${atual.clube}`, atual.cidade, atual.pais].filter(Boolean).map((x) => ` · ${x}`).join('')}</span>
              </p>
              <div className="mt-6 grid grid-cols-[2fr_1fr_auto] gap-2">
                <button onClick={() => marcar(atual, 'lido')} className="btn bg-emerald-600 py-4 text-lg text-white hover:bg-emerald-700"><Check size={22} /> Lido no ar</button>
                <button onClick={() => marcar(atual, 'depois')} className="btn-fantasma py-4"><Clock3 size={20} /> Depois</button>
                <button onClick={() => marcar(atual, 'recusado')} className="btn-fantasma px-4 py-4" aria-label="Descartar recado"><Trash2 size={20} /></button>
              </div>
            </div>
          ) : (
            <p className="px-5 py-14 text-center text-lg text-suave">Nenhum recado aprovado esperando. {aguardando > 0 && `(${aguardando} aguardando a moderação)`}</p>
          )}
          {proximos.length > 0 && (
            <ul className="border-t border-linha">
              {proximos.map((r) => (
                <li key={r.id}>
                  <button onClick={() => setFixado(r.id)} className="flex w-full items-center gap-3 px-5 py-3 text-left hover:bg-elevado">
                    <span className={`h-2.5 w-2.5 flex-none rounded-full ${COR_TIPO[r.tipo].split(' ')[0]}`} />
                    <span className="min-w-0 flex-1 truncate"><b>{r.nome}</b> <span className="text-suave">— {r.texto}</span></span>
                    <SkipForward size={16} className="flex-none text-suave" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="flex flex-col gap-5">
        <section className="cartao p-5">
          <h2 className="mb-3 flex items-center gap-2 text-lg font-black"><Music2 size={18} /> Fila de músicas</h2>
          {!musicas.length ? <p className="text-suave">Fila vazia.</p> : (
            <ol className="flex flex-col gap-1.5">
              {musicas.slice(0, 8).map((p, i) => (
                <li key={p.id} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ${i === 0 ? 'bg-radio text-white' : 'bg-elevado'}`}>
                  <span className="w-6 text-center font-display text-lg font-black">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <b className="block truncate">{p.titulo}</b>
                    <span className={`block truncate text-xs ${i === 0 ? 'text-white/80' : 'text-suave'}`}>{p.artista} · {p.votos} pedidos{p.dedicatoria && ` · “${p.dedicatoria}”`}</span>
                  </div>
                  <button onClick={() => tocar(p)} className={`btn px-3 py-2 text-sm ${i === 0 ? 'bg-white text-radio' : 'border border-linha'}`}><Play size={15} /> Tocar</button>
                </li>
              ))}
            </ol>
          )}
        </section>

        {sorteio && (
          <section className="cartao p-5">
            <h2 className="mb-3 text-lg font-black">Concurso no ar</h2>
            <PainelSorteio sorteio={sorteio} grande />
          </section>
        )}
        <p className="text-xs text-suave">Conectado como {equipe.email} ({equipe.papel}).</p>
      </div>
    </div>
  )
}
