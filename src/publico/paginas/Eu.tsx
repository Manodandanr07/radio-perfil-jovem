import { Link } from 'react-router-dom'
import { ChevronRight, Gift, MessageSquareText, Music2 } from 'lucide-react'
import { api } from '../../shared/backend'
import { useAssinar } from '../../shared/hooks'
import { useTema } from '../../shared/tema'
import type { Participacao, Pedido, Recado, Sorteio } from '../../shared/tipos'
import { haQuanto } from '../../shared/util'
import { useT, type Chave } from '../i18n'

const corStatus: Record<string, string> = {
  tocou: 'bg-emerald-600 text-white', lido: 'bg-emerald-600 text-white', aprovado: 'bg-sol text-[#141414]', depois: 'bg-sol text-[#141414]',
  recusado: 'bg-elevado text-suave', pendente: 'bg-elevado text-tinta', suspeito: 'bg-elevado text-tinta',
}

export function Eu() {
  const { t, idioma, setIdioma } = useT()
  const { tema, alternar } = useTema()
  const pedidos = useAssinar<Pedido[]>((cb) => api.observarMeusPedidos(cb), [], [])
  const recados = useAssinar<Recado[]>((cb) => api.observarMeusRecados(cb), [], [])
  const sorteios = useAssinar<Sorteio[]>((cb) => api.observarSorteios(cb), [], [])

  return (
    <div className="mx-auto grid max-w-4xl grid-cols-1 gap-8 lg:grid-cols-2 [&>*]:min-w-0">
      <div className="flex flex-col gap-8">
        <h1 className="titulo-xl">{t('eu')}</h1>
        <Lista titulo={t('meusPedidos')} icone={<Music2 size={18} />} vazio={t('nada')}
          itens={pedidos.map((p) => ({ id: p.id, titulo: p.titulo, sub: `${p.artista ? p.artista + ' · ' : ''}${haQuanto(p.criadoEm, idioma)}`, status: p.status, rotulo: t(`ps_${p.status}` as Chave) }))} />
        <Lista titulo={t('meusRecados')} icone={<MessageSquareText size={18} />} vazio={t('nada')}
          itens={recados.map((r) => ({ id: r.id, titulo: r.texto, sub: `${t(`t_${r.tipo}` as Chave)} · ${haQuanto(r.criadoEm, idioma)}`, status: r.status, rotulo: t(`rs_${r.status}` as Chave) }))} />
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
          <Opcoes rotulo={t('tema')} valor={tema} opcoes={[['escuro', t('escuro')], ['claro', t('claro')]]} onChange={(v) => v !== tema && alternar()} />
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
    <Link to={`/sorteios/${s.id}`} className="cartao flex items-center gap-3 p-4 hover:border-ambar">
      <div className="min-w-0 flex-1"><b className="block truncate">{s.premio || s.titulo}</b><span className="text-sm text-suave">{t(`st_${p.status}` as Chave)}</span></div>
      <span className="flex items-center gap-1 text-sm font-semibold">{t('verQr')} <ChevronRight size={16} /></span>
    </Link>
  )
}

function Lista({ titulo, icone, itens, vazio }: { titulo: string; icone: React.ReactNode; vazio: string; itens: { id: string; titulo: string; sub: string; status: string; rotulo: string }[] }) {
  return (
    <section>
      <h2 className="mb-3 flex items-center gap-2 text-lg font-black">{icone} {titulo}</h2>
      {!itens.length ? <p className="text-sm text-suave">{vazio}</p> : (
        <ul className="divide-y divide-linha overflow-hidden rounded-2xl border border-linha bg-superficie">
          {itens.map((i) => (
            <li key={i.id} className="flex items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1"><p className="truncate font-semibold">{i.titulo}</p><p className="truncate text-xs text-suave">{i.sub}</p></div>
              <span className={`flex-none rounded-md px-2 py-1 text-[11px] font-bold uppercase tracking-wide ${corStatus[i.status] ?? 'bg-elevado'}`}>{i.rotulo}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function Opcoes({ rotulo, valor, opcoes, onChange }: { rotulo: string; valor: string; opcoes: [string, string][]; onChange: (v: string) => void }) {
  return (
    <div>
      <p className="mb-2 text-sm font-semibold">{rotulo}</p>
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-elevado p-1">
        {opcoes.map(([v, r]) => (
          <button key={v} onClick={() => onChange(v)} aria-pressed={valor === v}
            className={`rounded-lg py-2 text-sm font-semibold ${valor === v ? 'bg-superficie shadow-sm' : 'text-suave'}`}>{r}</button>
        ))}
      </div>
    </div>
  )
}
