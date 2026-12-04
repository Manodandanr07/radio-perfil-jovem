import { useState } from 'react'
import { Check, Clock3, ExternalLink, Megaphone, Music2, SkipForward, Trash2, Tv } from 'lucide-react'
import { api } from '../../shared/backend'
import { useAssinar, useConfig, useRelogio } from '../../shared/hooks'
import { AoVivoPonto } from '../../shared/ui/base'
import { origem, type Equipe, type Recado, type Sorteio } from '../../shared/tipos'
import { haQuanto } from '../../shared/util'
import { PainelSorteio } from '../sorteio'

export const NOME_TIPO: Record<Recado['tipo'], string> = {
  recado: 'Recado', oracao: 'Pedido de oração', aniversario: 'Aniversário', dedicatoria: 'Dedicatória', achados: 'Achados e perdidos',
}
export const COR_TIPO: Record<Recado['tipo'], string> = {
  recado: 'bg-laranja', oracao: 'bg-sky-600', aniversario: 'bg-pink-600', dedicatoria: 'bg-radio', achados: 'bg-ambar text-[#141414]',
}
export const linkYoutube = (m: NonNullable<Recado['musica']>) => `https://www.youtube.com/results?search_query=${encodeURIComponent(`${m.titulo} ${m.artista}`.trim())}`

/** Música indicada no recado. */
export function MusicaIndicada({ m, grande = false }: { m: NonNullable<Recado['musica']>; grande?: boolean }) {
  return (
    <div className={`flex items-center gap-3 rounded-2xl bg-radio/10 ${grande ? 'p-4' : 'px-3 py-2'}`}>
      <Music2 size={grande ? 22 : 16} className="flex-none text-radio" />
      <p className="min-w-0 flex-1 truncate"><b className={grande ? 'text-lg' : ''}>{m.titulo}</b>{m.artista && <span className="text-suave"> · {m.artista}</span>}</p>
      <a href={linkYoutube(m)} target="_blank" rel="noreferrer" className="flex flex-none items-center gap-1 text-xs font-bold text-suave hover:text-tinta">YouTube <ExternalLink size={13} /></a>
    </div>
  )
}

/**
 * Tela de quem está FALANDO no ar (tablet). Mostra pouca coisa, em letra grande:
 * o próximo recado (com a música indicada, se houver) e o concurso. Mesmas ações da Moderação, layout mais simples.
 */
export function NoAr({ equipe }: { equipe: Equipe }) {
  useRelogio()
  const config = useConfig()
  const recados = useAssinar<Recado[]>((cb) => api.observarRecadosEquipe(cb), [], [])
  const sorteios = useAssinar<Sorteio[]>((cb) => api.observarSorteios(cb, true), [], [])
  const [fixado, setFixado] = useState<string | null>(null)
  const [noTelao, setNoTelao] = useState('')

  // Fila do locutor: aprovados (mais antigos primeiro), depois os deixados para "depois".
  const fila = [
    ...recados.filter((r) => r.status === 'aprovado').sort((a, b) => a.criadoEm - b.criadoEm),
    ...recados.filter((r) => r.status === 'depois').sort((a, b) => a.criadoEm - b.criadoEm),
  ]
  const atual = fila.find((r) => r.id === fixado) ?? fila[0]
  const proximos = fila.filter((r) => r !== atual).slice(0, 5)
  const aguardando = recados.filter((r) => r.status === 'pendente' || r.status === 'suspeito').length
  const abertos = sorteios.filter((s) => s.status === 'aberto')

  async function marcar(r: Recado, status: Recado['status']) { setFixado(null); await api.atualizarRecado(r.id, { status }) }
  async function telao(r: Recado) {
    await api.salvarConfig({ telao: { recadoFixo: { texto: r.texto || (r.musica ? `🎵 ${r.musica.titulo}` : ''), nome: r.nome, origem: origem(r) }, palco: 'recados' } })
    setNoTelao(r.id); setTimeout(() => setNoTelao(''), 2500)
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] [&>*]:min-w-0">
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-linha bg-superficie px-4 py-3">
          {config.aoVivo.modo !== 'off' ? <AoVivoPonto texto="No ar" /> : <span className="rounded-md bg-elevado px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-suave">Fora do ar</span>}
          <span className="text-sm text-suave">{config.programa.nome}{config.programa.locutor && ` · ${config.programa.locutor}`}</span>
        </div>

        <section className="cartao relative overflow-hidden">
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
              {atual.texto && <p className="mt-4 text-[1.7rem] font-semibold leading-snug sm:text-[2.1rem]">{atual.texto}</p>}
              {atual.musica && <div className="mt-4"><MusicaIndicada m={atual.musica} grande /></div>}
              <p className="mt-4 text-lg">
                <b>{atual.nome}</b>
                <span className="text-suave">{origem(atual) && ` · ${origem(atual)}`}</span>
              </p>
              <div className="mt-6 grid grid-cols-[2fr_1fr_auto_auto] gap-2">
                <button onClick={() => marcar(atual, 'lido')} className="btn bg-emerald-600 py-4 text-lg text-white hover:bg-emerald-700"><Check size={22} /> Lido no ar</button>
                <button onClick={() => marcar(atual, 'depois')} className="btn-fantasma py-4"><Clock3 size={20} /> Depois</button>
                <button onClick={() => telao(atual)} className="btn-fantasma px-4 py-4" aria-label="Mostrar no telão" title="Mostrar no telão">{noTelao === atual.id ? <Check size={20} /> : <Tv size={20} />}</button>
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
                    <span className="min-w-0 flex-1 truncate"><b>{r.nome}</b> <span className="text-suave">— {r.texto || ''}</span>{r.musica && <span className="text-radio"> ♪ {r.musica.titulo}</span>}</span>
                    <SkipForward size={16} className="flex-none text-suave" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="flex flex-col gap-5">
        {abertos.map((s) => (
          <section key={s.id} className="cartao p-5">
            <h2 className="mb-3 text-lg font-black">Concurso no ar</h2>
            <PainelSorteio sorteio={s} grande />
          </section>
        ))}
        {!abertos.length && <p className="cartao p-5 text-sm text-suave">Nenhum concurso aberto agora.</p>}
        <p className="text-xs text-suave">Conectado como {equipe.email} ({equipe.papel}).</p>
      </div>
    </div>
  )
}
