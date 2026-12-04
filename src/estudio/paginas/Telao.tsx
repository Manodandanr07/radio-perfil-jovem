import { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import { Gift, MapPin, Trophy, Zap } from 'lucide-react'
import { api, ordenarRanking } from '../../shared/backend'
import { useAssinar, useConfig, useInstagram } from '../../shared/hooks'
import { forcarTema } from '../../shared/tema'
import { origem, type Foto, type Recado, type ResultadoQuiz, type Sorteio } from '../../shared/tipos'
import { AoVivoPonto, Espectro, Formas, Progresso } from '../../shared/ui/base'
import { LOGOS_CATAU, LogoRadio, urlCampori } from '../../shared/ui/marcas'
import { formatarNumero } from '../../shared/util'
import { NOME_MODELO } from '../sorteio'

const URL_APP = import.meta.env.VITE_URL_PUBLICO || 'https://radioperfiljovem.web.app'

type Slide =
  | { tipo: 'foto'; foto: Foto }
  | { tipo: 'recado'; texto: string; nome: string; origem: string; musica?: string }
  | { tipo: 'mensagem'; titulo: string; texto: string }

/**
 * Tela para TV/projetor. Tudo é controlado em Moderação → Telão:
 * o palco (fotos, recados, mensagem ou rodízio) e os blocos laterais (concurso, meta, QR, patrocinador).
 */
export function Telao() {
  const config = useConfig()
  const tl = config.telao
  const ig = useInstagram()
  const fotosTodas = useAssinar<Foto[]>((cb) => api.observarFotosAprovadas(cb), [], [])
  const lidos = useAssinar<Recado[]>((cb) => api.observarRecadosLidos(cb), [], [])
  const sorteios = useAssinar<Sorteio[]>((cb) => api.observarSorteios(cb), [], [])
  const [i, setI] = useState(0)

  useEffect(() => { forcarTema('escuro'); return () => forcarTema(null) }, [])
  useEffect(() => { const t = setInterval(() => setI((x) => x + 1), Math.max(4, tl.intervalo) * 1000); return () => clearInterval(t) }, [tl.intervalo])

  // Monta os slides do palco.
  const fotos = (tl.fotos === 'marcadas' ? fotosTodas.filter((f) => f.naTela) : fotosTodas).slice(0, 30).map((foto): Slide => ({ tipo: 'foto', foto }))
  const recados: Slide[] = [
    ...(tl.recadoFixo ? [{ tipo: 'recado' as const, ...tl.recadoFixo }] : []),
    ...lidos.slice(0, 6).map((r): Slide => ({ tipo: 'recado', texto: r.texto, nome: r.nome, origem: origem(r), musica: r.musica ? `${r.musica.titulo}${r.musica.artista ? ` · ${r.musica.artista}` : ''}` : undefined })),
  ]
  const mensagem: Slide[] = tl.mensagem.texto || tl.mensagem.titulo ? [{ tipo: 'mensagem', ...tl.mensagem }] : []
  let slides: Slide[]
  if (tl.palco === 'fotos') slides = fotos
  else if (tl.palco === 'recados') slides = tl.recadoFixo ? recados.slice(0, 1) : recados
  else if (tl.palco === 'mensagem') slides = mensagem
  else {
    // Rodízio: intercala as fontes ligadas.
    const fontes = [tl.modulos.fotos ? fotos : [], tl.modulos.recados ? recados : [], tl.modulos.mensagem ? mensagem : []].filter((f) => f.length)
    slides = []
    const max = Math.max(0, ...fontes.map((f) => f.length))
    for (let k = 0; k < max; k++) fontes.forEach((f) => { if (k < f.length || f === mensagem) slides.push(f[k % f.length]) })
  }
  const slide = slides.length ? slides[i % slides.length] : null

  const concurso = sorteios.find((s) => s.status === 'aberto')
  const lateral = (tl.modulos.concurso && concurso) || tl.modulos.meta && config.meta.ativa || tl.modulos.qr
  const seguidores = (config.meta.conta === 'catau' ? ig.catau : ig.radio)?.seguidores ?? 0

  return (
    <div className="grid h-dvh grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden bg-[#0B0B0C] text-white">
      <header>
        <div className="flex items-center gap-5 px-8 py-4">
          <LogoRadio tamanho={76} sempreEscuro gira={config.aoVivo.modo !== 'off' && config.marcas.logoGiraAoVivo} />
          <div>
            {config.aoVivo.modo !== 'off' && <AoVivoPonto texto="No ar" />}
            <p className="mt-1 font-display text-3xl font-black uppercase" style={{ fontStretch: '120%' }}>{config.programa.nome}</p>
          </div>
          <div className="ml-auto flex items-center gap-7">
            <img src={urlCampori(config.marcas, 'pt', 'selo')} alt="" className="h-16" />
            {tl.modulos.patrocinador && <img src={LOGOS_CATAU.catauLogoBranco} alt="Catau Camping" className="h-11" />}
          </div>
        </div>
        <Espectro className="h-2" />
      </header>

      <div className={`grid min-h-0 gap-6 p-8 ${lateral ? 'grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]' : 'grid-cols-1'}`}>
        <div className="relative min-h-0 overflow-hidden rounded-[32px] bg-[#151515]">
          {slide ? <Palco key={i % Math.max(1, slides.length)} s={slide} /> : <div className="grid h-full place-items-center"><LogoRadio tamanho={260} sempreEscuro /></div>}
        </div>
        {lateral && (
          <div className="flex min-h-0 flex-col gap-5">
            {tl.modulos.concurso && concurso && <BlocoConcurso s={concurso} />}
            {tl.modulos.meta && config.meta.ativa && (
              <div className="rounded-[28px] bg-white/[0.06] p-6 ring-1 ring-white/10">
                <p className="text-sm font-bold uppercase tracking-widest text-white/60">Meta coletiva · @{config.meta.conta === 'catau' ? config.instagram.catau : config.instagram.radio}</p>
                <p className="mt-1 text-2xl font-black">{config.meta.titulo}</p>
                <p className="mt-3 font-display text-5xl font-black tabular-nums" style={{ fontStretch: '115%' }}>{formatarNumero(seguidores)}<span className="text-2xl text-white/50"> / {formatarNumero(config.meta.alvo)}</span></p>
                <div className="mt-3"><Progresso valor={seguidores} alvo={config.meta.alvo} /></div>
              </div>
            )}
            {tl.modulos.qr && <BlocoQr />}
          </div>
        )}
      </div>

      {tl.modulos.patrocinador && (
        <div className="flex items-center gap-4 bg-catau-verde px-8 py-3 text-catau-off">
          <span className="text-sm font-bold uppercase tracking-[0.2em] text-catau-khaki">Apresentado por</span>
          <img src={LOGOS_CATAU.catauLogoBranco} alt="Catau Camping" className="h-7" />
          <span className="ml-auto text-lg font-semibold">Siga <b>@{config.instagram.catau}</b> e concorra nos concursos da rádio</span>
          <span className="h-full w-2 self-stretch bg-catau-laranja" />
        </div>
      )}
    </div>
  )
}

function Palco({ s }: { s: Slide }) {
  if (s.tipo === 'foto') {
    const f = s.foto
    return (
      <div className="telao-entra absolute inset-0">
        <img src={f.url} alt="" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-40 blur-2xl" />
        <img src={f.url} alt="" className="relative h-full w-full object-contain" />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-10 pt-28">
          {f.legenda && <p className="mb-2 text-3xl font-semibold">{f.legenda}</p>}
          <p className="text-4xl font-black">{f.nome}{f.instagram && <span className="ml-3 text-2xl font-bold text-sol">@{f.instagram}</span>}</p>
          {origem(f) && <p className="mt-1 flex items-center gap-2 text-2xl text-white/75"><MapPin size={24} /> {origem(f)}</p>}
        </div>
      </div>
    )
  }
  if (s.tipo === 'recado') {
    return (
      <div className="telao-entra relative flex h-full flex-col justify-center p-14">
        <Formas className="pointer-events-none absolute -right-10 -top-10 h-72 w-72 opacity-80" />
        <p className="relative text-lg font-bold uppercase tracking-[0.2em] text-white/55">Recado</p>
        {s.texto && <p className="relative mt-5 text-[3.4rem] font-semibold leading-[1.15]">“{s.texto}”</p>}
        {s.musica && <p className="relative mt-6 text-3xl text-sol">♪ {s.musica}</p>}
        <p className="relative mt-8 text-3xl"><b>{s.nome}</b> <span className="text-white/60">{s.origem}</span></p>
      </div>
    )
  }
  return (
    <div className="telao-entra relative flex h-full flex-col justify-center bg-radio p-14">
      <Formas className="pointer-events-none absolute -right-10 -top-10 h-80 w-80" />
      {s.titulo && <p className="relative font-display text-7xl font-black uppercase leading-[0.95]" style={{ fontStretch: '120%' }}>{s.titulo}</p>}
      {s.texto && <p className="relative mt-6 max-w-[30ch] text-4xl font-semibold leading-tight">{s.texto}</p>}
    </div>
  )
}

function BlocoConcurso({ s }: { s: Sorteio }) {
  const ranking = useAssinar<ResultadoQuiz[]>((cb) => s.modelo === 'quiz' ? api.observarRanking(s.id, cb) : () => {}, [s.id, s.modelo], [])
  const top = ordenarRanking(ranking).slice(0, 5)
  return (
    <div className="min-h-0 flex-1 overflow-hidden rounded-[28px] bg-sol p-6 text-[#141414]">
      <p className="flex items-center gap-2 text-sm font-black uppercase tracking-widest">{s.modelo === 'quiz' ? <Zap size={18} /> : <Gift size={18} />} {NOME_MODELO[s.modelo]}</p>
      <p className="mt-2 text-4xl font-black leading-tight">{s.premio || s.titulo}</p>
      {s.modelo === 'quiz' && top.length > 0 ? (
        <ol className="mt-4 space-y-2">
          {top.map((r, n) => (
            <li key={r.uid} className="flex items-baseline gap-3 text-2xl">
              <span className="w-8 font-display font-black">{n === 0 ? <Trophy size={24} className="inline" /> : `${n + 1}º`}</span>
              <span className="min-w-0 flex-1 truncate font-bold">{r.nome} <span className="font-normal opacity-70">{r.clube}</span></span>
              <span className="tabular-nums font-black">{r.acertos}/{r.total}</span>
            </li>
          ))}
        </ol>
      ) : <p className="mt-3 text-2xl font-semibold">Participe pelo app da rádio!</p>}
    </div>
  )
}

function BlocoQr() {
  const qr = useRef<HTMLCanvasElement>(null)
  useEffect(() => { if (qr.current) QRCode.toCanvas(qr.current, URL_APP, { width: 170, margin: 1 }) }, [])
  return (
    <div className="flex items-center gap-5 rounded-[28px] bg-white p-5 text-[#141414]">
      <canvas ref={qr} className="rounded-xl" />
      <div className="min-w-0 flex-1">
        <p className="text-3xl font-black leading-tight">Mande seu recado, sua música e sua foto</p>
        <p className="mt-1 truncate text-xl font-semibold text-radio">{URL_APP.replace(/^https?:\/\//, '')}</p>
      </div>
    </div>
  )
}
