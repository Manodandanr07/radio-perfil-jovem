import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, CalendarClock, Loader2, MapPin, Pause, Play, X } from 'lucide-react'
import { api } from '../../shared/backend'
import { useAssinar, useConfig, useInstagram } from '../../shared/hooks'
import { AoVivoPonto, Formas, IconeInstagram, Progresso } from '../../shared/ui/base'
import { LOGOS_CATAU, urlCampori } from '../../shared/ui/marcas'
import { origem, type Foto } from '../../shared/tipos'
import { formatarNumero } from '../../shared/util'
import { useT } from '../i18n'
import { usePlayer } from './player'

/**
 * Cartão do topo. No ar pelo YouTube: o player fica aqui dentro.
 * Fora do ar: versão compacta, com a próxima transmissão.
 */
export function CartaoNoAr() {
  const { t } = useT()
  const config = useConfig()
  const player = usePlayer()
  const { modo, youtubeId, proxima } = config.aoVivo
  const { nome, locutor } = config.programa

  if (modo === 'youtube' && youtubeId) {
    return (
      <section className="palco overflow-hidden rounded-[28px] bg-[#0B0B0C] text-white">
        <div className="flex items-center gap-3 px-5 py-3.5">
          <AoVivoPonto texto={t('noArAgora')} />
          <p className="min-w-0 flex-1 truncate font-display font-bold">{nome || 'Rádio Perfil Jovem'}{locutor && <span className="font-normal text-white/60"> · {t('com')} {locutor}</span>}</p>
        </div>
        <div className="relative aspect-video w-full bg-black">
          <iframe
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=0&rel=0&modestbranding=1&playsinline=1`}
            title={`${nome} — ao vivo`}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        </div>
      </section>
    )
  }

  if (modo === 'audio' && config.aoVivo.audioUrl) {
    return (
      <section className="palco relative overflow-hidden rounded-[28px] bg-[#0B0B0C] p-5 text-white">
        <Formas className="pointer-events-none absolute -right-6 -top-6 h-40 w-40" />
        <div className="relative">
          <AoVivoPonto texto={t('noArAgora')} />
          <h1 className="mt-4 max-w-[14ch] font-display text-[1.9rem] font-black uppercase leading-[0.95] sm:text-4xl" style={{ fontStretch: '122%' }}>{nome || 'Rádio Perfil Jovem'}</h1>
          {locutor && <p className="mt-1.5 text-sm text-white/70">{t('com')} <b className="text-white">{locutor}</b></p>}
          <button onClick={player.alternar} className="btn-sol mt-5">
            {player.carregando ? <Loader2 size={18} className="animate-spin" /> : player.tocando ? <Pause size={18} /> : <Play size={18} />}
            {player.tocando ? t('pause') : t('ouvir')}
          </button>
        </div>
      </section>
    )
  }

  // Fora do ar: cartão pequeno.
  return (
    <section className="palco relative flex items-center gap-4 overflow-hidden rounded-3xl bg-[#0B0B0C] px-5 py-4 text-white">
      <Formas className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 opacity-70" />
      <div className="relative min-w-0 flex-1">
        <span className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white/70">{t('foraDoAr')}</span>
        {proxima ? (
          <p className="mt-2 flex items-center gap-2 text-sm"><CalendarClock size={16} className="flex-none text-sol" /><span className="text-white/65">{t('proxima')}:</span> <b className="truncate">{proxima}</b></p>
        ) : <p className="mt-2 text-sm text-white/70">{t('voltamJa')}</p>}
      </div>
    </section>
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

/** Prévia do mural na página inicial: 6 fotos e o link para o mural completo. */
export function MuralPrevia() {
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
    <div>
      <div className="grid grid-cols-3 gap-1.5 overflow-hidden rounded-3xl">
        {fotos.slice(0, 6).map((f, i) => (
          <Link key={f.id} to="/mural" className={`relative block overflow-hidden bg-elevado ${i === 0 ? 'col-span-2 row-span-2 aspect-square' : 'aspect-square'}`}>
            <img src={f.url} alt={f.legenda || `Foto de ${f.nome}`} loading="lazy" className="h-full w-full object-cover transition duration-500 hover:scale-105" />
          </Link>
        ))}
      </div>
      <Link to="/mural" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-suave hover:text-tinta">{t('verMural')} <ArrowRight size={15} /></Link>
    </div>
  )
}

/** Foto ampliada (mural). */
export function Ampliada({ foto, onFechar }: { foto: Foto; onFechar: () => void }) {
  const { t } = useT()
  useEffect(() => {
    const f = (e: KeyboardEvent) => e.key === 'Escape' && onFechar()
    window.addEventListener('keydown', f)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', f); document.body.style.overflow = '' }
  }, [onFechar])
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black/95 text-white" role="dialog" aria-modal="true" aria-label={`Foto de ${foto.nome}`} onClick={onFechar}>
      <div className="flex justify-end p-3">
        <button className="grid h-11 w-11 place-items-center rounded-full bg-white/10" aria-label={t('fechar')}><X size={22} /></button>
      </div>
      <div className="flex min-h-0 flex-1 items-center justify-center px-3">
        <img src={foto.url} alt={foto.legenda || ''} className="max-h-full max-w-full rounded-xl object-contain" onClick={(e) => e.stopPropagation()} />
      </div>
      <div className="p-5 pb-[calc(20px+env(safe-area-inset-bottom))]" onClick={(e) => e.stopPropagation()}>
        {foto.legenda && <p className="text-lg font-semibold">{foto.legenda}</p>}
        <p className="mt-1"><b>{foto.nome}</b>{foto.instagram && <span className="text-sol"> @{foto.instagram}</span>}</p>
        {origem(foto) && <p className="mt-0.5 flex items-center gap-1.5 text-sm text-white/70"><MapPin size={14} /> {origem(foto)}</p>}
      </div>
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
