import { useEffect, useRef } from 'react'
import { Loader2, Pause, Play, RadioTower } from 'lucide-react'
import { api } from '../../shared/backend'
import { useAssinar, useConfig } from '../../shared/hooks'
import { AoVivoPonto, Vazio } from '../../shared/ui/base'
import type { ItemProgramacao, Pedido } from '../../shared/tipos'
import { hora } from '../../shared/util'
import { Fila } from '../comp/blocos'
import { usePlayer } from '../comp/player'
import { useT } from '../i18n'

export function AoVivo() {
  const { t } = useT()
  const config = useConfig()
  const { modo, youtubeId } = config.aoVivo
  const ta = config.tocandoAgora

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-8 [&>*]:min-w-0">
      <div className="flex flex-col gap-5">
        {modo === 'youtube' && youtubeId ? (
          <div className="overflow-hidden rounded-3xl bg-black">
            <div className="aspect-video">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&playsinline=1&rel=0&modestbranding=1`}
                title="Transmissão ao vivo da Rádio Perfil Jovem" className="h-full w-full border-0"
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
            </div>
          </div>
        ) : modo === 'audio' ? (
          <PlayerAudio />
        ) : (
          <div className="rounded-3xl border border-linha bg-superficie p-6">
            <Matriz ativo={false} />
            <div className="mt-5 flex items-start gap-3">
              <RadioTower className="mt-0.5 flex-none text-suave" size={22} />
              <div>
                <h1 className="text-xl font-black">{t('radioForaDoAr')}</h1>
                <p className="mt-1 text-sm text-suave">{t('radioForaDoArSub')}</p>
              </div>
            </div>
          </div>
        )}

        <section className="flex items-center gap-4 rounded-2xl border border-linha bg-superficie p-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              {modo !== 'off' && <AoVivoPonto texto={t('aoVivo')} />}
              <span className="rotulo">{config.programa.nome}{config.programa.locutor && ` · ${config.programa.locutor}`}</span>
            </div>
            <p className="mt-2 truncate font-display text-xl font-black">{ta.titulo || 'Rádio Perfil Jovem'}</p>
            {ta.artista && <p className="truncate text-sm text-suave">{ta.artista}</p>}
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-lg font-black">{t('proximas')}</h2>
          <Fila max={6} />
        </section>
      </div>

      <aside className="flex flex-col gap-6">
        <Tocadas />
        <Programacao />
      </aside>
    </div>
  )
}

function PlayerAudio() {
  const { t } = useT()
  const { tocando, carregando, erro, alternar } = usePlayer()
  return (
    <div className="rounded-3xl bg-[#0d0d0d] p-5 text-white ring-1 ring-white/5">
      <Matriz ativo={tocando} />
      <div className="mt-5 flex items-center gap-4">
        <button onClick={alternar} aria-label={tocando ? t('pause') : t('play')}
          className="grid h-16 w-16 flex-none place-items-center rounded-full bg-radio text-white shadow-lg shadow-radio/30 transition hover:scale-105 active:scale-95">
          {carregando ? <Loader2 size={26} className="animate-spin" /> : tocando ? <Pause size={26} /> : <Play size={26} className="translate-x-0.5" />}
        </button>
        <div>
          <p className="font-display text-lg font-black">{tocando ? t('aoVivo') : t('ouvir')}</p>
          <p className="text-sm text-white/60">{erro ? t('erroEnvio') : 'Rádio Perfil Jovem · Campori 2027'}</p>
        </div>
      </div>
    </div>
  )
}

/** Visualizador em pontos (decorativo): sobe e desce enquanto a rádio toca. */
function Matriz({ ativo }: { ativo: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const ativoRef = useRef(ativo)
  ativoRef.current = ativo
  useEffect(() => {
    const c = canvas.current!
    const ctx = c.getContext('2d')!
    const reduzir = matchMedia('(prefers-reduced-motion: reduce)').matches
    const COL = 28, LIN = 10
    const alturas = Array.from({ length: COL }, () => 1)
    let raf = 0, t = 0
    const cores = ['#E20000', '#F26419', '#FF9F1C', '#FFD400']
    function desenhar() {
      const dpr = devicePixelRatio || 1
      const w = c.clientWidth, h = c.clientHeight
      if (c.width !== w * dpr) { c.width = w * dpr; c.height = h * dpr }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      const dx = w / COL, dy = h / LIN, r = Math.min(dx, dy) * 0.26
      t += 0.045
      for (let i = 0; i < COL; i++) {
        const alvo = ativoRef.current && !reduzir
          ? 2 + (Math.sin(t * 1.7 + i * 0.55) * 0.5 + 0.5) * (LIN - 4) * (0.55 + 0.45 * Math.sin(t * 0.6 + i * 1.3)) + Math.random() * 1.5
          : 1 + (i % 5 === 2 ? 1 : 0)
        alturas[i] += (alvo - alturas[i]) * 0.18
        for (let j = 0; j < LIN; j++) {
          const aceso = LIN - j <= alturas[i]
          ctx.beginPath()
          ctx.arc(i * dx + dx / 2, j * dy + dy / 2, r, 0, Math.PI * 2)
          ctx.fillStyle = aceso ? cores[Math.min(3, Math.floor(((LIN - j) / LIN) * 4))] : 'rgba(128,128,128,.18)'
          ctx.fill()
        }
      }
      raf = requestAnimationFrame(desenhar)
    }
    desenhar()
    return () => cancelAnimationFrame(raf)
  }, [])
  return <canvas ref={canvas} className="h-36 w-full sm:h-44" aria-hidden="true" />
}

function Tocadas() {
  const { t } = useT()
  const tocadas = useAssinar<Pedido[]>((cb) => api.observarTocadas(cb), [], [])
  if (!tocadas.length) return null
  return (
    <section>
      <h2 className="mb-3 text-lg font-black">{t('tocouRecente')}</h2>
      <ul className="flex flex-col gap-2">
        {tocadas.slice(0, 6).map((p) => (
          <li key={p.id} className="flex items-center gap-3 text-sm">
            <span className="w-12 flex-none tabular-nums text-suave">{hora(p.tocouEm)}</span>
            <span className="min-w-0 truncate"><b>{p.titulo}</b> <span className="text-suave">· {p.artista}</span></span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Programacao() {
  const { t } = useT()
  const itens = useAssinar<ItemProgramacao[]>((cb) => api.observarProgramacao(cb), [], [])
  const hoje = new Date().toISOString().slice(0, 10)
  const doDia = itens.filter((i) => i.dia === hoje)
  const lista = doDia.length ? doDia : itens.slice(0, 8)
  const agora = new Date().toTimeString().slice(0, 5)
  const atual = [...lista].reverse().find((i) => i.hora <= agora)
  return (
    <section>
      <h2 className="mb-3 text-lg font-black">{t('programacao')}</h2>
      {!lista.length ? <Vazio titulo={t('semProgramacao')} /> : (
        <ol className="relative flex flex-col gap-1 border-l-2 border-linha pl-4">
          {lista.map((i) => {
            const eAtual = i === atual
            return (
              <li key={i.id} className={`relative rounded-xl px-3 py-2.5 ${eAtual ? 'bg-radio text-white' : ''}`}>
                <span className={`absolute -left-[23px] top-4 h-3 w-3 rounded-full border-2 ${eAtual ? 'border-radio bg-sol' : 'border-linha bg-fundo'}`} />
                <p className={`text-xs font-bold tabular-nums ${eAtual ? 'text-white/80' : 'text-suave'}`}>{i.hora}</p>
                <p className="font-semibold">{i.titulo}</p>
                {i.descricao && <p className={`text-sm ${eAtual ? 'text-white/85' : 'text-suave'}`}>{i.descricao}</p>}
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}
