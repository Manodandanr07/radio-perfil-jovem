import { BrowserRouter, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { useEffect, type ReactNode } from 'react'
import { Gift, Home, Mic2, Moon, Radio, Sun, User, AlertTriangle, Info, Pause, Play, Loader2 } from 'lucide-react'
import { IdiomaProvider, useT } from './i18n'
import { PlayerProvider, usePlayer } from './comp/player'
import { LogoCatau, LogoRadio } from '../shared/ui/marcas'
import { AoVivoPonto, Espectro } from '../shared/ui/base'
import { useConfig } from '../shared/hooks'
import { useTema } from '../shared/tema'
import { api } from '../shared/backend'
import { Inicio } from './paginas/Inicio'
import { AoVivo } from './paginas/AoVivo'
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
              <Route path="/ao-vivo" element={<AoVivo />} />
              <Route path="/participar" element={<Participar />} />
              <Route path="/sorteios" element={<Sorteios />} />
              <Route path="/sorteios/:id" element={<SorteioDetalhe />} />
              <Route path="/eu" element={<Eu />} />
              <Route path="*" element={<Inicio />} />
            </Routes>
          </Layout>
        </BrowserRouter>
      </PlayerProvider>
    </IdiomaProvider>
  )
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
    { to: '/ao-vivo', icone: Radio, rotulo: t('aoVivo') },
    { to: '/participar', icone: Mic2, rotulo: t('participar') },
    { to: '/sorteios', icone: Gift, rotulo: t('sorteios') },
    { to: '/eu', icone: User, rotulo: t('eu') },
  ]

  return (
    <div className="min-h-dvh pb-[calc(76px+env(safe-area-inset-bottom))] lg:pb-10">
      <header className="sticky top-0 z-30 border-b border-linha/60 bg-fundo/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 pb-2.5 pt-[calc(10px+env(safe-area-inset-top))]">
          <NavLink to="/" className="flex items-center gap-2.5" aria-label="Rádio Perfil Jovem — início">
            <LogoRadio tamanho={50} gira={noAr && config.marcas.logoGiraAoVivo} />
            <span className="hidden leading-none sm:block">
              <b className="block font-display text-[15px] font-black uppercase tracking-tight" style={{ fontStretch: '115%' }}>Rádio Perfil Jovem</b>
              <span className="text-[11px] font-semibold text-suave">VI Campori · Barretos 2027</span>
            </span>
          </NavLink>
          {noAr && <span className="sm:hidden"><AoVivoPonto texto={t('aoVivo')} /></span>}

          <nav className="ml-6 hidden gap-1 lg:flex" aria-label="Principal">
            {abas.map((a) => (
              <NavLink key={a.to} to={a.to} end={a.to === '/'}
                className={({ isActive }) => `rounded-lg px-3 py-2 text-sm font-semibold transition ${isActive ? 'bg-elevado text-tinta' : 'text-suave hover:text-tinta'}`}>
                {a.rotulo}
              </NavLink>
            ))}
          </nav>

          <a href={`https://instagram.com/${config.instagram.catau}`} target="_blank" rel="noreferrer"
            className="ml-auto flex flex-col items-end gap-0.5" aria-label="Catau Camping — patrocinador">
            <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-suave">{t('apresentado')}</span>
            <LogoCatau altura={26} />
          </a>
          <button onClick={alternar} className="grid h-10 w-10 flex-none place-items-center rounded-xl border border-linha text-suave hover:text-tinta"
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

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-linha bg-fundo/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden" aria-label="Principal">
        <ul className="mx-auto grid max-w-md grid-cols-5">
          {abas.map(({ to, icone: Icone, rotulo }) => (
            <li key={to}>
              <NavLink to={to} end={to === '/'}
                className={({ isActive }) => `flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold ${isActive ? 'text-tinta' : 'text-suave'}`}>
                {({ isActive }) => (<>
                  <span className={`grid h-7 w-12 place-items-center rounded-full transition ${isActive ? 'bg-radio text-white' : ''}`}><Icone size={19} /></span>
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

/** Barrinha que aparece quando o áudio está tocando e a pessoa saiu da aba Ao Vivo. */
function MiniPlayer() {
  const { tocando, carregando, alternar } = usePlayer()
  const config = useConfig()
  const { pathname } = useLocation()
  const { t } = useT()
  if (!(tocando || carregando) || pathname === '/ao-vivo') return null
  const ta = config.tocandoAgora
  return (
    <div className="fixed inset-x-3 bottom-[calc(80px+env(safe-area-inset-bottom))] z-30 mx-auto max-w-md lg:bottom-5">
      <div className="flex items-center gap-3 rounded-2xl bg-radio p-2 pr-4 text-white shadow-2xl shadow-black/40">
        <button onClick={alternar} className="grid h-11 w-11 place-items-center rounded-xl bg-white/15" aria-label={tocando ? t('pause') : t('play')}>
          {carregando ? <Loader2 className="animate-spin" size={20} /> : tocando ? <Pause size={20} /> : <Play size={20} />}
        </button>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="text-[10px] font-bold uppercase tracking-widest text-white/75">{t('tocando')}</p>
          <p className="truncate font-display font-bold">{ta.titulo || 'Rádio Perfil Jovem'}{ta.artista && <span className="font-normal text-white/80"> · {ta.artista}</span>}</p>
        </div>
      </div>
    </div>
  )
}
