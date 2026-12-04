import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import QrScanner from 'qr-scanner'
import { ArrowLeft, BadgeCheck, CameraOff, Check, RefreshCw, X } from 'lucide-react'
import { api } from '../../shared/backend'
import type { Participacao, Sorteio } from '../../shared/tipos'
import { Selo } from '../../shared/ui/base'

type Achado = { sorteio: Sorteio; participacao: Participacao } | 'invalido' | null

/** Lê o QR code do participante pela câmera e mostra a situação dele. */
export function Scanner() {
  const video = useRef<HTMLVideoElement>(null)
  const leitor = useRef<QrScanner | null>(null)
  const [achado, setAchado] = useState<Achado>(null)
  const [erroCamera, setErroCamera] = useState('')
  const ocupado = useRef(false)

  useEffect(() => {
    const s = new QrScanner(video.current!, async (r) => {
      if (ocupado.current) return
      ocupado.current = true
      s.pause()
      const res = await api.buscarPorQr(r.data).catch(() => null)
      setAchado(res ?? 'invalido')
    }, { preferredCamera: 'environment', highlightScanRegion: true, maxScansPerSecond: 4 })
    leitor.current = s
    s.start().catch(() => setErroCamera('Não foi possível abrir a câmera. Permita o acesso à câmera no navegador.'))
    return () => { s.destroy() }
  }, [])

  function denovo() { setAchado(null); ocupado.current = false; leitor.current?.start() }
  async function recarregar() {
    if (achado && achado !== 'invalido') {
      const { sorteio: s, participacao: p } = achado
      const res = await api.buscarPorQr(`RPJ1:${s.id}:${p.uid}:${p.codigo}`)
      if (res) setAchado(res)
    }
  }

  return (
    <div className="mx-auto max-w-lg">
      <Link to="/moderacao/sorteios" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-suave"><ArrowLeft size={16} /> Concursos</Link>
      <div className={`relative overflow-hidden rounded-3xl bg-black ${achado ? 'hidden' : ''}`}>
        <video ref={video} className="aspect-square w-full object-cover" muted playsInline />
        {erroCamera && <div className="absolute inset-0 grid place-items-center p-6 text-center text-white"><div><CameraOff className="mx-auto mb-2" />{erroCamera}</div></div>}
      </div>
      {!achado && <p className="mt-3 text-center text-sm text-suave">Aponte a câmera para o QR code do participante.</p>}

      {achado === 'invalido' && (
        <div className="rounded-3xl border border-radio p-6 text-center">
          <X size={40} className="mx-auto text-radio" />
          <p className="mt-2 text-xl font-black">QR code não reconhecido</p>
          <p className="text-sm text-suave">Não é um QR deste app, ou a inscrição não existe mais.</p>
          <button onClick={denovo} className="btn-primario mt-4">Ler outro</button>
        </div>
      )}

      {achado && achado !== 'invalido' && (() => {
        const { sorteio: s, participacao: p } = achado
        const ganhador = p.status === 'ganhador'
        return (
          <div className={`rounded-3xl p-6 ${ganhador ? 'bg-emerald-600 text-white' : 'cartao'}`}>
            <p className="text-xs font-bold uppercase tracking-widest opacity-75">{s.premio || s.titulo}</p>
            <p className="mt-1 text-3xl font-black leading-tight">{p.nome}</p>
            <p className="opacity-80">{p.clube}{p.instagram ? ` · @${p.instagram}` : ' · sem Instagram'}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <Selo cor={ganhador ? 'sol' : 'neutro'}>{ganhador ? 'Ganhador' : p.status}</Selo>
              {p.comentarioConfirmado && <Selo cor="verde"><BadgeCheck size={12} /> comentou</Selo>}
              {p.premioRetirado && <Selo cor="vermelho">prêmio já retirado</Selo>}
            </div>
            <ul className="mt-4 space-y-1 text-sm">
              <li>{p.checks.seguiuRadio ? '✓' : '✗'} disse que segue a rádio</li>
              <li>{p.checks.seguiuCatau ? '✓' : '✗'} disse que segue a Catau</li>
              <li>{p.checks.curtiuComentou ? '✓' : '✗'} disse que curtiu e comentou</li>
            </ul>
            <div className="mt-5 flex flex-wrap gap-2">
              {ganhador && !p.premioRetirado && (
                <button onClick={async () => { await api.marcarRetirado(s.id, p.uid, true); recarregar() }} className="btn bg-white text-emerald-700"><Check size={18} /> Entregar prêmio</button>
              )}
              <button onClick={denovo} className={`btn ${ganhador ? 'border border-white/40 text-white' : 'btn-fantasma'}`}><RefreshCw size={16} /> Ler outro</button>
            </div>
          </div>
        )
      })()}
    </div>
  )
}
