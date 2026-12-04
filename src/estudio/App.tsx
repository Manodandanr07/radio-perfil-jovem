import { useState, type FormEvent, type ReactNode } from 'react'
import { BrowserRouter, NavLink, Navigate, Route, Routes } from 'react-router-dom'
import { Loader2, LogOut, Mic, Moon, ShieldCheck, Sun, Tv } from 'lucide-react'
import { api } from '../shared/backend'
import { useAssinar } from '../shared/hooks'
import { useTema } from '../shared/tema'
import type { Equipe } from '../shared/tipos'
import { Campo, Espectro } from '../shared/ui/base'
import { LogoCatau, LogoRadio } from '../shared/ui/marcas'
import { NoAr } from './paginas/NoAr'
import { Moderacao } from './paginas/Moderacao'
import { Telao } from './paginas/Telao'
import { Scanner } from './paginas/Scanner'

const BASE = import.meta.env.DEV ? '/estudio' : '/'
const caminho = () => window.location.pathname.replace(/^\/estudio/, '')

export function App() {
  const equipe = useAssinar<Equipe | null | undefined>((cb) => api.observarEquipe(cb), [], undefined)
  // Link de convite: abre sem login.
  const convite = /^\/convite\/([\w-]+)/.exec(caminho())
  if (convite) return <AceitarConvite token={convite[1]} logado={Boolean(equipe)} />
  if (equipe === undefined) return <div className="grid min-h-dvh place-items-center"><Loader2 className="animate-spin text-suave" /></div>
  if (!equipe) return <Login />
  return (
    <BrowserRouter basename={BASE}>
      <Routes>
        <Route path="/telao" element={<Telao />} />
        <Route path="*" element={
          <Layout equipe={equipe}>
            <Routes>
              <Route path="/" element={<NoAr equipe={equipe} />} />
              <Route path="/moderacao/*" element={equipe.papel === 'locutor' ? <Navigate to="/" /> : <Moderacao equipe={equipe} />} />
              <Route path="/scanner" element={<Scanner />} />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </Layout>
        } />
      </Routes>
    </BrowserRouter>
  )
}

function Layout({ equipe, children }: { equipe: Equipe; children: ReactNode }) {
  const { tema, alternar } = useTema()
  const modo = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-bold transition ${isActive ? 'bg-radio text-white' : 'text-suave hover:text-tinta'}`
  return (
    <div className="min-h-dvh">
      <header className="cabecalho sticky top-0 z-30">
        <div className="flex items-center gap-3 px-4 py-2.5">
          <LogoRadio tamanho={40} />
          <b className="hidden font-display text-sm font-black uppercase tracking-wide md:block" style={{ fontStretch: '115%' }}>Estúdio</b>
          <nav className="ml-2 flex gap-1 rounded-full bg-elevado p-1">
            <NavLink to="/" end className={modo}><Mic size={16} /> No Ar</NavLink>
            {equipe.papel !== 'locutor' && <NavLink to="/moderacao" className={modo}><ShieldCheck size={16} /> Moderação</NavLink>}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <span className="mr-2 hidden lg:block"><LogoCatau altura={24} /></span>
            <a href={`${BASE === '/' ? '' : BASE}/telao`} target="_blank" rel="noreferrer" className="hidden h-9 items-center gap-1.5 rounded-full border border-linha px-3 text-sm font-semibold text-suave hover:text-tinta sm:flex"><Tv size={16} /> Telão</a>
            <button onClick={alternar} className="grid h-9 w-9 place-items-center rounded-full border border-linha text-suave hover:text-tinta" aria-label="Alternar tema">
              {tema === 'escuro' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <button onClick={() => api.sairEquipe()} className="flex h-9 items-center gap-1.5 rounded-full border border-linha px-3 text-sm font-semibold text-suave hover:text-tinta" title={`${equipe.email} · ${equipe.papel}`}>
              <LogOut size={16} /> <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </div>
        <Espectro className="h-1" />
      </header>
      {api.demo && <p className="bg-sol px-4 py-1.5 text-center text-xs font-bold text-[#141414]">Modo demonstração — os dados ficam só neste navegador. Configure o Firebase para usar de verdade.</p>}
      <main className="p-4 lg:p-6">{children}</main>
    </div>
  )
}

function Cabeca({ titulo, sub }: { titulo: string; sub: string }) {
  return (
    <div className="mb-8 flex items-center gap-3">
      <LogoRadio tamanho={56} />
      <div><h1 className="text-2xl font-black uppercase" style={{ fontStretch: '120%' }}>{titulo}</h1><p className="text-sm text-suave">{sub}</p></div>
      <span className="ml-auto"><LogoCatau altura={22} /></span>
    </div>
  )
}

function Login() {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)
  async function entrar(e: FormEvent) {
    e.preventDefault()
    setErro(''); setCarregando(true)
    try { await api.entrarEquipe(email.trim(), senha) } catch (er) {
      const m = String((er as Error).message)
      setErro(/equipe/.test(m) ? m : 'E-mail ou senha incorretos.')
    } finally { setCarregando(false) }
  }
  return (
    <div className="grid min-h-dvh place-items-center p-6">
      <form onSubmit={entrar} className="w-full max-w-sm">
        <Cabeca titulo="Estúdio" sub="Acesso restrito à equipe" />
        <div className="flex flex-col gap-3">
          <input className="campo" type="email" autoComplete="username" placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input className="campo" type="password" autoComplete="current-password" placeholder="Senha" value={senha} onChange={(e) => setSenha(e.target.value)} required />
          {erro && <p className="text-sm font-semibold text-radio">{erro}</p>}
          <button className="btn-primario mt-1" disabled={carregando}>{carregando ? <Loader2 className="animate-spin" size={18} /> : 'Entrar'}</button>
          {api.demo && <p className="text-xs text-suave">Modo demonstração: qualquer e-mail e senha entram como administrador.</p>}
        </div>
      </form>
    </div>
  )
}

/** Página aberta pelo link de convite: a pessoa cria a própria senha e entra. */
function AceitarConvite({ token, logado }: { token: string; logado: boolean }) {
  const [f, setF] = useState({ nome: '', email: '', senha: '' })
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const irParaEstudio = () => { window.location.href = BASE }
  async function aceitar(e: FormEvent) {
    e.preventDefault()
    if (f.senha.length < 8) { setErro('A senha precisa ter pelo menos 8 caracteres.'); return }
    setErro(''); setEnviando(true)
    try { await api.aceitarConvite(token, { nome: f.nome.trim(), email: f.email.trim().toLowerCase(), senha: f.senha }); irParaEstudio() } catch (er) {
      setErro(String((er as Error).message || 'Não foi possível usar este convite.'))
    } finally { setEnviando(false) }
  }
  return (
    <div className="grid min-h-dvh place-items-center p-6">
      <form onSubmit={aceitar} className="w-full max-w-sm">
        <Cabeca titulo="Convite" sub="Entrar na equipe do estúdio" />
        {logado && <p className="mb-4 rounded-xl bg-sol/25 p-3 text-sm">Você já está conectado. <button type="button" onClick={irParaEstudio} className="font-bold underline">Ir para o estúdio</button></p>}
        <div className="flex flex-col gap-3">
          <Campo rotulo="Seu nome"><input className="campo" value={f.nome} maxLength={40} onChange={(e) => setF({ ...f, nome: e.target.value })} required /></Campo>
          <Campo rotulo="E-mail"><input className="campo" type="email" autoComplete="username" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required /></Campo>
          <Campo rotulo="Crie uma senha" dica="Pelo menos 8 caracteres."><input className="campo" type="password" autoComplete="new-password" value={f.senha} onChange={(e) => setF({ ...f, senha: e.target.value })} required /></Campo>
          {erro && <p className="text-sm font-semibold text-radio">{erro}</p>}
          <button className="btn-primario mt-1" disabled={enviando}>{enviando ? <Loader2 className="animate-spin" size={18} /> : 'Entrar na equipe'}</button>
        </div>
      </form>
    </div>
  )
}
