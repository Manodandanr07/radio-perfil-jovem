import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Check, Headphones, Loader2, Pause, Play, Plus } from 'lucide-react'
import { api } from '../../shared/backend'
import { useAssinar, useConfig, useInstagram } from '../../shared/hooks'
import { AoVivoPonto, Formas, IconeInstagram, Progresso, Vazio } from '../../shared/ui/base'
import { LOGOS_CATAU, urlCampori } from '../../shared/ui/marcas'
import type { Foto, Pedido } from '../../shared/tipos'
import { formatarNumero } from '../../shared/util'
import { useT } from '../i18n'
import { usePlayer } from './player'

/** Cartão principal: o que está no ar agora. */
export function CartaoNoAr({ compacto = false }: { compacto?: boolean }) {
  const { t } = useT()
  const config = useConfig()
  const player = usePlayer()
  const noAr = config.aoVivo.modo !== 'off'
  const ta = config.tocandoAgora
  return (
    <section className="relative overflow-hidden rounded-3xl bg-[#111] p-5 text-white ring-1 ring-white/5 dark:bg-superficie">
      <Formas className="pointer-events-none absolute -right-6 -top-6 h-40 w-40 sm:h-52 sm:w-52" />
      <div className="relative">
        <div className="flex items-center gap-2">
          {noAr ? <AoVivoPonto texto={t('noArAgora')} /> : <span className="rounded-md bg-white/10 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white/70">{t('foraDoAr')}</span>}
        </div>
        <h1 className="mt-4 max-w-[14ch] font-display text-[1.9rem] font-black uppercase leading-[0.95] sm:text-4xl" style={{ fontStretch: '122%' }}>
          {config.programa.nome || 'Rádio Perfil Jovem'}
        </h1>
        {config.programa.locutor && <p className="mt-1.5 text-sm text-white/70">{t('com')} <b className="text-white">{config.programa.locutor}</b></p>}

        {ta.titulo && (
          <div className="mt-5 flex items-center gap-3 border-t border-white/10 pt-4">
            <Headphones size={18} className="flex-none text-sol" />
            <p className="min-w-0 truncate text-sm">
              <span className="text-white/60">{t('tocando')}: </span>
              <b>{ta.titulo}</b>{ta.artista && <span className="text-white/70"> · {ta.artista}</span>}
            </p>
          </div>
        )}

        {!compacto && (
          <div className="mt-5 flex flex-wrap gap-2">
            {config.aoVivo.modo === 'audio' ? (
              <button onClick={player.alternar} className="btn-sol">
                {player.carregando ? <Loader2 size={18} className="animate-spin" /> : player.tocando ? <Pause size={18} /> : <Play size={18} />}
                {player.tocando ? t('pause') : t('ouvir')}
              </button>
            ) : (
              <Link to="/ao-vivo" className={noAr ? 'btn-sol' : 'btn border border-white/20 text-white hover:bg-white/10'}>
                <Play size={18} /> {noAr ? t('ouvir') : t('programacao')}
              </Link>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

function votados(): string[] { try { return JSON.parse(localStorage.getItem('rpj-votos') ?? '[]') } catch { return [] } }

export function useVotar() {
  const [meus, setMeus] = useState<string[]>(votados)
  async function votar(id: string) {
    if (meus.includes(id)) return
    const novo = [...meus, id]
    setMeus(novo)
    localStorage.setItem('rpj-votos', JSON.stringify(novo))
    await api.votarPedido(id).catch(() => undefined)
  }
  return { meus, votar }
}

/** Lista "Próximas músicas" com o botão "Também quero". */
export function Fila({ max = 5 }: { max?: number }) {
  const { t } = useT()
  const fila = useAssinar<Pedido[]>((cb) => api.observarFila(cb), [], [])
  const { meus, votar } = useVotar()
  if (!fila.length) return <Vazio titulo={t('filaVazia')} />
  return (
    <ol className="divide-y divide-linha overflow-hidden rounded-2xl border border-linha bg-superficie">
      {fila.slice(0, max).map((p, i) => {
        const votou = meus.includes(p.id)
        return (
          <li key={p.id} className="flex items-center gap-3 px-4 py-3">
            <span className={`w-6 flex-none font-display text-lg font-black ${i === 0 ? 'text-radio' : 'text-suave'}`}>{i + 1}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{p.titulo}</p>
              <p className="truncate text-xs text-suave">{p.artista}{p.clube && ` · ${p.clube}`}</p>
            </div>
            <button onClick={() => votar(p.id)} disabled={votou}
              className={`flex flex-none items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${votou ? 'bg-sol/20 text-tinta' : 'border border-linha hover:border-ambar'}`}
              aria-label={`${t('tambemQuero')}: ${p.titulo}`}>
              {votou ? <Check size={14} /> : <Plus size={14} />}
              <span className="tabular-nums">{p.votos}</span>
            </button>
          </li>
        )
      })}
    </ol>
  )
}

/** Meta coletiva de seguidores (número vem automático da API do Instagram). */
export function CartaoMeta() {
  const { t } = useT()
  const config = useConfig()
  const ig = useInstagram()
  if (!config.meta.ativa) return null
  const conta = config.meta.conta === 'catau' ? ig.catau : ig.radio
  const usuario = config.meta.conta === 'catau' ? config.instagram.catau : config.instagram.radio
  const atual = conta?.seguidores ?? 0
  const faltam = Math.max(0, config.meta.alvo - atual)
  return (
    <section className="cartao p-5">
      <p className="rotulo">Meta coletiva · @{usuario}</p>
      <h2 className="mt-1 text-xl font-black leading-tight">{config.meta.titulo}</h2>
      <div className="mt-4 flex items-end justify-between gap-3">
        <p className="font-display text-4xl font-black tabular-nums" style={{ fontStretch: '115%' }}>{formatarNumero(atual)}</p>
        <p className="pb-1 text-right text-sm text-suave">/ {formatarNumero(config.meta.alvo)} {t('seguidores')}</p>
      </div>
      <div className="mt-3"><Progresso valor={atual} alvo={config.meta.alvo} /></div>
      <p className="mt-3 text-sm">
        {faltam > 0 ? <>{t('metaFaltam')} <b className="tabular-nums">{formatarNumero(faltam)}</b> → {config.meta.recompensa}</> : <b>{config.meta.recompensa}</b>}
      </p>
      <a href={`https://instagram.com/${usuario}`} target="_blank" rel="noreferrer" className="btn-primario mt-4 w-full">
        <IconeInstagram size={18} /> {t('seguir')} @{usuario}
      </a>
    </section>
  )
}

/** Faixa horizontal com as fotos aprovadas. */
export function Mural() {
  const { t } = useT()
  const fotos = useAssinar<Foto[]>((cb) => api.observarFotosAprovadas(cb), [], [])
  if (!fotos.length) {
    return (
      <Link to="/participar?aba=foto" className="flex items-center justify-between gap-4 rounded-2xl border border-dashed border-linha p-5 hover:border-ambar">
        <span className="font-semibold">{t('muralVazio')}</span><ArrowUpRight size={20} className="text-suave" />
      </Link>
    )
  }
  return (
    <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
      {fotos.map((f) => (
        <figure key={f.id} className="relative aspect-[4/5] w-[68%] max-w-[260px] flex-none snap-start overflow-hidden rounded-2xl bg-elevado">
          <img src={f.url} alt={f.legenda || `Foto de ${f.nome}`} loading="lazy" className="h-full w-full object-cover" />
          <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3 pt-10 text-white">
            <b className="block text-sm">{f.nome}</b>
            {f.instagram && <span className="text-xs text-sol">@{f.instagram}</span>}
          </figcaption>
        </figure>
      ))}
    </div>
  )
}

/** Bloco do patrocinador, nas cores da Catau. */
export function BlocoCatau() {
  const { t } = useT()
  const config = useConfig()
  return (
    <a href={`https://instagram.com/${config.instagram.catau}`} target="_blank" rel="noreferrer"
      className="group relative block overflow-hidden rounded-3xl bg-catau-verde p-5 text-catau-off">
      <div className="absolute inset-y-0 right-0 w-2 bg-catau-laranja" aria-hidden="true" />
      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-catau-khaki">{t('apresentado')}</p>
      <img src={LOGOS_CATAU.catauLogoBranco} alt="Catau Camping" className="mt-3 h-10" />
      <p className="mt-3 max-w-[32ch] text-sm text-catau-off/85">Equipamentos para acampar, do clube à trilha. Siga e concorra nos concursos da rádio.</p>
      <span className="mt-4 inline-flex items-center gap-2 rounded-xl bg-catau-laranja px-4 py-2.5 font-display text-sm font-bold text-white">
        <IconeInstagram size={16} /> @{config.instagram.catau} <ArrowUpRight size={16} className="transition group-hover:translate-x-0.5" />
      </span>
    </a>
  )
}

/** Selo do Campori (troca automaticamente PT/ES e pode ser substituído pelo estúdio). */
export function BlocoCampori() {
  const { idioma } = useT()
  const config = useConfig()
  return (
    <section className="flex flex-col items-center gap-3 rounded-3xl border border-linha p-5 text-center">
      <img src={urlCampori(config.marcas, idioma, 'selo')} alt="VI Campori Sul-Americano — Sempre Desbravador" className="w-full max-w-[300px]" loading="lazy" />
      <p className="text-sm text-suave">{idioma === 'es' ? 'Radio del VI Campori Sudamericano · Barretos 2027' : 'Rádio do VI Campori Sul-Americano · Barretos 2027'}</p>
    </section>
  )
}
