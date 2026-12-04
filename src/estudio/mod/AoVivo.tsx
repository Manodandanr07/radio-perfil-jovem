import { useEffect, useState } from 'react'
import { Save } from 'lucide-react'
import { api } from '../../shared/backend'
import { useConfig } from '../../shared/hooks'
import type { ConfigApp } from '../../shared/tipos'
import { Campo } from '../../shared/ui/base'
import { idYoutube } from '../../shared/util'
import { Bloco, Interruptor } from '../ui'

export function ModAoVivo() {
  const config = useConfig()
  const [f, setF] = useState(config)
  const [youtube, setYoutube] = useState('')
  const [ok, setOk] = useState(false)
  useEffect(() => { setF(config); setYoutube(config.aoVivo.youtubeId) }, [config])

  async function salvar() {
    const yid = idYoutube(youtube)
    await api.salvarConfig({ aoVivo: { ...f.aoVivo, youtubeId: yid }, programa: f.programa, tocandoAgora: f.tocandoAgora, marcas: { logoGiraAoVivo: f.marcas.logoGiraAoVivo } })
    setOk(true); setTimeout(() => setOk(false), 2000)
  }
  const modos: [ConfigApp['aoVivo']['modo'], string, string][] = [
    ['off', 'Fora do ar', 'O app mostra a programação.'],
    ['audio', 'Áudio (stream)', 'Player de rádio, gasta poucos dados.'],
    ['youtube', 'YouTube', 'Espelha a transmissão de vídeo.'],
  ]
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <Bloco titulo="Transmissão">
        <div className="grid gap-2 sm:grid-cols-3">
          {modos.map(([m, t, d]) => (
            <button key={m} onClick={() => setF({ ...f, aoVivo: { ...f.aoVivo, modo: m } })} aria-pressed={f.aoVivo.modo === m}
              className={`rounded-xl border p-3 text-left transition ${f.aoVivo.modo === m ? 'border-radio bg-radio/10' : 'border-linha'}`}>
              <b className="block text-sm">{t}</b><span className="text-xs text-suave">{d}</span>
            </button>
          ))}
        </div>
        <div className="mt-4 flex flex-col gap-4">
          <Campo rotulo="Endereço do stream de áudio" dica="Ex.: o link “stream URL” do Zeno.fm, Radio.co, Icecast… Precisa começar com https://">
            <input className="campo" placeholder="https://stream.zeno.fm/..." value={f.aoVivo.audioUrl} onChange={(e) => setF({ ...f, aoVivo: { ...f.aoVivo, audioUrl: e.target.value.trim() } })} />
          </Campo>
          <Campo rotulo="Link da live no YouTube" erro={youtube && !idYoutube(youtube) ? 'Link do YouTube não reconhecido' : ''}>
            <input className="campo" placeholder="https://www.youtube.com/live/..." value={youtube} onChange={(e) => setYoutube(e.target.value)} />
          </Campo>
          <Interruptor rotulo="Logo da rádio girando enquanto estiver no ar" ligado={f.marcas.logoGiraAoVivo} onChange={(v) => setF({ ...f, marcas: { ...f.marcas, logoGiraAoVivo: v } })} />
        </div>
      </Bloco>
      <Bloco titulo="Programa e música">
        <div className="flex flex-col gap-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Campo rotulo="Nome do programa"><input className="campo" value={f.programa.nome} onChange={(e) => setF({ ...f, programa: { ...f.programa, nome: e.target.value } })} /></Campo>
            <Campo rotulo="Locutor"><input className="campo" value={f.programa.locutor} onChange={(e) => setF({ ...f, programa: { ...f.programa, locutor: e.target.value } })} /></Campo>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Campo rotulo="Tocando agora"><input className="campo" value={f.tocandoAgora.titulo} onChange={(e) => setF({ ...f, tocandoAgora: { ...f.tocandoAgora, titulo: e.target.value, desde: Date.now() } })} /></Campo>
            <Campo rotulo="Artista"><input className="campo" value={f.tocandoAgora.artista} onChange={(e) => setF({ ...f, tocandoAgora: { ...f.tocandoAgora, artista: e.target.value } })} /></Campo>
          </div>
          <p className="text-xs text-suave">Dica: ao tocar uma música da fila (No Ar ou Músicas), o “tocando agora” é atualizado sozinho.</p>
        </div>
      </Bloco>
      <div className="xl:col-span-2"><button onClick={salvar} className="btn-primario"><Save size={17} /> {ok ? 'Salvo!' : 'Salvar'}</button></div>
    </div>
  )
}
