import { useState } from 'react'
import { api } from '../../shared/backend'
import type { Papel } from '../../shared/tipos'
import { Campo } from '../../shared/ui/base'
import { Bloco } from '../ui'

export function ModEquipe() {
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
    <div className="grid gap-4 xl:grid-cols-2">
      <Bloco titulo="Dar acesso ao estúdio">
        <p className="mb-4 text-sm text-suave">A pessoa precisa já ter uma conta (criada no Console do Firebase → Authentication → Adicionar usuário). Aqui você define o que ela pode fazer.</p>
        <div className="flex flex-col gap-3">
          <Campo rotulo="E-mail"><input className="campo" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Campo>
          <Campo rotulo="Papel">
            <select className="campo" value={papel} onChange={(e) => setPapel(e.target.value as Papel | 'remover')}>
              <option value="locutor">Locutor — só a tela No Ar</option>
              <option value="moderador">Moderador — No Ar + Moderação</option>
              <option value="admin">Administrador — tudo, inclusive equipe e tokens</option>
              <option value="remover">Remover acesso</option>
            </select>
          </Campo>
          <button onClick={salvar} disabled={!email.includes('@')} className="btn-primario">Salvar</button>
          {msg && <p className="text-sm font-semibold">{msg}</p>}
        </div>
      </Bloco>
      <Bloco titulo="Como funciona a segurança">
        <ul className="list-disc space-y-2 pl-5 text-sm text-suave">
          <li>O estúdio é um site separado do app público: o código daqui não existe no app dos ouvintes.</li>
          <li>O endereço não aparece em nenhum link e não é indexado pelo Google.</li>
          <li>Mesmo quem achar o endereço precisa de conta com papel definido. As permissões são conferidas no servidor (regras do Firebase), não só na tela.</li>
          <li>Use senhas fortes e, se possível, ative a verificação em duas etapas nas contas Google da equipe.</li>
        </ul>
      </Bloco>
    </div>
  )
}
