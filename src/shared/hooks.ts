import { useEffect, useState } from 'react'
import { api, type Cancelar } from './backend'
import { CONFIG_PADRAO, type ConfigApp, type InstagramPublico } from './tipos'

/** Assina um fluxo de dados em tempo real e devolve o valor atual. */
export function useAssinar<T>(assinar: (cb: (v: T) => void) => Cancelar, deps: unknown[], inicial: T): T {
  const [v, setV] = useState<T>(inicial)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => assinar(setV), deps)
  return v
}

export const useConfig = () => useAssinar<ConfigApp>((cb) => api.observarConfig(cb), [], CONFIG_PADRAO)
export const useInstagram = () =>
  useAssinar<InstagramPublico>((cb) => api.observarInstagram(cb), [], { radio: null, catau: null, atualizadoEm: null })

/** Re-renderiza a cada `ms` (para textos como "há 3 min"). */
export function useRelogio(ms = 30_000) {
  const [t, setT] = useState(Date.now())
  useEffect(() => { const i = setInterval(() => setT(Date.now()), ms); return () => clearInterval(i) }, [ms])
  return t
}
