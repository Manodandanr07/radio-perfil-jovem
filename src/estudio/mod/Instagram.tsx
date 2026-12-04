import { useEffect, useState } from 'react'
import { KeyRound, Save } from 'lucide-react'
import { api } from '../../shared/backend'
import { useConfig, useInstagram } from '../../shared/hooks'
import type { Equipe } from '../../shared/tipos'
import { Campo, Progresso } from '../../shared/ui/base'
import { formatarNumero, haQuanto, limparInstagram } from '../../shared/util'
import { Bloco, Interruptor } from '../ui'

export function ModInstagram({ equipe }: { equipe: Equipe }) {
  const config = useConfig()
  const ig = useInstagram()
  const [f, setF] = useState(config)
  const [ok, setOk] = useState(false)
  useEffect(() => setF(config), [config])
  async function salvar() {
    await api.salvarConfig({
      instagram: { radio: limparInstagram(f.instagram.radio) || f.instagram.radio, catau: limparInstagram(f.instagram.catau) || f.instagram.catau },
      meta: f.meta,
    })
    setOk(true); setTimeout(() => setOk(false), 2000)
  }
  const atual = (f.meta.conta === 'catau' ? ig.catau : ig.radio)?.seguidores ?? 0

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <Bloco titulo="Perfis">
        <div className="grid gap-3 sm:grid-cols-2">
          <Campo rotulo="@ da rádio"><input className="campo" value={f.instagram.radio} onChange={(e) => setF({ ...f, instagram: { ...f.instagram, radio: e.target.value } })} /></Campo>
          <Campo rotulo="@ da Catau"><input className="campo" value={f.instagram.catau} onChange={(e) => setF({ ...f, instagram: { ...f.instagram, catau: e.target.value } })} /></Campo>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {(['radio', 'catau'] as const).map((c) => (
            <div key={c} className="rounded-xl bg-elevado p-3">
              <p className="rotulo">{c === 'radio' ? 'Rádio' : 'Catau'}</p>
              <p className="font-display text-2xl font-black tabular-nums">{ig[c] ? formatarNumero(ig[c]!.seguidores) : '—'}</p>
              <p className="text-xs text-suave">{ig[c] ? 'seguidores' : 'sem conexão com a API'}</p>
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-suave">{ig.atualizadoEm ? `Atualizado ${haQuanto(ig.atualizadoEm)} (a cada 10 min).` : 'Ainda não sincronizado.'}</p>
      </Bloco>

      <Bloco titulo="Meta coletiva">
        <Interruptor rotulo="Mostrar a meta no app" ligado={f.meta.ativa} onChange={(v) => setF({ ...f, meta: { ...f.meta, ativa: v } })} />
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <Campo rotulo="Conta da meta">
            <select className="campo" value={f.meta.conta} onChange={(e) => setF({ ...f, meta: { ...f.meta, conta: e.target.value as 'radio' | 'catau' } })}>
              <option value="radio">Rádio</option><option value="catau">Catau</option>
            </select>
          </Campo>
          <Campo rotulo="Alvo de seguidores"><input className="campo" type="number" min={1} value={f.meta.alvo} onChange={(e) => setF({ ...f, meta: { ...f.meta, alvo: Number(e.target.value) || 0 } })} /></Campo>
          <div className="sm:col-span-2"><Campo rotulo="Título"><input className="campo" value={f.meta.titulo} onChange={(e) => setF({ ...f, meta: { ...f.meta, titulo: e.target.value } })} /></Campo></div>
          <div className="sm:col-span-2"><Campo rotulo="Recompensa ao bater a meta"><input className="campo" value={f.meta.recompensa} onChange={(e) => setF({ ...f, meta: { ...f.meta, recompensa: e.target.value } })} /></Campo></div>
        </div>
        <div className="mt-4"><Progresso valor={atual} alvo={f.meta.alvo} /></div>
      </Bloco>

      <div className="xl:col-span-2"><button onClick={salvar} className="btn-primario"><Save size={17} /> {ok ? 'Salvo!' : 'Salvar'}</button></div>

      {equipe.papel === 'admin' && <Tokens />}
    </div>
  )
}

function Tokens() {
  const [conta, setConta] = useState<'radio' | 'catau'>('radio')
  const [token, setToken] = useState('')
  const [msg, setMsg] = useState('')
  async function salvar() {
    setMsg('')
    try { await api.salvarTokenInstagram(conta, token.trim()); setToken(''); setMsg('Token salvo com segurança no servidor. A próxima sincronização usa ele.') }
    catch (e) { setMsg(String((e as Error).message)) }
  }
  return (
    <Bloco titulo={<span className="flex items-center gap-2"><KeyRound size={18} /> Conexão com a API do Instagram</span>} className="xl:col-span-2">
      <p className="mb-4 max-w-[70ch] text-sm text-suave">
        Cole aqui o token de acesso gerado no painel da Meta (passo a passo em <b>docs/INSTAGRAM-META.md</b>). Ele vai direto para o servidor e
        nunca fica visível no app. O servidor renova o token sozinho antes de vencer.
      </p>
      <div className="flex flex-wrap gap-2">
        <select className="campo w-auto" value={conta} onChange={(e) => setConta(e.target.value as 'radio' | 'catau')}><option value="radio">Rádio</option><option value="catau">Catau</option></select>
        <input className="campo min-w-[240px] flex-1 font-mono text-sm" type="password" autoComplete="off" placeholder="Token de acesso (IGAA...)" value={token} onChange={(e) => setToken(e.target.value)} />
        <button onClick={salvar} disabled={token.trim().length < 20} className="btn-primario">Salvar token</button>
      </div>
      {msg && <p className="mt-2 text-sm font-semibold">{msg}</p>}
    </Bloco>
  )
}
