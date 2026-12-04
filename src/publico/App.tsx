import { BrowserRouter, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useEffect, type ReactNode } from 'react'
import { AlertTriangle, Gift, Home, Images, Info, Loader2, Mic2, Moon, Pause, Play, Sun, User } from 'lucide-react'
import { IdiomaProvider, useT } from './i18n'
import { PlayerProvider, usePlayer } from './comp/player'
import { LogoCatau, LogoRadio } from '../shared/ui/marcas'
import { AoVivoPonto, Espectro } from '../shared/ui/base'
import { useConfig } from '../shared/hooks'
import { useTema } from '../shared/tema'
import { api } from '../shared/backend'
import { Inicio } from './paginas/Inicio'
import { MuralPagina } from './paginas/Mural'
import { Participar } from './paginas/Participar'
import { Sorteios, SorteioDetalhe } from './paginas/Sorteios'
import { Eu } from './paginas/Eu'

// Em desenvolvimento o app fica em /publico/; publicado, fica na raiz do site.
const BASE = import.meta.env.DEV ? '/publico' : '/'

export function App() {
  return (
    <IdiomaProvider>
      <PlayerProvider>
        <BrowserRouter basename={BASE}>
          <Layout>
            <Routes>
              <Route path="/" element={<Inicio />} />
              <Route path="/mural" element={<MuralPagina />} />
              <Route path="/participar" element={<Participar />} />
              <Route path="/concursos" element={<Sorteios />} />
              <Route path="/concursos/:id" element={<SorteioDetalhe />} />
              <Route path="/sorteios/:id" element={<RedirecionaConcurso />} />
              <Route path="/sorteios" element={<Navigate to="/concursos" replace />} />
              <Route path="/eu" element={<Eu />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
        </BrowserRouter>
      </PlayerProvider>
    </IdiomaProvider>
  )
}

function RedirecionaConcurso() {
  const { pathname } = useLocation()
  return <Navigate to={pathname.replace('/sorteios/', '/concursos/')} replace />
}

function Layout({ children }: { children: ReactNode }) {
  const { t } = useT()
  const { tema, alternar } = useTema()
  const config = useConfig()
  const { pathname } = useLocation()
  const noAr = config.aoVivo.modo !== 'off'
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])

  const abas = [
    { to: '/', icone: Home, rotulo: t('inicio') },
    { to: '/mural', icone: Images, rotulo: t('mural') },
    { to: '/participar', icone: Mic2, rotulo: t('participar') },
    { to: '/concursos', icone: Gift, rotulo: t('concursos') },
    { to: '/eu', icone: User, rotulo: t('eu') },
  ]

  return (
    <div className="min-h-dvh pb-[calc(92px+env(safe-area-inset-bottom))] lg:pb-12">
      <header className="cabecalho sticky top-0 z-30">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 pb-2.5 pt-[calc(10px+env(safe-area-inset-top))]">
          <NavLink to="/" className="flex min-w-0 items-center gap-2.5" aria-label="Rádio Perfil Jovem — início">
            <LogoRadio tamanho={48} gira={noAr && config.marcas.logoGiraAoVivo} />
            <span className="hidden leading-none sm:block">
              <b className="block font-display text-[15px] font-black uppercase tracking-tight" style={{ fontStretch: '115%' }}>Rádio Perfil Jovem</b>
              <span className="text-[11px] font-semibold text-suave">VI Campori · Barretos 2027</span>
            </span>
          </NavLink>
          {noAr && <span className="sm:hidden"><AoVivoPonto texto={t('noArAgora')} /></span>}

          <nav className="ml-6 hidden gap-1 lg:flex" aria-label="Principal">
            {abas.map((a) => (
              <NavLink key={a.to} to={a.to} end={a.to === '/'}
                className={({ isActive }) => `rounded-full px-3.5 py-2 text-sm font-semibold transition ${isActive ? 'bg-tinta text-fundo' : 'text-suave hover:text-tinta'}`}>
                {a.rotulo}
              </NavLink>
            ))}
          </nav>

          <a href={`https://instagram.com/${config.instagram.catau}`} target="_blank" rel="noreferrer"
            className="ml-auto flex flex-col items-end gap-1" aria-label="Catau Camping — patrocinador">
            <span className="text-[8.5px] font-bold uppercase tracking-[0.2em] text-suave">{t('apresentado')}</span>
            <LogoCatau altura={24} />
          </a>
          <button onClick={alternar} className="grid h-10 w-10 flex-none place-items-center rounded-full border border-linha text-suave transition hover:text-tinta"
            aria-label={tema === 'escuro' ? 'Usar modo claro' : 'Usar modo escuro'}>
            {tema === 'escuro' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
        <Espectro />
      </header>

      <Aviso />
      {api.demo && pathname === '/eu' && <p className="mx-auto max-w-6xl px-4 pt-3 text-xs text-suave">{t('demo')}</p>}

      <main className="mx-auto max-w-6xl px-4 pt-5">{children}</main>

      <MiniPlayer />

      <nav className="barra-abas fixed inset-x-3 bottom-[calc(10px+env(safe-area-inset-bottom))] z-30 mx-auto max-w-md lg:hidden" aria-label="Principal">
        <ul className="grid grid-cols-5">
          {abas.map(({ to, icone: Icone, rotulo }) => (
            <li key={to}>
              <NavLink to={to} end={to === '/'}
                className={({ isActive }) => `flex flex-col items-center gap-0.5 py-2 text-[10.5px] font-semibold ${isActive ? 'text-tinta' : 'text-suave'}`}>
                {({ isActive }) => (<>
                  <span className={`grid h-8 w-12 place-items-center rounded-full transition ${isActive ? 'bg-radio text-white shadow-[0_6px_16px_-6px_rgba(226,0,0,.7)]' : ''}`}><Icone size={19} /></span>
                  {rotulo}
                </>)}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}

function Aviso() {
  const { aviso } = useConfig()
  if (!aviso.ativo || !aviso.texto) return null
  const urgente = aviso.nivel === 'urgente'
  return (
    <div className={`${urgente ? 'bg-radio text-white' : 'bg-sol text-[#141414]'}`} role={urgente ? 'alert' : 'status'}>
      <div className="mx-auto flex max-w-6xl items-start gap-2.5 px-4 py-3 text-sm font-semibold">
        {urgente ? <AlertTriangle size={18} className="mt-px flex-none" /> : <Info size={18} className="mt-px flex-none" />}
        <p>{aviso.texto}</p>
      </div>
    </div>
  )
}

/** Barrinha do áudio (modo stream) quando a pessoa sai da página inicial. */
function MiniPlayer() {
  const { tocando, carregando, alternar } = usePlayer()
  const config = useConfig()
  const { pathname } = useLocation()
  const { t } = useT()
  if (!(tocando || carregando) || pathname === '/') return null
  return (
    <div className="fixed inset-x-3 bottom-[calc(86px+env(safe-area-inset-bottom))] z-30 mx-auto max-w-md lg:bottom-5">
      <div className="flex items-center gap-3 rounded-2xl bg-radio p-2 pr-4 text-white shadow-2xl shadow-black/40">
        <button onClick={alternar} className="grid h-11 w-11 place-items-center rounded-xl bg-white/15" aria-label={tocando ? t('pause') : t('play')}>
          {carregando ? <Loader2 className="animate-spin" size={20} /> : tocando ? <Pause size={20} /> : <Play size={20} />}
        </button>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="text-[10px] font-bold uppercase tracking-widest text-white/75">{t('noArAgora')}</p>
          <p className="truncate font-display font-bold">{config.programa.nome || 'Rádio Perfil Jovem'}</p>
        </div>
      </div>
    </div>
  )
}
