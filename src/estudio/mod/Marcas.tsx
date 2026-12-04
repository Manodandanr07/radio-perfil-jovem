import { useState } from 'react'
import { RotateCcw, Upload } from 'lucide-react'
import { api } from '../../shared/backend'
import { useConfig } from '../../shared/hooks'
import type { ConfigApp } from '../../shared/tipos'
import { CAMPORI_PADRAO } from '../../shared/ui/marcas'
import { Bloco } from '../ui'

type Chave = 'seloPt' | 'seloEs' | 'trunfoPt' | 'trunfoEs'
const ITENS: [Chave, string][] = [['seloPt', 'Selo · Português'], ['seloEs', 'Selo · Espanhol'], ['trunfoPt', 'Trunfo · Português'], ['trunfoEs', 'Trunfo · Espanhol']]

/** Troca das artes do Campori sem mexer no código. Vazio = arte padrão. */
export function ModMarcas() {
  const config = useConfig()
  const [enviando, setEnviando] = useState<Chave | null>(null)
  async function trocar(k: Chave, f?: File) {
    if (!f) return
    setEnviando(k)
    try {
      const url = await api.enviarArquivoMarca(f, k)
      await api.salvarConfig({ marcas: { [k]: url } as Partial<ConfigApp['marcas']> })
    } finally { setEnviando(null) }
  }
  return (
    <Bloco titulo="Artes do Campori">
      <p className="mb-4 max-w-[70ch] text-sm text-suave">O app mostra o selo no idioma de quem está usando. Envie uma nova imagem (PNG ou WebP com fundo transparente) para trocar; “Padrão” volta para a arte original.</p>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {ITENS.map(([k, rotulo]) => {
          const url = config.marcas[k] || CAMPORI_PADRAO[k]
          return (
            <div key={k} className="flex flex-col gap-3 rounded-2xl border border-linha p-3">
              <div className="grid aspect-[4/3] place-items-center rounded-xl bg-elevado p-3"><img src={url} alt={rotulo} className="max-h-full max-w-full object-contain" /></div>
              <b className="text-sm">{rotulo}</b>
              <div className="flex gap-2">
                <label className="btn-fantasma flex-1 cursor-pointer py-2 text-sm">
                  <Upload size={15} /> {enviando === k ? 'Enviando...' : 'Trocar'}
                  <input type="file" accept="image/png,image/webp,image/svg+xml,image/jpeg" hidden onChange={(e) => trocar(k, e.target.files?.[0])} />
                </label>
                {config.marcas[k] && <button onClick={() => api.salvarConfig({ marcas: { [k]: '' } as Partial<ConfigApp['marcas']> })} className="btn-fantasma px-3 py-2 text-sm" title="Voltar ao padrão"><RotateCcw size={15} /></button>}
              </div>
            </div>
          )
        })}
      </div>
    </Bloco>
  )
}
