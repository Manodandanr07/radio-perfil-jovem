import { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import { api } from '../../shared/backend'
import { useAssinar, useConfig, useInstagram } from '../../shared/hooks'
import type { Foto, Pedido, Recado } from '../../shared/tipos'
import { AoVivoPonto, Espectro, Progresso } from '../../shared/ui/base'
import { LogoCatau, LogoRadio, urlCampori } from '../../shared/ui/marcas'
import { formatarNumero } from '../../shared/util'

const URL_APP = import.meta.env.VITE_URL_PUBLICO || 'https://radioperfiljovem.web.app'

/** Tela para TV/projetor: fotos do mural, música, fila, recados lidos, meta e QR para entrar no app. */
export function Telao() {
  const config = useConfig()
  const ig = useInstagram()
  const fotos = useAssinar<Foto[]>((cb) => api.observarFotosAprovadas(cb), [], [])
  const fila = useAssinar<Pedido[]>((cb) => api.observarFila(cb), [], [])
  const lidos = useAssinar<Recado[]>((cb) => api.observarRecadosLidos(cb), [], [])
  const [i, setI] = useState(0)
  const qr = useRef<HTMLCanvasElement>(null)

  useEffect(() => { document.documentElement.classList.add('dark') }, [])
  useEffect(() => { if (qr.current) QRCode.toCanvas(qr.current, URL_APP, { width: 200, margin: 1 }) }, [])
  useEffect(() => { const t = setInterval(() => setI((x) => x + 1), 8000); return () => clearInterval(t) }, [])

  const foto = fotos.length ? fotos[i % fotos.length] : null
  const recado = lidos.length ? lidos[i % Math.min(lidos.length, 6)] : null
  const meta = config.meta
  const seguidores = (meta.conta === 'catau' ? ig.catau : ig.radio)?.seguidores ?? 0

  return (
    <div className="grid h-dvh grid-rows-[auto_minmax(0,1fr)] bg-fundo text-tinta">
      <header>
        <div className="flex items-center gap-5 px-8 py-4">
          <LogoRadio tamanho={72} gira={config.aoVivo.modo !== 'off' && config.marcas.logoGiraAoVivo} />
          <div>
            {config.aoVivo.modo !== 'off' && <AoVivoPonto texto="No ar" />}
            <p className="mt-1 font-display text-3xl font-black uppercase" style={{ fontStretch: '120%' }}>{config.programa.nome}</p>
          </div>
          <div className="ml-auto flex items-center gap-6">
            <img src={urlCampori(config.marcas, 'pt', 'selo')} alt="" className="h-16" />
            <LogoCatau altura={40} />
          </div>
        </div>
        <Espectro className="h-2" />
      </header>
      <div className="grid min-h-0 grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] gap-6 p-8">
        <div className="relative min-h-0 overflow-hidden rounded-3xl bg-superficie">
          {foto ? (
            <>
              <img key={foto.id} src={foto.url} alt="" className="h-full w-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-8 pt-24 text-white">
                <p className="text-3xl font-black">{foto.nome}</p>
                {foto.instagram && <p className="text-xl text-sol">@{foto.instagram}</p>}
              </div>
            </>
          ) : recado ? (
            <div className="flex h-full flex-col justify-center p-12">
              <p className="rotulo text-base">Recado lido no ar</p>
              <p className="mt-4 text-5xl font-semibold leading-tight">“{recado.texto}”</p>
              <p className="mt-6 text-2xl"><b>{recado.nome}</b> <span className="text-suave">{recado.clube}</span></p>
            </div>
          ) : <div className="grid h-full place-items-center"><LogoRadio tamanho={260} /></div>}
        </div>
        <div className="flex min-h-0 flex-col gap-5">
          <div className="rounded-3xl bg-radio p-6 text-white">
            <p className="text-sm font-bold uppercase tracking-widest text-white/75">Tocando agora</p>
            <p className="mt-1 truncate text-4xl font-black">{config.tocandoAgora.titulo || 'Rádio Perfil Jovem'}</p>
            <p className="truncate text-xl text-white/85">{config.tocandoAgora.artista}</p>
          </div>
          <div className="min-h-0 flex-1 overflow-hidden rounded-3xl border border-linha p-6">
            <p className="rotulo text-sm">Próximas</p>
            <ol className="mt-3 space-y-3">
              {fila.slice(0, 5).map((p, n) => (
                <li key={p.id} className="flex items-baseline gap-3 text-2xl"><span className="w-7 font-black text-ambar">{n + 1}</span><span className="truncate"><b>{p.titulo}</b> <span className="text-suave">· {p.artista}</span></span></li>
              ))}
            </ol>
          </div>
          <div className="flex items-center gap-5 rounded-3xl bg-sol p-5 text-[#141414]">
            <div className="rounded-xl bg-white p-2"><canvas ref={qr} /></div>
            <div className="min-w-0 flex-1">
              <p className="text-2xl font-black leading-tight">Peça sua música e concorra a prêmios</p>
              <p className="mt-1 truncate text-lg font-semibold">{URL_APP.replace(/^https?:\/\//, '')}</p>
              {meta.ativa && <div className="mt-3"><Progresso valor={seguidores} alvo={meta.alvo} /><p className="mt-1 text-sm font-bold">{formatarNumero(seguidores)} / {formatarNumero(meta.alvo)} seguidores</p></div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
