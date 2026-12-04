import { useEffect, useState } from 'react'
import { Save } from 'lucide-react'
import { api } from '../../shared/backend'
import { useConfig } from '../../shared/hooks'
import type { ConfigApp } from '../../shared/tipos'
import { Campo } from '../../shared/ui/base'
import { idYoutube } from '../../shared/util'
import { Bloco, Interruptor } from '../ui'

/** Transmissão: YouTube (principal), áudio ou fora do ar. Aparece no cartão do topo do app. */
export function ModAoVivo() {
  const config = useConfig()
  const [f, setF] = useState(config)
  const [youtube, setYoutube] = useState('')
  const [ok, setOk] = useState(false)
  // Só copia a config do servidor ao abrir a tela (não apaga o que está sendo digitado).
  const [carregou, setCarregou] = useState(false)
  useEffect(() => { if (!carregou && config !== f) { setF(config); setYoutube(config.aoVivo.youtubeId); setCarregou(true) } }, [config, carregou, f])

  async function salvar(modo = f.aoVivo.modo) {
    const yid = idYoutube(youtube)
    await api.salvarConfig({ aoVivo: { ...f.aoVivo, modo, youtubeId: yid }, programa: f.programa, marcas: { logoGiraAoVivo: f.marcas.logoGiraAoVivo } })
    setF({ ...f, aoVivo: { ...f.aoVivo, modo } })
    setOk(true); setTimeout(() => setOk(false), 2000)
  }
  const modos: [ConfigApp['aoVivo']['modo'], string, string][] = [
    ['youtube', 'YouTube', 'O player da live aparece no topo do app.'],
    ['off', 'Fora do ar', 'Cartão pequeno com a próxima transmissão.'],
    ['audio', 'Só áudio', 'Player de rádio (stream). Gasta poucos dados.'],
  ]
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <Bloco titulo="Transmissão">
        <div className="grid gap-2 sm:grid-cols-3">
          {modos.map(([m, t, d]) => (
            <button key={m} onClick={() => salvar(m)} aria-pressed={f.aoVivo.modo === m}
              className={`rounded-xl border p-3 text-left transition ${f.aoVivo.modo === m ? 'border-radio bg-radio/10' : 'border-linha'}`}>
              <b className="block text-sm">{t}</b><span className="text-xs text-suave">{d}</span>
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-suave">Clicar num modo já muda no app na hora.</p>
        <div className="mt-4 flex flex-col gap-4">
          <Campo rotulo="Link da live no YouTube" erro={youtube && !idYoutube(youtube) ? 'Link do YouTube não reconhecido' : ''} dica="Pode colar o link da live, do vídeo ou do youtu.be.">
            <input className="campo" placeholder="https://www.youtube.com/live/..." value={youtube} onChange={(e) => setYoutube(e.target.value)} />
          </Campo>
          <Campo rotulo="Próxima transmissão" dica="Aparece quando estiver fora do ar. Ex.: “Hoje, às 15h” ou “Amanhã, às 9h”.">
            <input className="campo" value={f.aoVivo.proxima} maxLength={60} onChange={(e) => setF({ ...f, aoVivo: { ...f.aoVivo, proxima: e.target.value } })} />
          </Campo>
          <Campo rotulo="Endereço do stream de áudio (opcional)" dica="Só para o modo “Só áudio”. Ex.: o link do Zeno.fm. Precisa começar com https://">
            <input className="campo" placeholder="https://stream.zeno.fm/..." value={f.aoVivo.audioUrl} onChange={(e) => setF({ ...f, aoVivo: { ...f.aoVivo, audioUrl: e.target.value.trim() } })} />
          </Campo>
          <Interruptor rotulo="Logo da rádio girando enquanto estiver no ar" ligado={f.marcas.logoGiraAoVivo} onChange={(v) => setF({ ...f, marcas: { ...f.marcas, logoGiraAoVivo: v } })} />
        </div>
      </Bloco>
      <Bloco titulo="Programa">
        <div className="grid gap-3 sm:grid-cols-2">
          <Campo rotulo="Nome do programa"><input className="campo" value={f.programa.nome} onChange={(e) => setF({ ...f, programa: { ...f.programa, nome: e.target.value } })} /></Campo>
          <Campo rotulo="Locutor"><input className="campo" value={f.programa.locutor} onChange={(e) => setF({ ...f, programa: { ...f.programa, locutor: e.target.value } })} /></Campo>
        </div>
      </Bloco>
      <div className="xl:col-span-2"><button onClick={() => salvar()} className="btn-primario"><Save size={17} /> {ok ? 'Salvo!' : 'Salvar'}</button></div>
    </div>
  )
}
