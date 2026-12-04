import { useEffect, useRef, useState } from 'react'
import { ExternalLink, Pin, PinOff, Save } from 'lucide-react'
import { api } from '../../shared/backend'
import { useAssinar, useConfig } from '../../shared/hooks'
import { origem, type ConfigTelao, type Foto, type Recado } from '../../shared/tipos'
import { Campo } from '../../shared/ui/base'
import { Bloco, Interruptor } from '../ui'

const BASE = import.meta.env.DEV ? '/estudio' : ''
const MODULOS: [keyof ConfigTelao['modulos'], string, string][] = [
  ['fotos', 'Fotos do mural', 'passam no palco'],
  ['recados', 'Recados lidos', 'passam no palco'],
  ['mensagem', 'Mensagem da equipe', 'texto livre no palco'],
  ['concurso', 'Concurso aberto', 'com o ranking do quiz'],
  ['meta', 'Meta de seguidores', 'barra de progresso'],
  ['qr', 'QR code do app', 'para entrar e participar'],
  ['patrocinador', 'Catau Camping', 'logo no topo e faixa embaixo'],
]
const PALCOS: [ConfigTelao['palco'], string][] = [['rodizio', 'Rodízio'], ['fotos', 'Só fotos'], ['recados', 'Só recados'], ['mensagem', 'Só mensagem']]

/** Controle do telão: tudo o que muda aqui aparece na TV na hora. */
export function ModTelao() {
  const config = useConfig()
  const tl = config.telao
  const recados = useAssinar<Recado[]>((cb) => api.observarRecadosEquipe(cb), [], [])
  const fotos = useAssinar<Foto[]>((cb) => api.observarFotosAprovadas(cb), [], [])
  const [msg, setMsg] = useState(tl.mensagem)
  const [salvo, setSalvo] = useState(false)
  useEffect(() => setMsg(config.telao.mensagem), [config.telao.mensagem.titulo, config.telao.mensagem.texto]) // eslint-disable-line react-hooks/exhaustive-deps
  const salvar = (p: Partial<ConfigTelao>) => api.salvarConfig({ telao: p })
  const candidatos = recados.filter((r) => r.status === 'lido' || r.status === 'aprovado').slice(0, 12)

  return (
    <div className="grid gap-4 2xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <div className="flex flex-col gap-4">
        <Bloco titulo="Prévia" acao={<a href={`${BASE}/telao`} target="_blank" rel="noreferrer" className="btn-fantasma px-3 py-1.5 text-sm"><ExternalLink size={15} /> Abrir telão</a>}>
          <Previa />
          <p className="mt-2 text-xs text-suave">Abra o telão no computador ligado à TV e aperte F11 para tela cheia.</p>
        </Bloco>
        <Bloco titulo="Palco">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {PALCOS.map(([v, r]) => (
              <button key={v} onClick={() => salvar({ palco: v })} aria-pressed={tl.palco === v}
                className={`rounded-xl border p-3 text-sm font-bold ${tl.palco === v ? 'border-radio bg-radio/10' : 'border-linha'}`}>{r}</button>
            ))}
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Campo rotulo={`Tempo de cada slide: ${tl.intervalo} s`}>
              <input type="range" min={4} max={30} value={tl.intervalo} onChange={(e) => salvar({ intervalo: Number(e.target.value) })} className="accent-[#E20000]" />
            </Campo>
            <Campo rotulo="Fotos que passam">
              <select className="campo" value={tl.fotos} onChange={(e) => salvar({ fotos: e.target.value as ConfigTelao['fotos'] })}>
                <option value="todas">Todas as aprovadas ({fotos.length})</option>
                <option value="marcadas">Só as marcadas com estrela ({fotos.filter((f) => f.naTela).length})</option>
              </select>
            </Campo>
          </div>
        </Bloco>
      </div>

      <div className="flex flex-col gap-4">
        <Bloco titulo="Blocos do telão">
          <div className="flex flex-col divide-y divide-linha">
            {MODULOS.map(([k, r, d]) => (
              <Interruptor key={k} rotulo={<span>{r} <span className="font-normal text-suave">· {d}</span></span>} ligado={tl.modulos[k]} onChange={(v) => salvar({ modulos: { ...tl.modulos, [k]: v } })} />
            ))}
          </div>
        </Bloco>
        <Bloco titulo="Mensagem da equipe">
          <div className="flex flex-col gap-3">
            <Campo rotulo="Título"><input className="campo" maxLength={40} value={msg.titulo} onChange={(e) => setMsg({ ...msg, titulo: e.target.value })} /></Campo>
            <Campo rotulo="Texto"><textarea className="campo min-h-[80px]" maxLength={160} value={msg.texto} onChange={(e) => setMsg({ ...msg, texto: e.target.value })} /></Campo>
            <div className="flex gap-2">
              <button onClick={async () => { await salvar({ mensagem: msg }); setSalvo(true); setTimeout(() => setSalvo(false), 1800) }} className="btn-primario py-2 text-sm"><Save size={16} /> {salvo ? 'Salvo!' : 'Salvar'}</button>
              <button onClick={() => salvar({ mensagem: msg, palco: 'mensagem', modulos: { ...tl.modulos, mensagem: true } })} className="btn-fantasma py-2 text-sm"><Pin size={16} /> Salvar e fixar no palco</button>
            </div>
          </div>
        </Bloco>
        <Bloco titulo="Recado em destaque">
          {tl.recadoFixo ? (
            <div className="mb-3 rounded-xl bg-sol/20 p-3">
              <p className="font-semibold">“{tl.recadoFixo.texto}”</p>
              <p className="text-sm text-suave">{tl.recadoFixo.nome} {tl.recadoFixo.origem && `· ${tl.recadoFixo.origem}`}</p>
              <button onClick={() => salvar({ recadoFixo: null })} className="btn-fantasma mt-2 py-1.5 text-sm"><PinOff size={15} /> Tirar destaque</button>
            </div>
          ) : <p className="mb-3 text-sm text-suave">Nenhum recado fixo. Escolha um abaixo (ou use o botão de TV na tela No Ar).</p>}
          <ul className="-mx-5 max-h-72 divide-y divide-linha overflow-y-auto border-t border-linha">
            {candidatos.map((r) => (
              <li key={r.id} className="flex items-center gap-3 px-5 py-2">
                <span className="min-w-0 flex-1 truncate text-sm"><b>{r.nome}</b> <span className="text-suave">— {r.texto || (r.musica && `♪ ${r.musica.titulo}`)}</span></span>
                <button onClick={() => salvar({ recadoFixo: { texto: r.texto || (r.musica ? `♪ ${r.musica.titulo}` : ''), nome: r.nome, origem: origem(r) }, palco: 'recados' })}
                  className="flex flex-none items-center gap-1 text-xs font-bold text-suave hover:text-tinta"><Pin size={14} /> Fixar</button>
              </li>
            ))}
          </ul>
        </Bloco>
      </div>
    </div>
  )
}

/** O telão de verdade, encolhido (1920×1080 dentro do quadro). */
function Previa() {
  const caixa = useRef<HTMLDivElement>(null)
  const [escala, setEscala] = useState(0.3)
  useEffect(() => {
    const el = caixa.current
    if (!el) return
    const ro = new ResizeObserver(() => setEscala(el.clientWidth / 1920))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div ref={caixa} className="relative w-full overflow-hidden rounded-xl bg-black" style={{ aspectRatio: '16 / 9' }}>
      <iframe src={`${BASE}/telao`} title="Prévia do telão" className="pointer-events-none absolute left-0 top-0 origin-top-left border-0"
        style={{ width: 1920, height: 1080, transform: `scale(${escala})` }} />
    </div>
  )
}
