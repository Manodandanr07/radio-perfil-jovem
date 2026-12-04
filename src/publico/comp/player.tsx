import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { useConfig } from '../../shared/hooks'

// O áudio da rádio fica no layout, então continua tocando ao trocar de aba.
interface Player { tocando: boolean; carregando: boolean; erro: boolean; alternar: () => void; disponivel: boolean }
const Ctx = createContext<Player>(null!)

export function PlayerProvider({ children }: { children: ReactNode }) {
  const config = useConfig()
  const audio = useRef<HTMLAudioElement | null>(null)
  const [tocando, setTocando] = useState(false)
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState(false)
  const url = config.aoVivo.modo === 'audio' ? config.aoVivo.audioUrl : ''

  useEffect(() => {
    if (!url && audio.current) { audio.current.pause(); audio.current.removeAttribute('src'); setTocando(false) }
  }, [url])

  function alternar() {
    if (!url) return
    if (!audio.current) {
      const a = new Audio()
      a.preload = 'none'
      a.onplaying = () => { setTocando(true); setCarregando(false); setErro(false) }
      a.onpause = () => setTocando(false)
      a.onwaiting = () => setCarregando(true)
      a.onerror = () => { setErro(true); setCarregando(false); setTocando(false) }
      audio.current = a
    }
    const a = audio.current
    if (tocando) { a.pause(); a.removeAttribute('src'); a.load(); return } // solta o stream para não gastar dados
    setCarregando(true)
    a.src = url + (url.includes('?') ? '&' : '?') + 't=' + Date.now() // sempre pega o "agora" do ao vivo
    a.play().catch(() => { setErro(true); setCarregando(false) })
  }

  return <Ctx.Provider value={{ tocando, carregando, erro, alternar, disponivel: Boolean(url) }}>{children}</Ctx.Provider>
}
export const usePlayer = () => useContext(Ctx)
