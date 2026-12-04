import { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import { Check, Copy, Link2, QrCode, Share2, Trash2 } from 'lucide-react'
import { api } from '../../shared/backend'
import { useAssinar } from '../../shared/hooks'
import type { Convite, Papel } from '../../shared/tipos'
import { Campo } from '../../shared/ui/base'
import { Bloco, confirmar } from '../ui'

const BASE = import.meta.env.DEV ? '/estudio' : ''
export const linkConvite = (token: string) => `${window.location.origin}${BASE}/convite/${token}`
const NOME_PAPEL: Record<Papel, string> = { locutor: 'Locutor', moderador: 'Moderador', admin: 'Administrador' }

export function ModEquipe() {
  const convites = useAssinar<Convite[]>((cb) => api.observarConvites(cb), [], [])
  const [papel, setPapel] = useState<Papel>('locutor')
  const [horas, setHoras] = useState(24)
  const [usos, setUsos] = useState(1)
  const [novo, setNovo] = useState<Convite | null>(null)
  const [gerando, setGerando] = useState(false)

  async function gerar() {
    setGerando(true)
    try { setNovo(await api.criarConvite(papel, horas, usos)) } finally { setGerando(false) }
  }

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <Bloco titulo={<span className="flex items-center gap-2"><Link2 size={18} /> Gerar link de acesso</span>}>
        <p className="mb-4 text-sm text-suave">Gere um link (ou QR code) e mande para a pessoa. Ela abre, cria a senha dela e já entra no estúdio com o papel escolhido. O link vence sozinho.</p>
        <div className="grid gap-3 sm:grid-cols-3">
          <Campo rotulo="Papel">
            <select className="campo" value={papel} onChange={(e) => setPapel(e.target.value as Papel)}>
              <option value="locutor">Locutor — só No Ar</option>
              <option value="moderador">Moderador — No Ar + Moderação</option>
              <option value="admin">Administrador — tudo</option>
            </select>
          </Campo>
          <Campo rotulo="Vale por">
            <select className="campo" value={horas} onChange={(e) => setHoras(Number(e.target.value))}>
              <option value={1}>1 hora</option><option value={24}>24 horas</option><option value={72}>3 dias</option><option value={168}>7 dias</option>
            </select>
          </Campo>
          <Campo rotulo="Quantas pessoas">
            <select className="campo" value={usos} onChange={(e) => setUsos(Number(e.target.value))}>
              {[1, 2, 3, 5, 10].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </Campo>
        </div>
        <button onClick={gerar} disabled={gerando} className="btn-primario mt-4"><Share2 size={17} /> Gerar link compartilhável</button>
        {novo && <Compartilhar c={novo} />}
      </Bloco>

      <div className="flex flex-col gap-4">
        <Bloco titulo={`Links ativos (${convites.length})`}>
          {!convites.length ? <p className="text-sm text-suave">Nenhum link ativo.</p> : (
            <ul className="-mx-5 divide-y divide-linha">
              {convites.map((c) => (
                <li key={c.id} className="flex items-center gap-3 px-5 py-2.5 text-sm">
                  <div className="min-w-0 flex-1">
                    <b>{NOME_PAPEL[c.papel]}</b> <span className="text-suave">· {c.usos}/{c.maxUsos} usos · vence {new Date(c.expiraEm).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <button onClick={() => setNovo(c)} className="text-suave hover:text-tinta" aria-label="Mostrar link"><QrCode size={17} /></button>
                  <button onClick={() => confirmar('Cancelar este link? Quem ainda não usou não vai conseguir entrar.') && api.revogarConvite(c.id)} className="text-suave hover:text-radio" aria-label="Cancelar link"><Trash2 size={16} /></button>
                </li>
              ))}
            </ul>
          )}
        </Bloco>
        <MudarPapel />
      </div>
    </div>
  )
}

function Compartilhar({ c }: { c: Convite }) {
  const url = linkConvite(c.id)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [copiado, setCopiado] = useState(false)
  useEffect(() => { if (canvas.current) QRCode.toCanvas(canvas.current, url, { width: 180, margin: 1 }) }, [url])
  async function copiar() { await navigator.clipboard.writeText(url); setCopiado(true); setTimeout(() => setCopiado(false), 1800) }
  const texto = `Convite para o estúdio da Rádio Perfil Jovem (${NOME_PAPEL[c.papel]}): ${url}`
  return (
    <div className="mt-5 flex flex-col gap-4 rounded-2xl border border-linha p-4 sm:flex-row sm:items-center">
      <div className="w-fit rounded-xl bg-white p-2"><canvas ref={canvas} aria-label="QR code do convite" /></div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{NOME_PAPEL[c.papel]} · vale até {new Date(c.expiraEm).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</p>
        <p className="mt-1 break-all rounded-lg bg-elevado px-3 py-2 font-mono text-xs">{url}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={copiar} className="btn-fantasma py-2 text-sm">{copiado ? <Check size={16} /> : <Copy size={16} />} {copiado ? 'Copiado!' : 'Copiar link'}</button>
          <a href={`https://wa.me/?text=${encodeURIComponent(texto)}`} target="_blank" rel="noreferrer" className="btn-fantasma py-2 text-sm"><Share2 size={16} /> WhatsApp</a>
          {'share' in navigator && <button onClick={() => navigator.share({ title: 'Estúdio Rádio Perfil Jovem', text: texto, url }).catch(() => undefined)} className="btn-fantasma py-2 text-sm"><Share2 size={16} /> Compartilhar</button>}
        </div>
      </div>
    </div>
  )
}

function MudarPapel() {
  const [email, setEmail] = useState('')
  const [papel, setPapel] = useState<Papel | 'remover'>('locutor')
  const [msg, setMsg] = useState('')
  async function salvar() {
    setMsg('')
    try {
      await api.definirPapel(email.trim().toLowerCase(), papel === 'remover' ? null : papel)
      setMsg(papel === 'remover' ? 'Acesso removido.' : `Pronto: ${email} agora é ${papel}. Peça para a pessoa sair e entrar de novo.`)
      setEmail('')
    } catch (e) { setMsg(String((e as Error).message)) }
  }
  return (
    <Bloco titulo="Mudar ou remover o acesso de alguém">
      <div className="flex flex-col gap-3">
        <Campo rotulo="E-mail da pessoa"><input className="campo" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Campo>
        <Campo rotulo="Novo papel">
          <select className="campo" value={papel} onChange={(e) => setPapel(e.target.value as Papel | 'remover')}>
            <option value="locutor">Locutor</option><option value="moderador">Moderador</option><option value="admin">Administrador</option><option value="remover">Remover acesso</option>
          </select>
        </Campo>
        <button onClick={salvar} disabled={!email.includes('@')} className="btn-fantasma">Salvar</button>
        {msg && <p className="text-sm font-semibold">{msg}</p>}
      </div>
    </Bloco>
  )
}
