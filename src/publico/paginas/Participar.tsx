import { useRef, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CheckCircle2, ExternalLink, ImagePlus, Loader2, Music2, X } from 'lucide-react'
import { api } from '../../shared/backend'
import { Campo } from '../../shared/ui/base'
import type { Remetente, TipoRecado } from '../../shared/tipos'
import { limparInstagram } from '../../shared/util'
import { useT, type Chave } from '../i18n'

type Aba = 'recado' | 'foto'

// Lembra nome, clube, cidade e país para não precisar digitar toda vez.
export const perfil = {
  ler: () => { try { return JSON.parse(localStorage.getItem('rpj-perfil') ?? '{}') as Partial<Remetente> & { instagram?: string } } catch { return {} } },
  salvar: (p: object) => localStorage.setItem('rpj-perfil', JSON.stringify({ ...perfil.ler(), ...p })),
}
const remetenteSalvo = (): Remetente => { const s = perfil.ler(); return { nome: s.nome ?? '', clube: s.clube ?? '', cidade: s.cidade ?? '', pais: s.pais ?? '' } }
const limpar = (r: Remetente): Remetente => ({ nome: r.nome.trim(), clube: r.clube.trim(), cidade: r.cidade.trim(), pais: r.pais.trim() })

function mensagemErro(e: unknown, t: (k: Chave) => string) {
  const msg = String((e as Error)?.message ?? e)
  return /permission|PERMISSION/.test(msg) ? t('erroLimite') : t('erroEnvio')
}

export function Participar() {
  const { t } = useT()
  const [params, setParams] = useSearchParams()
  const aba: Aba = params.get('aba') === 'foto' ? 'foto' : 'recado'
  return (
    <div className="mx-auto max-w-xl">
      <h1 className="titulo-xl">{t('participar')}</h1>
      <div className="mt-5 grid grid-cols-2 gap-1 rounded-full bg-elevado p-1" role="tablist">
        {(['recado', 'foto'] as const).map((a) => (
          <button key={a} role="tab" aria-selected={aba === a} onClick={() => setParams({ aba: a }, { replace: true })}
            className={`rounded-full py-2.5 text-sm font-bold transition ${aba === a ? 'bg-superficie text-tinta shadow-sm' : 'text-suave'}`}>
            {a === 'recado' ? t('mandarRecado') : t('foto')}
          </button>
        ))}
      </div>
      <div className="mt-6">
        {aba === 'recado' ? <MandarRecado key="r" /> : <EnviarFotos key="f" />}
      </div>
    </div>
  )
}

function Sucesso({ titulo, onOutro }: { titulo: string; onOutro: () => void }) {
  const { t } = useT()
  return (
    <div className="cartao flex flex-col items-center gap-3 px-6 py-10 text-center">
      <CheckCircle2 size={52} className="text-emerald-500" />
      <h2 className="text-2xl font-black">{titulo}</h2>
      <p className="max-w-[34ch] text-suave">{t('sucessoSub')}</p>
      <div className="mt-2 flex gap-2">
        <button onClick={onOutro} className="btn-fantasma">{t('enviarOutro')}</button>
        <Link to="/eu" className="btn-primario">{t('eu')}</Link>
      </div>
    </div>
  )
}

/** Nome, clube, cidade e país — iguais no recado, na foto e nos concursos. */
export function CamposRemetente({ v, onChange, erroNome }: { v: Remetente; onChange: (r: Remetente) => void; erroNome?: boolean }) {
  const { t } = useT()
  const campo = (k: keyof Remetente, max: number, extra: object = {}) => (
    <input className="campo" value={v[k]} maxLength={max} onChange={(e) => onChange({ ...v, [k]: e.target.value })} {...extra} />
  )
  return (
    <div className="grid grid-cols-2 gap-3">
      <Campo rotulo={t('nome')} erro={erroNome ? t('obrigatorio') : ''}>{campo('nome', 40, { autoComplete: 'given-name' })}</Campo>
      <Campo rotulo={t('clube')} opcional={t('opcional')}>{campo('clube', 40)}</Campo>
      <Campo rotulo={t('cidade')} opcional={t('opcional')}>{campo('cidade', 40, { autoComplete: 'address-level2' })}</Campo>
      <Campo rotulo={t('pais')} opcional={t('opcional')}>{campo('pais', 30, { autoComplete: 'country-name' })}</Campo>
    </div>
  )
}

const TIPOS: TipoRecado[] = ['recado', 'dedicatoria', 'aniversario', 'oracao', 'achados']

function MandarRecado() {
  const { t } = useT()
  const [tipo, setTipo] = useState<TipoRecado>('recado')
  const [rem, setRem] = useState<Remetente>(remetenteSalvo)
  const [texto, setTexto] = useState('')
  const [comMusica, setComMusica] = useState(false)
  const [musica, setMusica] = useState({ titulo: '', artista: '' })
  const [estado, setEstado] = useState<'form' | 'enviando' | 'ok'>('form')
  const [erro, setErro] = useState('')
  const [tentou, setTentou] = useState(false)

  const temMusica = comMusica && musica.titulo.trim().length > 0
  const busca = `${musica.titulo} ${musica.artista}`.trim()

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setTentou(true)
    if (!rem.nome.trim() || (!texto.trim() && !temMusica)) return
    setEstado('enviando'); setErro('')
    try {
      const r = limpar(rem)
      perfil.salvar(r)
      await api.criarRecado({
        ...r, tipo, texto: texto.trim().slice(0, 400),
        musica: temMusica ? { titulo: musica.titulo.trim().slice(0, 80), artista: musica.artista.trim().slice(0, 60) } : null,
      })
      setEstado('ok')
    } catch (er) { setErro(mensagemErro(er, t)); setEstado('form') }
  }
  if (estado === 'ok') {
    return <Sucesso titulo={t('sucessoRecado')} onOutro={() => { setEstado('form'); setTentou(false); setTexto(''); setComMusica(false); setMusica({ titulo: '', artista: '' }) }} />
  }

  return (
    <form onSubmit={enviar} className="flex flex-col gap-5" noValidate>
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">{t('tipo')}</legend>
        <div className="flex flex-wrap gap-2">
          {TIPOS.map((tp) => (
            <button type="button" key={tp} onClick={() => setTipo(tp)} aria-pressed={tipo === tp}
              className={`rounded-full border px-3.5 py-2 text-sm font-semibold transition ${tipo === tp ? 'border-tinta bg-tinta text-fundo' : 'border-linha hover:border-suave'}`}>
              {t(`t_${tp}` as Chave)}
            </button>
          ))}
        </div>
      </fieldset>

      <Campo rotulo={t('mensagem')} opcional={temMusica ? t('opcional') : undefined}
        erro={tentou && !texto.trim() && !temMusica ? t('textoOuMusica') : ''} dica={`${texto.length}/400`}>
        <textarea className="campo min-h-[130px]" value={texto} maxLength={400} onChange={(e) => setTexto(e.target.value)} />
      </Campo>

      {/* Música: opcional, marca e abre os campos. */}
      <div className={`rounded-2xl border transition ${comMusica ? 'border-radio/50 bg-radio/[0.04]' : 'border-linha'}`}>
        <label className="flex cursor-pointer items-center gap-3 p-4">
          <input type="checkbox" className="h-5 w-5 flex-none accent-[#E20000]" checked={comMusica} onChange={(e) => setComMusica(e.target.checked)} />
          <Music2 size={20} className="flex-none text-radio" />
          <span className="min-w-0">
            <b className="block">{t('querMusica')}</b>
            <span className="block text-xs text-suave">{t('querMusicaSub')}</span>
          </span>
        </label>
        {comMusica && (
          <div className="flex flex-col gap-3 border-t border-linha p-4">
            <div className="grid grid-cols-2 gap-3">
              <Campo rotulo={t('titulo')} erro={tentou && !musica.titulo.trim() && !texto.trim() ? t('obrigatorio') : ''}>
                <input className="campo" value={musica.titulo} maxLength={80} onChange={(e) => setMusica({ ...musica, titulo: e.target.value })} />
              </Campo>
              <Campo rotulo={t('artista')} opcional={t('opcional')}>
                <input className="campo" value={musica.artista} maxLength={60} onChange={(e) => setMusica({ ...musica, artista: e.target.value })} />
              </Campo>
            </div>
            {busca && (
              <a href={`https://www.youtube.com/results?search_query=${encodeURIComponent(busca)}`} target="_blank" rel="noreferrer"
                className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-suave underline underline-offset-4 hover:text-tinta">
                {t('ouvirYoutube')} <ExternalLink size={14} />
              </a>
            )}
          </div>
        )}
      </div>

      <CamposRemetente v={rem} onChange={setRem} erroNome={tentou && !rem.nome.trim()} />

      {erro && <p className="rounded-xl bg-radio/10 px-4 py-3 text-sm font-semibold text-radio">{erro}</p>}
      <button className="btn-primario py-4 text-lg" disabled={estado === 'enviando'}>
        {estado === 'enviando' ? <><Loader2 className="animate-spin" size={20} /> {t('enviando')}</> : t('enviarRecado')}
      </button>
    </form>
  )
}

function EnviarFotos() {
  const { t } = useT()
  const input = useRef<HTMLInputElement>(null)
  const [arquivos, setArquivos] = useState<{ file: File; url: string }[]>([])
  const [rem, setRem] = useState<Remetente>(remetenteSalvo)
  const [instagram, setInstagram] = useState(perfil.ler().instagram ?? '')
  const [legenda, setLegenda] = useState('')
  const [estado, setEstado] = useState<'form' | 'enviando' | 'ok'>('form')
  const [progresso, setProgresso] = useState(0)
  const [erro, setErro] = useState('')
  const [tentou, setTentou] = useState(false)

  function escolher(lista: FileList | null) {
    if (!lista) return
    const novos = Array.from(lista).filter((x) => x.type.startsWith('image/') && x.size < 25 * 1024 * 1024)
    setArquivos((a) => [...a, ...novos.map((file) => ({ file, url: URL.createObjectURL(file) }))].slice(0, 5))
  }
  async function enviar(e: FormEvent) {
    e.preventDefault()
    setTentou(true)
    if (!arquivos.length || !rem.nome.trim()) { setErro(!arquivos.length ? t('escolherFotos') : ''); return }
    setEstado('enviando'); setErro(''); setProgresso(0)
    const r = limpar(rem)
    const ig = limparInstagram(instagram)
    perfil.salvar({ ...r, instagram: ig })
    try {
      for (let i = 0; i < arquivos.length; i++) {
        await api.enviarFoto(arquivos[i].file, { ...r, instagram: ig, legenda: legenda.trim().slice(0, 140) })
        setProgresso(i + 1)
      }
      setEstado('ok'); setArquivos([])
    } catch (er) { setErro(mensagemErro(er, t)); setEstado('form') }
  }
  if (estado === 'ok') return <Sucesso titulo={t('sucessoFoto')} onOutro={() => { setEstado('form'); setTentou(false); setLegenda('') }} />

  return (
    <form onSubmit={enviar} className="flex flex-col gap-5" noValidate>
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => { escolher(e.target.files); e.target.value = '' }} />
      {arquivos.length < 5 && (
        <button type="button" onClick={() => input.current?.click()}
          className="flex flex-col items-center gap-2 rounded-3xl border-2 border-dashed border-linha px-6 py-9 text-center transition hover:border-laranja">
          <ImagePlus size={34} className="text-laranja" />
          <b className="font-display text-lg">{t('escolherFotos')}</b>
          <span className="text-sm text-suave">{t('ate5')}</span>
        </button>
      )}
      {arquivos.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {arquivos.map((a, i) => (
            <div key={a.url} className="relative aspect-square overflow-hidden rounded-xl bg-elevado">
              <img src={a.url} alt="" className="h-full w-full object-cover" />
              <button type="button" onClick={() => setArquivos(arquivos.filter((_, j) => j !== i))}
                className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-black/60 text-white" aria-label="Remover foto"><X size={15} /></button>
            </div>
          ))}
        </div>
      )}
      <Campo rotulo={t('legenda')} opcional={t('opcional')}><input className="campo" value={legenda} maxLength={140} onChange={(e) => setLegenda(e.target.value)} /></Campo>
      <CamposRemetente v={rem} onChange={setRem} erroNome={tentou && !rem.nome.trim()} />
      <Campo rotulo={t('seuInsta')} opcional={t('opcional')}>
        <input className="campo" value={instagram} placeholder="@" maxLength={40} autoCapitalize="none" onChange={(e) => setInstagram(e.target.value)} />
      </Campo>
      {erro && <p className="rounded-xl bg-radio/10 px-4 py-3 text-sm font-semibold text-radio">{erro}</p>}
      <button className="btn-primario py-4 text-lg" disabled={estado === 'enviando'}>
        {estado === 'enviando' ? <><Loader2 className="animate-spin" size={20} /> {progresso}/{arquivos.length}</> : t('enviarFotos')}
      </button>
    </form>
  )
}
