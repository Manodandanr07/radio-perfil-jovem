import { useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Check, CheckCircle2, ImagePlus, Loader2, Music2, Plus, Search, X } from 'lucide-react'
import { api } from '../../shared/backend'
import { useAssinar } from '../../shared/hooks'
import { Campo } from '../../shared/ui/base'
import type { Musica, Pedido, TipoRecado } from '../../shared/tipos'
import { limparInstagram } from '../../shared/util'
import { useVotar } from '../comp/blocos'
import { useT, type Chave } from '../i18n'

type Aba = 'musica' | 'recado' | 'foto'

// Lembra nome e clube para não precisar digitar toda vez.
const perfil = {
  ler: () => { try { return JSON.parse(localStorage.getItem('rpj-perfil') ?? '{}') as { nome?: string; clube?: string; cidade?: string; pais?: string; instagram?: string } } catch { return {} } },
  salvar: (p: object) => localStorage.setItem('rpj-perfil', JSON.stringify({ ...perfil.ler(), ...p })),
}

function mensagemErro(e: unknown, t: (k: Chave) => string) {
  const msg = String((e as Error)?.message ?? e)
  return /permission|PERMISSION/.test(msg) ? t('erroLimite') : t('erroEnvio')
}

export function Participar() {
  const { t } = useT()
  const [params, setParams] = useSearchParams()
  const aba = (params.get('aba') as Aba) || 'musica'
  const abas: { id: Aba; rotulo: string }[] = [
    { id: 'musica', rotulo: t('musica') }, { id: 'recado', rotulo: t('recado') }, { id: 'foto', rotulo: t('foto') },
  ]
  return (
    <div className="mx-auto max-w-xl">
      <h1 className="titulo-xl">{t('participar')}</h1>
      <div className="mt-5 grid grid-cols-3 gap-1 rounded-2xl bg-elevado p-1" role="tablist">
        {abas.map((a) => (
          <button key={a.id} role="tab" aria-selected={aba === a.id} onClick={() => setParams({ aba: a.id }, { replace: true })}
            className={`rounded-xl py-2.5 font-display text-sm font-bold transition ${aba === a.id ? 'bg-superficie text-tinta shadow-sm' : 'text-suave'}`}>
            {a.rotulo}
          </button>
        ))}
      </div>
      <div className="mt-6">
        {aba === 'musica' && <PedirMusica key="m" />}
        {aba === 'recado' && <MandarRecado key="r" />}
        {aba === 'foto' && <EnviarFotos key="f" />}
      </div>
    </div>
  )
}

function Sucesso({ titulo, onOutro }: { titulo: string; onOutro: () => void }) {
  const { t } = useT()
  return (
    <div className="flex flex-col items-center gap-3 rounded-3xl border border-linha bg-superficie px-6 py-10 text-center">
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

const normalizar = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

function PedirMusica() {
  const { t } = useT()
  const catalogo = useAssinar<Musica[]>((cb) => api.observarCatalogo(cb), [], [])
  const fila = useAssinar<Pedido[]>((cb) => api.observarFila(cb), [], [])
  const { meus, votar } = useVotar()
  const [busca, setBusca] = useState('')
  const [escolhida, setEscolhida] = useState<Musica | null>(null)
  const [livre, setLivre] = useState(false)
  const salvo = perfil.ler()
  const [f, setF] = useState({ titulo: '', artista: '', nome: salvo.nome ?? '', clube: salvo.clube ?? '', dedicatoria: '' })
  const [estado, setEstado] = useState<'form' | 'enviando' | 'ok'>('form')
  const [erro, setErro] = useState('')
  const [tentou, setTentou] = useState(false)

  const resultados = useMemo(() => {
    const q = normalizar(busca.trim())
    const base = q ? catalogo.filter((m) => normalizar(`${m.titulo} ${m.artista}`).includes(q)) : catalogo
    return base.slice(0, 30)
  }, [busca, catalogo])
  const naFila = escolhida && fila.find((p) => p.musicaId === escolhida.id)

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setTentou(true)
    const titulo = escolhida?.titulo ?? f.titulo.trim()
    if (!titulo || !f.nome.trim()) return
    setEstado('enviando'); setErro('')
    try {
      perfil.salvar({ nome: f.nome.trim(), clube: f.clube.trim() })
      await api.criarPedido({
        musicaId: escolhida?.id ?? null, titulo, artista: escolhida?.artista ?? f.artista.trim(),
        nome: f.nome.trim(), clube: f.clube.trim(), dedicatoria: f.dedicatoria.trim().slice(0, 200),
      })
      setEstado('ok')
    } catch (er) { setErro(mensagemErro(er, t)); setEstado('form') }
  }
  if (estado === 'ok') return <Sucesso titulo={t('sucessoPedido')} onOutro={() => { setEstado('form'); setEscolhida(null); setLivre(false); setTentou(false); setF((x) => ({ ...x, dedicatoria: '', titulo: '', artista: '' })) }} />

  if (!escolhida && !livre) {
    return (
      <div>
        <label className="relative block">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-suave" />
          <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder={t('buscarMusica')} className="campo pl-11" autoComplete="off" />
        </label>
        <ul className="mt-3 divide-y divide-linha overflow-hidden rounded-2xl border border-linha bg-superficie">
          {resultados.map((m) => (
            <li key={m.id}>
              <button onClick={() => setEscolhida(m)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-elevado">
                <span className="grid h-9 w-9 flex-none place-items-center rounded-lg bg-elevado text-suave"><Music2 size={17} /></span>
                <span className="min-w-0 flex-1"><b className="block truncate">{m.titulo}</b><span className="block truncate text-sm text-suave">{m.artista}</span></span>
                {fila.some((p) => p.musicaId === m.id) && <span className="rounded-md bg-sol/25 px-2 py-0.5 text-[10px] font-bold uppercase">{t('ps_aprovado')}</span>}
              </button>
            </li>
          ))}
          {!resultados.length && <li className="px-4 py-6 text-center text-sm text-suave">—</li>}
        </ul>
        <button onClick={() => setLivre(true)} className="mt-3 text-sm font-semibold text-suave underline underline-offset-4 hover:text-tinta">{t('naoAchei')}</button>
      </div>
    )
  }

  return (
    <form onSubmit={enviar} className="flex flex-col gap-4" noValidate>
      {escolhida ? (
        <div className="flex items-center gap-3 rounded-2xl bg-radio p-4 text-white">
          <Music2 size={22} className="flex-none" />
          <div className="min-w-0 flex-1"><b className="block truncate font-display text-lg">{escolhida.titulo}</b><span className="text-sm text-white/80">{escolhida.artista}</span></div>
          <button type="button" onClick={() => setEscolhida(null)} className="grid h-9 w-9 place-items-center rounded-lg bg-white/15" aria-label="Trocar música"><X size={18} /></button>
        </div>
      ) : (
        <>
          <Campo rotulo={t('titulo')} erro={tentou && !f.titulo.trim() ? t('obrigatorio') : ''}>
            <input className="campo" value={f.titulo} maxLength={80} onChange={(e) => setF({ ...f, titulo: e.target.value })} />
          </Campo>
          <Campo rotulo={t('artista')} opcional={t('opcional')}>
            <input className="campo" value={f.artista} maxLength={60} onChange={(e) => setF({ ...f, artista: e.target.value })} />
          </Campo>
        </>
      )}

      {naFila ? (
        <div className="rounded-2xl border border-ambar/60 bg-ambar/10 p-4">
          <b>{t('jaNaFila')}</b>
          <p className="mt-1 text-sm text-suave">{t('jaNaFilaSub')}</p>
          <button type="button" disabled={meus.includes(naFila.id)} onClick={() => votar(naFila.id).then(() => setEstado('ok'))} className="btn-sol mt-3">
            {meus.includes(naFila.id) ? <><Check size={18} /> {t('votado')}</> : <><Plus size={18} /> {t('tambemQuero')} ({naFila.votos})</>}
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3">
            <Campo rotulo={t('nome')} erro={tentou && !f.nome.trim() ? t('obrigatorio') : ''}>
              <input className="campo" value={f.nome} maxLength={40} autoComplete="given-name" onChange={(e) => setF({ ...f, nome: e.target.value })} />
            </Campo>
            <Campo rotulo={t('clube')} opcional={t('opcional')}>
              <input className="campo" value={f.clube} maxLength={40} onChange={(e) => setF({ ...f, clube: e.target.value })} />
            </Campo>
          </div>
          <Campo rotulo={t('dedicatoria')} opcional={t('opcional')} dica={t('dedicatoriaDica')}>
            <textarea className="campo min-h-[84px]" value={f.dedicatoria} maxLength={200} onChange={(e) => setF({ ...f, dedicatoria: e.target.value })} />
          </Campo>
          {erro && <p className="rounded-xl bg-radio/10 px-4 py-3 text-sm font-semibold text-radio">{erro}</p>}
          <button className="btn-primario py-4 text-lg" disabled={estado === 'enviando'}>
            {estado === 'enviando' ? <><Loader2 className="animate-spin" size={20} /> {t('enviando')}</> : t('enviarPedido')}
          </button>
        </>
      )}
    </form>
  )
}

const TIPOS: TipoRecado[] = ['recado', 'dedicatoria', 'aniversario', 'oracao', 'achados']

function MandarRecado() {
  const { t } = useT()
  const salvo = perfil.ler()
  const [f, setF] = useState({ tipo: 'recado' as TipoRecado, nome: salvo.nome ?? '', clube: salvo.clube ?? '', cidade: salvo.cidade ?? '', pais: salvo.pais ?? '', texto: '' })
  const [estado, setEstado] = useState<'form' | 'enviando' | 'ok'>('form')
  const [erro, setErro] = useState('')
  const [tentou, setTentou] = useState(false)

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setTentou(true)
    if (!f.nome.trim() || !f.texto.trim()) return
    setEstado('enviando'); setErro('')
    try {
      const d = { ...f, nome: f.nome.trim(), clube: f.clube.trim(), cidade: f.cidade.trim(), pais: f.pais.trim(), texto: f.texto.trim().slice(0, 400) }
      perfil.salvar({ nome: d.nome, clube: d.clube, cidade: d.cidade, pais: d.pais })
      await api.criarRecado(d)
      setEstado('ok')
    } catch (er) { setErro(mensagemErro(er, t)); setEstado('form') }
  }
  if (estado === 'ok') return <Sucesso titulo={t('sucessoRecado')} onOutro={() => { setEstado('form'); setTentou(false); setF((x) => ({ ...x, texto: '' })) }} />

  return (
    <form onSubmit={enviar} className="flex flex-col gap-4" noValidate>
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">{t('tipo')}</legend>
        <div className="flex flex-wrap gap-2">
          {TIPOS.map((tp) => (
            <button type="button" key={tp} onClick={() => setF({ ...f, tipo: tp })} aria-pressed={f.tipo === tp}
              className={`rounded-full border px-3.5 py-2 text-sm font-semibold transition ${f.tipo === tp ? 'border-laranja bg-laranja text-white' : 'border-linha hover:border-ambar'}`}>
              {t(`t_${tp}` as Chave)}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="grid grid-cols-2 gap-3">
        <Campo rotulo={t('nome')} erro={tentou && !f.nome.trim() ? t('obrigatorio') : ''}>
          <input className="campo" value={f.nome} maxLength={40} autoComplete="given-name" onChange={(e) => setF({ ...f, nome: e.target.value })} />
        </Campo>
        <Campo rotulo={t('clube')} opcional={t('opcional')}>
          <input className="campo" value={f.clube} maxLength={40} onChange={(e) => setF({ ...f, clube: e.target.value })} />
        </Campo>
        <Campo rotulo={t('cidade')} opcional={t('opcional')}>
          <input className="campo" value={f.cidade} maxLength={40} onChange={(e) => setF({ ...f, cidade: e.target.value })} />
        </Campo>
        <Campo rotulo={t('pais')} opcional={t('opcional')}>
          <input className="campo" value={f.pais} maxLength={30} autoComplete="country-name" onChange={(e) => setF({ ...f, pais: e.target.value })} />
        </Campo>
      </div>
      <Campo rotulo={t('mensagem')} erro={tentou && !f.texto.trim() ? t('obrigatorio') : ''} dica={`${f.texto.length}/400`}>
        <textarea className="campo min-h-[130px]" value={f.texto} maxLength={400} onChange={(e) => setF({ ...f, texto: e.target.value })} />
      </Campo>
      {erro && <p className="rounded-xl bg-radio/10 px-4 py-3 text-sm font-semibold text-radio">{erro}</p>}
      <button className="btn-primario py-4 text-lg" disabled={estado === 'enviando'}>
        {estado === 'enviando' ? <><Loader2 className="animate-spin" size={20} /> {t('enviando')}</> : t('enviarRecado')}
      </button>
    </form>
  )
}

function EnviarFotos() {
  const { t } = useT()
  const salvo = perfil.ler()
  const input = useRef<HTMLInputElement>(null)
  const [arquivos, setArquivos] = useState<{ file: File; url: string }[]>([])
  const [f, setF] = useState({ nome: salvo.nome ?? '', instagram: salvo.instagram ?? '', legenda: '' })
  const [estado, setEstado] = useState<'form' | 'enviando' | 'ok'>('form')
  const [progresso, setProgresso] = useState(0)
  const [erro, setErro] = useState('')

  function escolher(lista: FileList | null) {
    if (!lista) return
    const novos = Array.from(lista).filter((x) => x.type.startsWith('image/') && x.size < 25 * 1024 * 1024)
    setArquivos((a) => [...a, ...novos.map((file) => ({ file, url: URL.createObjectURL(file) }))].slice(0, 5))
  }
  async function enviar(e: FormEvent) {
    e.preventDefault()
    if (!arquivos.length || !f.nome.trim()) { setErro(t('obrigatorio')); return }
    setEstado('enviando'); setErro(''); setProgresso(0)
    const instagram = limparInstagram(f.instagram)
    perfil.salvar({ nome: f.nome.trim(), instagram })
    try {
      for (let i = 0; i < arquivos.length; i++) {
        await api.enviarFoto(arquivos[i].file, { nome: f.nome.trim(), instagram, legenda: f.legenda.trim().slice(0, 140) })
        setProgresso(i + 1)
      }
      setEstado('ok'); setArquivos([])
    } catch (er) { setErro(mensagemErro(er, t)); setEstado('form') }
  }
  if (estado === 'ok') return <Sucesso titulo={t('sucessoFoto')} onOutro={() => setEstado('form')} />

  return (
    <form onSubmit={enviar} className="flex flex-col gap-4" noValidate>
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => { escolher(e.target.files); e.target.value = '' }} />
      {arquivos.length < 5 && (
        <button type="button" onClick={() => input.current?.click()}
          className="flex flex-col items-center gap-2 rounded-3xl border-2 border-dashed border-linha px-6 py-9 text-center transition hover:border-ambar">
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
      <div className="grid grid-cols-2 gap-3">
        <Campo rotulo={t('nome')}><input className="campo" value={f.nome} maxLength={40} onChange={(e) => setF({ ...f, nome: e.target.value })} /></Campo>
        <Campo rotulo={t('seuInsta')} opcional={t('opcional')}><input className="campo" value={f.instagram} placeholder="@" maxLength={40} autoCapitalize="none" onChange={(e) => setF({ ...f, instagram: e.target.value })} /></Campo>
      </div>
      <Campo rotulo={t('legenda')} opcional={t('opcional')}><input className="campo" value={f.legenda} maxLength={140} onChange={(e) => setF({ ...f, legenda: e.target.value })} /></Campo>
      {erro && <p className="rounded-xl bg-radio/10 px-4 py-3 text-sm font-semibold text-radio">{erro}</p>}
      <button className="btn-primario py-4 text-lg" disabled={estado === 'enviando'}>
        {estado === 'enviando' ? <><Loader2 className="animate-spin" size={20} /> {progresso}/{arquivos.length}</> : t('enviarFotos')}
      </button>
    </form>
  )
}
