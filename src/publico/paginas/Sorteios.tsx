import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import QRCode from 'qrcode'
import { ArrowLeft, ArrowUpRight, BadgeCheck, Check, ChevronRight, Gift, Loader2, Trophy } from 'lucide-react'
import { api, textoQr } from '../../shared/backend'
import { useAssinar, useConfig, useInstagram } from '../../shared/hooks'
import { Campo, Formas, IconeInstagram, Selo, Vazio } from '../../shared/ui/base'
import type { Participacao, Sorteio } from '../../shared/tipos'
import { limparInstagram } from '../../shared/util'
import { useT, type Chave } from '../i18n'

export function Sorteios() {
  const { t } = useT()
  const sorteios = useAssinar<Sorteio[] | null>((cb) => api.observarSorteios(cb), [], null)
  if (!sorteios) return <p className="text-suave">{t('carregando')}</p>
  const abertos = sorteios.filter((s) => s.status === 'aberto')
  const encerrados = sorteios.filter((s) => s.status === 'encerrado')
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="titulo-xl">{t('sorteios')}</h1>
      <p className="mt-2 max-w-[52ch] text-suave">{t('conferencia')}</p>

      <h2 className="mb-3 mt-7 text-lg font-black">{t('sorteiosAbertos')}</h2>
      {abertos.length ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {abertos.map((s) => (
            <Link key={s.id} to={`/sorteios/${s.id}`} className="group relative overflow-hidden rounded-3xl bg-radio p-5 text-white">
              <Formas className="pointer-events-none absolute -right-8 -top-8 h-36 w-36 opacity-60" />
              <Gift size={26} className="relative" />
              <p className="relative mt-6 text-xs font-bold uppercase tracking-widest text-white/80">{t('premio')}</p>
              <h3 className="relative mt-1 text-2xl font-black leading-tight">{s.premio || s.titulo}</h3>
              <p className="relative mt-1 text-sm text-white/85">{s.titulo}</p>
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
      <Link to="/sorteios" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-suave hover:text-tinta"><ArrowLeft size={16} /> {t('sorteios')}</Link>
      <section className="relative overflow-hidden rounded-3xl bg-[#111] p-6 text-white dark:bg-superficie">
        <Formas className="pointer-events-none absolute -right-6 -top-6 h-44 w-44" />
        <p className="relative text-xs font-bold uppercase tracking-widest text-white/60">{t('premio')}</p>
        <h1 className="relative mt-1 max-w-[16ch] font-display text-3xl font-black uppercase leading-[0.95]" style={{ fontStretch: '120%' }}>{sorteio.premio}</h1>
        <p className="relative mt-2 text-white/80">{sorteio.titulo}</p>
        {sorteio.descricao && <p className="relative mt-4 text-sm leading-relaxed text-white/70">{sorteio.descricao}</p>}
      </section>

      <div className="mt-6">
        {minha ? <MeuQr sorteio={sorteio} p={minha} />
          : sorteio.status === 'aberto' ? <Inscricao sorteio={sorteio} />
          : sorteio.ganhador && <div className="cartao flex items-center gap-3 p-4"><Trophy className="text-ambar" /> {t('ganhador')}: <b>{sorteio.ganhador.nome}</b></div>}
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
  const perfil = (() => { try { return JSON.parse(localStorage.getItem('rpj-perfil') ?? '{}') } catch { return {} } })()
  const [semInsta, setSemInsta] = useState(false)
  const [checks, setChecks] = useState({ seguiuRadio: false, seguiuCatau: false, curtiuComentou: false })
  const [dados, setDados] = useState({ nome: perfil.nome ?? '', clube: perfil.clube ?? '', instagram: perfil.instagram ?? '' })
  const [aceito, setAceito] = useState(false)
  const [verReg, setVerReg] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')

  const post = ig.radio?.ultimoPost?.link || `https://instagram.com/${config.instagram.radio}`
  const insta = limparInstagram(dados.instagram)
  const passosIg = !semInsta
    ? (!sorteio.exigeRadio || checks.seguiuRadio) && (!sorteio.exigeCatau || checks.seguiuCatau) && (!sorteio.exigeCurtirComentar || checks.curtiuComentou)
    : true
  const pronto = passosIg && dados.nome.trim() && (semInsta || insta) && aceito
  let n = 0

  async function enviar(e: FormEvent) {
    e.preventDefault()
    if (!pronto) return
    setEnviando(true); setErro('')
    try {
      await api.participar(sorteio.id, {
        nome: dados.nome.trim(), clube: dados.clube.trim(), instagram: semInsta ? '' : insta, semInstagram: semInsta,
        checks: semInsta ? { seguiuRadio: false, seguiuCatau: false, curtiuComentou: false } : checks,
      })
    } catch { setErro(t('erroEnvio')) } finally { setEnviando(false) }
  }

  const BotaoIg = ({ href, rotulo }: { href: string; rotulo: string }) => (
    <a href={href} target="_blank" rel="noreferrer" className="btn mb-2 w-full bg-gradient-to-r from-[#F58529] via-[#DD2A7B] to-[#8134AF] py-2.5 text-sm text-white">
      <IconeInstagram size={17} /> {rotulo} <ArrowUpRight size={16} />
    </a>
  )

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
        <Passo n={++n} feito={Boolean(dados.nome.trim() && (semInsta || insta))} titulo={t('passo4')}>
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <Campo rotulo={t('nome')}><input className="campo" value={dados.nome} maxLength={40} onChange={(e) => setDados({ ...dados, nome: e.target.value })} /></Campo>
              <Campo rotulo={t('clube')} opcional={t('opcional')}><input className="campo" value={dados.clube} maxLength={40} onChange={(e) => setDados({ ...dados, clube: e.target.value })} /></Campo>
            </div>
            {!semInsta && (
              <Campo rotulo={t('seuInsta')} erro={dados.instagram && !insta ? '@?' : ''}>
                <input className="campo" value={dados.instagram} placeholder="@seu.usuario" autoCapitalize="none" maxLength={60} onChange={(e) => setDados({ ...dados, instagram: e.target.value })} />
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
        {enviando ? <Loader2 size={20} className="animate-spin" /> : t('gerarQr')}
      </button>
    </form>
  )
}

export function MeuQr({ sorteio, p }: { sorteio: Sorteio; p: Participacao }) {
  const { t } = useT()
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (canvas.current) QRCode.toCanvas(canvas.current, textoQr(sorteio.id, p.uid, p.codigo), { width: 240, margin: 1, color: { dark: '#0A0A0A', light: '#FFFFFF' } })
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
      </div>
    </section>
  )
}
