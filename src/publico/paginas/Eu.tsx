import { Link } from 'react-router-dom'
import { Camera, ChevronRight, Gift, MessageSquareText, Music2 } from 'lucide-react'
import { api } from '../../shared/backend'
import { useAssinar } from '../../shared/hooks'
import { useTema, type PreferenciaTema } from '../../shared/tema'
import type { Foto, Participacao, Recado, Sorteio } from '../../shared/tipos'
import { haQuanto } from '../../shared/util'
import { useT, type Chave } from '../i18n'

const corStatus: Record<string, string> = {
  lido: 'bg-emerald-600 text-white', aprovado: 'bg-sol text-[#141414]', depois: 'bg-sol text-[#141414]',
  recusado: 'bg-elevado text-suave', pendente: 'bg-elevado text-tinta', suspeito: 'bg-elevado text-tinta',
}

export function Eu() {
  const { t, idioma, setIdioma } = useT()
  const { preferencia, definir } = useTema()
  const recados = useAssinar<Recado[]>((cb) => api.observarMeusRecados(cb), [], [])
  const fotos = useAssinar<Foto[]>((cb) => api.observarMinhasFotos(cb), [], [])
  const sorteios = useAssinar<Sorteio[]>((cb) => api.observarSorteios(cb), [], [])

  return (
    <div className="mx-auto grid max-w-4xl grid-cols-1 gap-8 lg:grid-cols-2 [&>*]:min-w-0">
      <div className="flex flex-col gap-8">
        <h1 className="titulo-xl">{t('eu')}</h1>
        <section>
          <h2 className="mb-3 flex items-center gap-2 text-lg font-black"><MessageSquareText size={18} /> {t('meusRecados')}</h2>
          {!recados.length ? <p className="text-sm text-suave">{t('nada')}</p> : (
            <ul className="cartao divide-y divide-linha overflow-hidden">
              {recados.map((r) => (
                <li key={r.id} className="flex items-center gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    {r.texto && <p className="truncate font-semibold">{r.texto}</p>}
                    {r.musica && <p className={`flex items-center gap-1.5 truncate ${r.texto ? 'text-sm text-suave' : 'font-semibold'}`}><Music2 size={14} className="flex-none text-radio" /> {r.musica.titulo}{r.musica.artista && ` · ${r.musica.artista}`}</p>}
                    <p className="truncate text-xs text-suave">{t(`t_${r.tipo}` as Chave)} · {haQuanto(r.criadoEm, idioma)}</p>
                  </div>
                  <span className={`flex-none rounded-md px-2 py-1 text-[11px] font-bold uppercase tracking-wide ${corStatus[r.status] ?? 'bg-elevado'}`}>{t(`rs_${r.status}` as Chave)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section>
          <h2 className="mb-3 flex items-center gap-2 text-lg font-black"><Camera size={18} /> {t('minhasFotos')}</h2>
          {!fotos.length ? <p className="text-sm text-suave">{t('nada')}</p> : (
            <Link to="/mural" className="flex gap-2 overflow-x-auto [scrollbar-width:none]">
              {fotos.slice(0, 8).map((f) => (
                <span key={f.id} className="relative h-24 w-20 flex-none overflow-hidden rounded-xl bg-elevado">
                  <img src={f.url} alt="" className="h-full w-full object-cover" />
                  <span className={`absolute inset-x-1 bottom-1 truncate rounded px-1 py-0.5 text-center text-[9px] font-bold uppercase ${f.status === 'aprovada' ? 'bg-emerald-600 text-white' : 'bg-black/70 text-white'}`}>{t(`fs_${f.status}` as Chave)}</span>
                </span>
              ))}
            </Link>
          )}
        </section>
      </div>
      <div className="flex flex-col gap-8 lg:pt-16">
        <section>
          <h2 className="mb-3 flex items-center gap-2 text-lg font-black"><Gift size={18} /> {t('minhasParticipacoes')}</h2>
          <div className="flex flex-col gap-2">
            {sorteios.map((s) => <MinhaParticipacao key={s.id} s={s} />)}
          </div>
        </section>
        <section className="cartao flex flex-col gap-4 p-5">
          <h2 className="text-lg font-black">{t('preferencias')}</h2>
          <Opcoes rotulo={t('idioma')} valor={idioma} opcoes={[['pt', 'Português'], ['es', 'Español']]} onChange={(v) => setIdioma(v as 'pt' | 'es')} />
          <div>
            <Opcoes rotulo={t('aparencia')} valor={preferencia} opcoes={[['auto', t('auto')], ['claro', t('claro')], ['escuro', t('escuro')]]} onChange={(v) => definir(v as PreferenciaTema)} />
            <p className="mt-2 text-xs text-suave">{t('autoDica')}</p>
          </div>
        </section>
      </div>
    </div>
  )
}

function MinhaParticipacao({ s }: { s: Sorteio }) {
  const { t } = useT()
  const p = useAssinar<Participacao | null>((cb) => api.observarMinhaParticipacao(s.id, cb), [s.id], null)
  if (!p) return null
  return (
    <Link to={`/concursos/${s.id}`} className="cartao flex items-center gap-3 p-4 hover:border-ambar">
      <div className="min-w-0 flex-1"><b className="block truncate">{s.premio || s.titulo}</b><span className="text-sm text-suave">{t(`st_${p.status}` as Chave)}</span></div>
      <span className="flex items-center gap-1 text-sm font-semibold">{t('verQr')} <ChevronRight size={16} /></span>
    </Link>
  )
}

function Opcoes({ rotulo, valor, opcoes, onChange }: { rotulo: string; valor: string; opcoes: [string, string][]; onChange: (v: string) => void }) {
  return (
    <div>
      <p className="mb-2 text-sm font-semibold">{rotulo}</p>
      <div className="grid gap-1 rounded-full bg-elevado p-1" style={{ gridTemplateColumns: `repeat(${opcoes.length}, minmax(0, 1fr))` }}>
        {opcoes.map(([v, r]) => (
          <button key={v} onClick={() => onChange(v)} aria-pressed={valor === v}
            className={`rounded-full py-2 text-sm font-semibold ${valor === v ? 'bg-superficie shadow-sm' : 'text-suave'}`}>{r}</button>
        ))}
      </div>
    </div>
  )
}
