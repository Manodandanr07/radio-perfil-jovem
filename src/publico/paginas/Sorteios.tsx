import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import QRCode from 'qrcode'
import { ArrowLeft, ArrowUpRight, BadgeCheck, Camera, Check, ChevronRight, Clock, Gift, ImagePlus, Loader2, MessageSquareQuote, Timer, Trophy, Zap } from 'lucide-react'
import { api, ordenarRanking, textoQr } from '../../shared/backend'
import { useAssinar, useConfig, useInstagram, useRelogio } from '../../shared/hooks'
import { Campo, Formas, IconeInstagram, Selo, Vazio } from '../../shared/ui/base'
import type { EstadoQuiz, ModeloConcurso, Participacao, Remetente, ResultadoQuiz, Sorteio } from '../../shared/tipos'
import { hora, limparInstagram } from '../../shared/util'
import { useT, type Chave } from '../i18n'
import { CamposRemetente, perfil } from './Participar'

const ICONE: Record<ModeloConcurso, ReactNode> = {
  'pergunta-ouro': <Gift size={22} />, quiz: <Zap size={22} />, foto: <Camera size={22} />, frase: <MessageSquareQuote size={22} />,
}
const COR: Record<ModeloConcurso, string> = {
  'pergunta-ouro': 'bg-radio text-white', quiz: 'bg-[#141414] text-white dark:bg-superficie', foto: 'bg-laranja text-white', frase: 'bg-sol text-[#141414]',
}
const segundos = (ms: number) => `${(ms / 1000).toFixed(1).replace('.', ',')} s`

export function Sorteios() {
  const { t } = useT()
  const sorteios = useAssinar<Sorteio[] | null>((cb) => api.observarSorteios(cb), [], null)
  if (!sorteios) return <p className="text-suave">{t('carregando')}</p>
  const abertos = sorteios.filter((s) => s.status === 'aberto')
  const encerrados = sorteios.filter((s) => s.status === 'encerrado')
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="titulo-xl">{t('concursos')}</h1>
      <p className="mt-2 max-w-[52ch] text-suave">{t('conferencia')}</p>

      <h2 className="mb-3 mt-7 text-lg font-black">{t('concursosAbertos')}</h2>
      {abertos.length ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {abertos.map((s) => (
            <Link key={s.id} to={`/concursos/${s.id}`} className={`group relative overflow-hidden rounded-3xl p-5 ${COR[s.modelo]}`}>
              <Formas className="pointer-events-none absolute -right-8 -top-8 h-36 w-36 opacity-50" />
              <div className="relative flex items-center gap-2">
                {ICONE[s.modelo]}
                <span className="rounded-full bg-black/15 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider">{t(`m_${s.modelo}` as Chave)}</span>
              </div>
              <p className="relative mt-6 text-xs font-bold uppercase tracking-widest opacity-75">{t('premio')}</p>
              <h3 className="relative mt-1 text-2xl font-black leading-tight">{s.premio || s.titulo}</h3>
              <p className="relative mt-1 text-sm opacity-85">{t(`d_${s.modelo}` as Chave)}</p>
              <span className="relative mt-4 inline-flex items-center gap-1 font-display font-bold">{t('concorrer')} <ChevronRight size={18} className="transition group-hover:translate-x-1" /></span>
            </Link>
          ))}
        </div>
      ) : <Vazio icone={<Gift size={28} />} titulo={t('semSorteio')} texto={t('semSorteioSub')} />}

      {encerrados.length > 0 && (
        <>
          <h2 className="mb-3 mt-8 text-lg font-black">{t('encerrados')}</h2>
          <ul className="flex flex-col gap-2">
            {encerrados.map((s) => (
              <li key={s.id} className="cartao flex items-center gap-3 p-4">
                <Trophy size={20} className="flex-none text-ambar" />
                <div className="min-w-0 flex-1"><b className="block truncate">{s.premio || s.titulo}</b>
                  {s.ganhador && <span className="text-sm text-suave">{t('ganhador')}: {s.ganhador.nome}{s.ganhador.instagram && ` (@${s.ganhador.instagram})`}</span>}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}

export function SorteioDetalhe() {
  const { id = '' } = useParams()
  const { t } = useT()
  const sorteios = useAssinar<Sorteio[] | null>((cb) => api.observarSorteios(cb), [], null)
  const minha = useAssinar<Participacao | null | undefined>((cb) => api.observarMinhaParticipacao(id, cb), [id], undefined)
  const sorteio = sorteios?.find((s) => s.id === id)
  if (!sorteios || minha === undefined) return <p className="text-suave">{t('carregando')}</p>
  if (!sorteio) return <Vazio titulo={t('semSorteio')} />

  return (
    <div className="mx-auto max-w-xl">
      <Link to="/concursos" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-suave hover:text-tinta"><ArrowLeft size={16} /> {t('concursos')}</Link>
      <section className="palco relative overflow-hidden rounded-[28px] bg-[#0B0B0C] p-6 text-white">
        <Formas className="pointer-events-none absolute -right-6 -top-6 h-44 w-44" />
        <span className="relative inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider">{ICONE[sorteio.modelo]} {t(`m_${sorteio.modelo}` as Chave)}</span>
        <p className="relative mt-5 text-xs font-bold uppercase tracking-widest text-white/60">{t('premio')}</p>
        <h1 className="relative mt-1 max-w-[16ch] font-display text-3xl font-black uppercase leading-[0.95]" style={{ fontStretch: '120%' }}>{sorteio.premio}</h1>
        <p className="relative mt-2 text-white/80">{sorteio.titulo}</p>
        {sorteio.descricao && <p className="relative mt-4 text-sm leading-relaxed text-white/70">{sorteio.descricao}</p>}
        {sorteio.tema && <p className="relative mt-4 rounded-2xl bg-white/10 p-3 text-sm"><b className="text-sol">{t('tema')}:</b> {sorteio.tema}</p>}
      </section>

      <div className="mt-6 flex flex-col gap-6">
        {minha ? (
          <>
            {sorteio.modelo === 'quiz' && <AreaQuiz sorteio={sorteio} />}
            <MeuQr sorteio={sorteio} p={minha} />
          </>
        ) : sorteio.status === 'aberto' ? <Inscricao sorteio={sorteio} />
          : sorteio.ganhador && <div className="cartao flex items-center gap-3 p-4"><Trophy className="text-ambar" /> {t('ganhador')}: <b>{sorteio.ganhador.nome}</b></div>}
        {sorteio.modelo === 'quiz' && <Ranking sorteio={sorteio} />}
      </div>
    </div>
  )
}

function Passo({ n, feito, titulo, children }: { n: number; feito: boolean; titulo: string; children: ReactNode }) {
  return (
    <li className="flex gap-4">
      <span className={`grid h-8 w-8 flex-none place-items-center rounded-full font-display text-sm font-black ${feito ? 'bg-emerald-600 text-white' : 'bg-elevado text-suave'}`}>
        {feito ? <Check size={17} /> : n}
      </span>
      <div className="min-w-0 flex-1 pb-6">
        <p className="pt-1 font-semibold">{titulo}</p>
        <div className="mt-2.5">{children}</div>
      </div>
    </li>
  )
}

function Marcar({ ok, onChange, children }: { ok: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <label className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm font-semibold transition ${ok ? 'border-emerald-600 bg-emerald-600/10' : 'border-linha'}`}>
      <input type="checkbox" className="h-5 w-5 accent-emerald-600" checked={ok} onChange={(e) => onChange(e.target.checked)} /> {children}
    </label>
  )
}

function Inscricao({ sorteio }: { sorteio: Sorteio }) {
  const { t } = useT()
  const config = useConfig()
  const ig = useInstagram()
  const salvo = perfil.ler()
  const [semInsta, setSemInsta] = useState(false)
  const [checks, setChecks] = useState({ seguiuRadio: false, seguiuCatau: false, curtiuComentou: false })
  const [rem, setRem] = useState<Remetente>({ nome: salvo.nome ?? '', clube: salvo.clube ?? '', cidade: salvo.cidade ?? '', pais: salvo.pais ?? '' })
  const [instagram, setInstagram] = useState(salvo.instagram ?? '')
  const [resposta, setResposta] = useState('')
  const [foto, setFoto] = useState<{ file: File; url: string } | null>(null)
  const [aceito, setAceito] = useState(false)
  const [verReg, setVerReg] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')
  const input = useRef<HTMLInputElement>(null)

  const post = ig.radio?.ultimoPost?.link || `https://instagram.com/${config.instagram.radio}`
  const insta = limparInstagram(instagram)
  const passosIg = semInsta || ((!sorteio.exigeRadio || checks.seguiuRadio) && (!sorteio.exigeCatau || checks.seguiuCatau) && (!sorteio.exigeCurtirComentar || checks.curtiuComentou))
  const conteudo = sorteio.modelo === 'foto' ? Boolean(foto) : sorteio.modelo === 'frase' ? resposta.trim().length > 2 : true
  const pronto = passosIg && conteudo && rem.nome.trim() && (semInsta || insta) && aceito
  let n = 0

  async function enviar(e: FormEvent) {
    e.preventDefault()
    if (!pronto) return
    setEnviando(true); setErro('')
    try {
      const r = { nome: rem.nome.trim(), clube: rem.clube.trim(), cidade: rem.cidade.trim(), pais: rem.pais.trim() }
      perfil.salvar({ ...r, instagram: insta })
      await api.participar(sorteio.id, {
        ...r, instagram: semInsta ? '' : insta, semInstagram: semInsta,
        checks: semInsta ? { seguiuRadio: false, seguiuCatau: false, curtiuComentou: false } : checks,
        resposta: sorteio.modelo === 'frase' ? resposta.trim().slice(0, 300) : '',
      }, sorteio.modelo === 'foto' ? foto?.file : undefined)
    } catch { setErro(t('erroEnvio')) } finally { setEnviando(false) }
  }

  const BotaoIg = ({ href, rotulo }: { href: string; rotulo: string }) => (
    <a href={href} target="_blank" rel="noreferrer" className="btn mb-2 w-full bg-gradient-to-r from-[#F58529] via-[#DD2A7B] to-[#8134AF] py-2.5 text-sm text-white">
      <IconeInstagram size={17} /> {rotulo} <ArrowUpRight size={16} />
    </a>
  )
  const botao = sorteio.modelo === 'quiz' ? t('irQuiz') : sorteio.modelo === 'pergunta-ouro' ? t('gerarQr') : t('enviarParticipacao')

  return (
    <form onSubmit={enviar}>
      <h2 className="mb-4 text-lg font-black">{t('comoFunciona')}</h2>
      <ol>
        {!semInsta && sorteio.exigeRadio && (
          <Passo n={++n} feito={checks.seguiuRadio} titulo={t('passo1')}>
            <BotaoIg href={`https://instagram.com/${config.instagram.radio}`} rotulo={`@${config.instagram.radio}`} />
            <Marcar ok={checks.seguiuRadio} onChange={(v) => setChecks({ ...checks, seguiuRadio: v })}>{t('jaSigo')}</Marcar>
          </Passo>
        )}
        {!semInsta && sorteio.exigeCatau && (
          <Passo n={++n} feito={checks.seguiuCatau} titulo={t('passo2')}>
            <BotaoIg href={`https://instagram.com/${config.instagram.catau}`} rotulo={`@${config.instagram.catau}`} />
            <Marcar ok={checks.seguiuCatau} onChange={(v) => setChecks({ ...checks, seguiuCatau: v })}>{t('jaSigo')}</Marcar>
          </Passo>
        )}
        {!semInsta && sorteio.exigeCurtirComentar && (
          <Passo n={++n} feito={checks.curtiuComentou} titulo={t('passo3')}>
            <BotaoIg href={post} rotulo={t('abrirInstagram')} />
            <Marcar ok={checks.curtiuComentou} onChange={(v) => setChecks({ ...checks, curtiuComentou: v })}>{t('jaFiz')}</Marcar>
          </Passo>
        )}
        {sorteio.modelo === 'foto' && (
          <Passo n={++n} feito={Boolean(foto)} titulo={t('passoFoto')}>
            <input ref={input} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) setFoto({ file: f, url: URL.createObjectURL(f) }); e.target.value = '' }} />
            {foto ? (
              <button type="button" onClick={() => input.current?.click()} className="relative block w-full overflow-hidden rounded-2xl">
                <img src={foto.url} alt="" className="max-h-80 w-full object-cover" />
              </button>
            ) : (
              <button type="button" onClick={() => input.current?.click()} className="flex w-full flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-linha px-6 py-8 hover:border-laranja">
                <ImagePlus size={30} className="text-laranja" /><b>{t('escolherFotos')}</b>
              </button>
            )}
          </Passo>
        )}
        {sorteio.modelo === 'frase' && (
          <Passo n={++n} feito={resposta.trim().length > 2} titulo={t('passoFrase')}>
            <textarea className="campo min-h-[110px]" maxLength={300} value={resposta} onChange={(e) => setResposta(e.target.value)} placeholder={sorteio.tema} />
            <p className="mt-1 text-xs text-suave">{resposta.length}/300</p>
          </Passo>
        )}
        <Passo n={++n} feito={Boolean(rem.nome.trim() && (semInsta || insta))} titulo={t('passo4')}>
          <div className="flex flex-col gap-3">
            <CamposRemetente v={rem} onChange={setRem} />
            {!semInsta && (
              <Campo rotulo={t('seuInsta')} erro={instagram && !insta ? '@?' : ''}>
                <input className="campo" value={instagram} placeholder="@seu.usuario" autoCapitalize="none" maxLength={60} onChange={(e) => setInstagram(e.target.value)} />
              </Campo>
            )}
            <Marcar ok={semInsta} onChange={setSemInsta}>{t('semInsta')}</Marcar>
            {semInsta && <p className="text-xs text-suave">{t('semInstaDica')}</p>}
          </div>
        </Passo>
        <Passo n={++n} feito={aceito} titulo={t('passo5')}>
          {verReg ? <p className="mb-3 whitespace-pre-line rounded-xl bg-elevado p-3.5 text-sm text-suave">{sorteio.regulamento}</p>
            : <button type="button" onClick={() => setVerReg(true)} className="mb-3 text-sm font-semibold underline underline-offset-4">{t('verRegulamento')}</button>}
          <Marcar ok={aceito} onChange={setAceito}>{t('aceito')}</Marcar>
        </Passo>
      </ol>
      {erro && <p className="mb-3 rounded-xl bg-radio/10 px-4 py-3 text-sm font-semibold text-radio">{erro}</p>}
      <button className="btn-primario w-full py-4 text-lg" disabled={!pronto || enviando}>
        {enviando ? <Loader2 size={20} className="animate-spin" /> : botao}
      </button>
    </form>
  )
}

// ---------------------------------------------------------------- Quiz

function AreaQuiz({ sorteio }: { sorteio: Sorteio }) {
  const { t } = useT()
  useRelogio(15_000)
  const meu = useAssinar<ResultadoQuiz | null | undefined>((cb) => api.observarMeuResultado(sorteio.id, cb), [sorteio.id], undefined)
  const [jogando, setJogando] = useState<EstadoQuiz | null>(null)
  const [fim, setFim] = useState<EstadoQuiz | null>(null)
  const [erro, setErro] = useState('')
  const [comecando, setComecando] = useState(false)
  const q = sorteio.quiz
  const fechado = sorteio.status !== 'aberto' || Boolean(q.fechaEm && Date.now() > q.fechaEm)

  async function comecar() {
    setComecando(true); setErro('')
    try {
      const e = await api.iniciarQuiz(sorteio.id)
      if (e.fase === 'fim') setFim(e); else setJogando(e)
    } catch (er) { setErro(String((er as Error).message || t('erroEnvio'))) } finally { setComecando(false) }
  }

  if (jogando) return <JogoQuiz sorteio={sorteio} inicial={jogando} onFim={(e) => { setJogando(null); setFim(e) }} />
  if (meu === undefined) return null

  const resultado = fim?.fase === 'fim' ? fim : null
  if (meu || resultado) {
    const acertos = meu?.acertos ?? resultado?.acertos ?? 0
    const total = meu?.total ?? resultado?.total ?? 0
    const tempo = meu?.tempoMs ?? resultado?.tempoMs ?? 0
    const motivo = resultado?.motivo ?? meu?.motivo
    return (
      <section className="cartao overflow-hidden">
        <div className="bg-[#141414] p-6 text-center text-white">
          <Trophy size={30} className="mx-auto text-sol" />
          <p className="mt-2 text-sm font-bold uppercase tracking-widest text-white/60">{t('quizResultado')}</p>
          <p className="mt-1 font-display text-5xl font-black tabular-nums" style={{ fontStretch: '115%' }}>{acertos}<span className="text-2xl text-white/50">/{total}</span></p>
          <p className="text-sm text-white/70">{t('quizAcertos')} · {t('quizTempo')} {segundos(tempo)}</p>
        </div>
        {motivo && motivo !== 'concluiu' && (
          <p className="px-5 py-3 text-center text-sm font-semibold text-radio">
            {motivo === 'saiu' ? t('quizSaiu') : motivo === 'tempo' ? t('quizTempoEsgotado') : t('quizJaRespondeu')}
          </p>
        )}
      </section>
    )
  }

  return (
    <section className="cartao p-5">
      <h2 className="flex items-center gap-2 text-lg font-black"><Zap size={20} className="text-radio" /> {t('quizComo')}</h2>
      <ul className="mt-3 space-y-2 text-sm">
        <li className="flex gap-2"><b className="w-8 flex-none text-right tabular-nums">{q.totalPerguntas}</b> {t('quizRegra1')}</li>
        <li className="flex gap-2"><b className="w-8 flex-none text-right tabular-nums">{q.segundosPorPergunta}</b> {t('quizRegra2')}</li>
        <li className="flex gap-2"><b className="w-8 flex-none text-right tabular-nums">{q.classificados}</b> {t('quizRegra4')}</li>
        <li className="flex gap-2"><span className="w-8 flex-none" /> <span className="text-suave">{t('quizRegra3')} {t('quizMinimo')}: {q.minimoAcertos}.</span></li>
      </ul>
      {q.fechaEm && !fechado && <p className="mt-3 flex items-center gap-1.5 text-sm font-semibold"><Clock size={15} /> {t('quizFecha')} {hora(q.fechaEm)}</p>}
      <p className="mt-4 rounded-xl bg-radio/10 px-4 py-3 text-sm font-semibold text-radio">{t('quizAviso')}</p>
      {erro && <p className="mt-3 text-sm font-semibold text-radio">{erro}</p>}
      <button onClick={comecar} disabled={fechado || comecando} className="btn-primario mt-4 w-full py-4 text-lg">
        {comecando ? <Loader2 className="animate-spin" size={20} /> : fechado ? t('quizFechado') : <><Zap size={20} /> {t('quizComecar')}</>}
      </button>
    </section>
  )
}

/** A tela do quiz em si. Se a página for escondida (trocar de app/aba), o quiz é encerrado. */
function JogoQuiz({ sorteio, inicial, onFim }: { sorteio: Sorteio; inicial: EstadoQuiz; onFim: (e: EstadoQuiz) => void }) {
  const { t } = useT()
  const [estado, setEstado] = useState(inicial)
  const [enviando, setEnviando] = useState(false)
  const [restante, setRestante] = useState(inicial.fase === 'pergunta' ? inicial.restanteMs : 0)
  const ativo = useRef(true)
  const limite = useRef(Date.now() + restante)
  const fim = useRef(onFim)
  fim.current = onFim

  // Saiu da página (trocou de app/aba, fechou ou navegou para outra tela) → encerra.
  const montado = useRef(false)
  useEffect(() => {
    montado.current = true
    const sair = () => {
      if (!ativo.current) return
      ativo.current = false
      api.abandonarQuiz(sorteio.id)
      fim.current({ fase: 'fim', acertos: 0, total: 0, tempoMs: 0, motivo: 'saiu' })
    }
    const vis = () => { if (document.visibilityState === 'hidden') sair() }
    document.addEventListener('visibilitychange', vis)
    window.addEventListener('pagehide', sair)
    return () => {
      document.removeEventListener('visibilitychange', vis); window.removeEventListener('pagehide', sair)
      // Saiu da tela do quiz dentro do app. (O atraso evita encerrar na montagem dupla do modo de desenvolvimento.)
      montado.current = false
      setTimeout(() => { if (!montado.current) sair() }, 60)
    }
  }, [sorteio.id])

  async function responder(opcao: number | null) {
    if (enviando || !ativo.current) return
    setEnviando(true)
    try {
      const prox = await api.responderQuiz(sorteio.id, opcao)
      if (prox.fase === 'fim') { ativo.current = false; fim.current(prox); return }
      limite.current = Date.now() + prox.restanteMs
      setRestante(prox.restanteMs)
      setEstado(prox)
    } catch { ativo.current = false; fim.current({ fase: 'fim', acertos: 0, total: 0, tempoMs: 0, motivo: 'tempo' }) } finally { setEnviando(false) }
  }

  // Cronômetro da pergunta: zerou, responde "sem resposta".
  useEffect(() => {
    const i = setInterval(() => {
      const r = Math.max(0, limite.current - Date.now())
      setRestante(r)
      if (r <= 0) { clearInterval(i); responder(null) }
    }, 100)
    return () => clearInterval(i)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estado])

  if (estado.fase !== 'pergunta') return null
  const pct = (restante / (estado.segundos * 1000)) * 100
  return (
    <section className="palco overflow-hidden rounded-[28px] bg-[#0B0B0C] text-white" aria-live="polite">
      <div className="h-2 w-full bg-white/10"><div className="h-full bg-espectro transition-[width] duration-100 ease-linear" style={{ width: `${pct}%` }} /></div>
      <div className="p-6">
        <div className="flex items-center justify-between text-sm font-bold">
          <span className="text-white/60">{t('quizPergunta')} {estado.indice + 1} {t('quizDe')} {estado.total}</span>
          <span className={`flex items-center gap-1.5 tabular-nums ${restante < 4000 ? 'text-radio' : 'text-sol'}`}><Timer size={16} /> {Math.ceil(restante / 1000)}s</span>
        </div>
        <h2 className="mt-4 text-2xl font-black leading-snug">{estado.texto}</h2>
        <div className="mt-5 grid gap-2.5">
          {estado.opcoes.map((o, i) => (
            <button key={i} onClick={() => responder(i)} disabled={enviando}
              className="flex items-center gap-3 rounded-2xl bg-white/[0.07] px-4 py-4 text-left text-lg font-semibold ring-1 ring-white/10 transition hover:bg-white/15 active:scale-[0.99] disabled:opacity-60">
              <span className="grid h-8 w-8 flex-none place-items-center rounded-lg bg-white/10 font-display text-sm font-black">{'ABCD'[i]}</span> {o}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

function Ranking({ sorteio }: { sorteio: Sorteio }) {
  const { t } = useT()
  const lista = useAssinar<ResultadoQuiz[]>((cb) => api.observarRanking(sorteio.id, cb), [sorteio.id], [])
  const [eu, setEu] = useState('')
  useEffect(() => { api.garantirUid().then(setEu) }, [])
  const ranking = ordenarRanking(lista)
  if (!ranking.length) return null
  const minhaPos = ranking.findIndex((r) => r.uid === eu)
  let vagas = sorteio.quiz.classificados
  return (
    <section>
      <h2 className="mb-1 flex items-center gap-2 text-lg font-black"><Trophy size={18} className="text-ambar" /> {t('ranking')}</h2>
      <p className="mb-3 text-xs text-suave">{t('classificados')}: {sorteio.quiz.classificados} · {t('quizMinimo')}: {sorteio.quiz.minimoAcertos}</p>
      {minhaPos >= 10 && <p className="mb-2 text-sm font-semibold">{t('quizSuaPosicao')}: {minhaPos + 1}º</p>}
      <ol className="cartao divide-y divide-linha overflow-hidden">
        {ranking.slice(0, 10).map((r, i) => {
          const classificado = r.acertos >= sorteio.quiz.minimoAcertos && vagas-- > 0
          return (
            <li key={r.uid} className={`flex items-center gap-3 px-4 py-2.5 ${r.uid === eu ? 'bg-sol/15' : ''}`}>
              <span className={`w-7 text-center font-display text-lg font-black ${i < 3 ? 'text-radio' : 'text-suave'}`}>{i + 1}</span>
              <div className="min-w-0 flex-1"><b className="block truncate">{r.nome}</b><span className="block truncate text-xs text-suave">{r.clube}</span></div>
              {classificado && <Selo cor="verde"><BadgeCheck size={12} /></Selo>}
              <span className="text-right text-sm tabular-nums"><b>{r.acertos}/{r.total}</b><span className="block text-xs text-suave">{segundos(r.tempoMs)}</span></span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

export function MeuQr({ sorteio, p }: { sorteio: Sorteio; p: Participacao }) {
  const { t } = useT()
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (canvas.current) QRCode.toCanvas(canvas.current, textoQr(sorteio.id, p.uid, p.codigo), { width: 220, margin: 1, color: { dark: '#0A0A0A', light: '#FFFFFF' } })
  }, [sorteio.id, p.uid, p.codigo])
  const destaque = p.status === 'ganhador' || p.status === 'chamado'
  return (
    <section className={`rounded-3xl p-6 text-center ${destaque ? 'bg-sol text-[#141414]' : 'cartao'}`}>
      <h2 className="text-xl font-black">{t('meuQr')}</h2>
      <p className={`mx-auto mt-1 max-w-[34ch] text-sm ${destaque ? '' : 'text-suave'}`}>{t('meuQrSub')}</p>
      <div className="mx-auto mt-5 w-fit rounded-2xl bg-white p-3"><canvas ref={canvas} aria-label="QR code da participação" /></div>
      <p className="mt-3 font-mono text-sm tracking-widest opacity-70">{p.codigo.slice(0, 4).toUpperCase()}-{p.codigo.slice(4, 8).toUpperCase()}</p>
      <div className="mt-4 flex flex-col items-center gap-2">
        <Selo cor={p.status === 'ganhador' ? 'verde' : p.status === 'chamado' ? 'vermelho' : 'neutro'}>{t(`st_${p.status}` as Chave)}</Selo>
        {p.comentarioConfirmado && <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600"><BadgeCheck size={15} /> {t('comentarioOk')}</span>}
        <p className="text-sm font-semibold">{p.nome}{p.instagram && ` · @${p.instagram}`}</p>
        {p.fotoUrl && <img src={p.fotoUrl} alt="" className="mt-2 max-h-48 rounded-xl" />}
        {p.resposta && <p className="mt-2 max-w-[36ch] text-sm italic">“{p.resposta}”</p>}
      </div>
    </section>
  )
}
