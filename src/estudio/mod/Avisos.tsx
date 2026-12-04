import { useEffect, useState } from 'react'
import { Save } from 'lucide-react'
import { api } from '../../shared/backend'
import { useConfig } from '../../shared/hooks'
import { Campo } from '../../shared/ui/base'
import { Bloco, Interruptor } from '../ui'

export function ModAvisos() {
  const config = useConfig()
  const [aviso, setAviso] = useState(config.aviso)
  useEffect(() => setAviso(config.aviso), [config.aviso])
  const salvarAviso = (a = aviso) => api.salvarConfig({ aviso: { ...a, em: Date.now() } })

  return (
    <div className="max-w-2xl">
      <Bloco titulo="Aviso no topo do app">
        <Campo rotulo="Texto"><textarea className="campo min-h-[90px]" maxLength={220} value={aviso.texto} onChange={(e) => setAviso({ ...aviso, texto: e.target.value })} /></Campo>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {(['info', 'urgente'] as const).map((n) => (
            <button key={n} onClick={() => setAviso({ ...aviso, nivel: n })} aria-pressed={aviso.nivel === n}
              className={`rounded-xl border p-3 text-sm font-bold ${aviso.nivel === n ? (n === 'urgente' ? 'border-radio bg-radio text-white' : 'border-sol bg-sol text-[#141414]') : 'border-linha'}`}>
              {n === 'info' ? 'Informativo (amarelo)' : 'Urgente (vermelho)'}
            </button>
          ))}
        </div>
        <div className="mt-3"><Interruptor rotulo="Mostrar agora" ligado={aviso.ativo} onChange={(v) => { const a = { ...aviso, ativo: v }; setAviso(a); salvarAviso(a) }} /></div>
        <button onClick={() => salvarAviso()} className="btn-primario mt-3"><Save size={17} /> Salvar aviso</button>
      </Bloco>
    </div>
  )
}
