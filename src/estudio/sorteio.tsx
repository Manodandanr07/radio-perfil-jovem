import { useState } from 'react'
import { BadgeCheck, Check, CircleSlash, ExternalLink, Gift, Loader2, UserRoundSearch, X } from 'lucide-react'
import { api } from '../shared/backend'
import { useAssinar, useConfig } from '../shared/hooks'
import type { Participacao, Sorteio } from '../shared/tipos'
import { Selo } from '../shared/ui/base'

/**
 * Painel do concurso cultural: chama um candidato aleatório (no servidor),
 * mostra a pergunta e registra o resultado. Usado no "No Ar" e na Moderação.
 */
export function PainelSorteio({ sorteio, grande = false }: { sorteio: Sorteio; grande?: boolean }) {
  const config = useConfig()
  const parts = useAssinar<Participacao[]>((cb) => api.observarParticipacoes(sorteio.id, cb), [sorteio.id], [])
  const [chamando, setChamando] = useState(false)
  const [aviso, setAviso] = useState('')
  const chamado = parts.find((p) => p.status === 'chamado')
  const aptos = parts.filter((p) => p.status === 'inscrito').length

  async function chamar() {
    setChamando(true); setAviso('')
    try {
      const c = await api.chamarCandidato(sorteio.id)
      if (!c) setAviso('Não há mais participantes aptos.')
    } catch (e) { setAviso(String((e as Error).message)) } finally { setChamando(false) }
  }
  const resultado = (status: Participacao['status']) => chamado && api.definirResultado(sorteio.id, chamado.uid, status)

  return (
    <div>
      <div className="flex items-start gap-3">
        <Gift className="mt-1 flex-none text-ambar" size={20} />
        <div className="min-w-0 flex-1">
          <b className="block">{sorteio.premio || sorteio.titulo}</b>
          <span className="text-sm text-suave">{parts.length} inscritos · {aptos} aptos para chamar</span>
        </div>
      </div>

      {sorteio.ganhador && (
        <p className="mt-3 rounded-xl bg-emerald-600/15 px-3 py-2 text-sm"><b>Ganhador:</b> {sorteio.ganhador.nome}{sorteio.ganhador.instagram && ` (@${sorteio.ganhador.instagram})`}</p>
      )}

      {chamado ? (
        <div className="mt-4 rounded-2xl bg-sol p-4 text-[#141414]">
          <p className="text-[11px] font-black uppercase tracking-widest">Candidato chamado</p>
          <p className={`${grande ? 'text-3xl' : 'text-2xl'} mt-1 font-display font-black leading-tight`}>{chamado.nome}</p>
          <p className="text-sm font-semibold">{chamado.clube || 'sem clube'}{chamado.instagram ? ` · @${chamado.instagram}` : ' · sem Instagram'}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {chamado.comentarioConfirmado ? <Selo cor="verde"><BadgeCheck size={12} /> comentou (automático)</Selo> : <Selo>comentário não confirmado</Selo>}
            {chamado.semInstagram && <Selo>participa sem Instagram</Selo>}
          </div>
          {chamado.instagram && (
            <div className="mt-3 flex flex-wrap gap-2">
              <a href={`https://instagram.com/${chamado.instagram}`} target="_blank" rel="noreferrer" className="btn bg-[#141414] py-2 text-sm text-white">
                <UserRoundSearch size={16} /> Conferir perfil <ExternalLink size={14} />
              </a>
              <a href={`https://instagram.com/${config.instagram.radio}/followers/`} target="_blank" rel="noreferrer" className="btn border border-[#141414]/30 py-2 text-sm">
                Seguidores da rádio <ExternalLink size={14} />
              </a>
            </div>
          )}
          {sorteio.pergunta && (
            <div className="mt-4 border-t border-[#141414]/20 pt-3">
              <p className="text-[11px] font-black uppercase tracking-widest">Pergunta</p>
              <p className={`${grande ? 'text-2xl' : 'text-lg'} mt-1 font-bold leading-snug`}>{sorteio.pergunta}</p>
            </div>
          )}
          <div className="mt-4 grid grid-cols-3 gap-2">
            <button onClick={() => resultado('ganhador')} className="btn bg-emerald-600 px-2 text-white"><Check size={18} /> Acertou</button>
            <button onClick={() => resultado('nao-acertou')} className="btn bg-[#141414] px-2 text-white"><X size={18} /> Errou</button>
            <button onClick={() => resultado('desclassificado')} className="btn border border-[#141414]/30 px-2 text-sm"><CircleSlash size={16} /> Não segue</button>
          </div>
        </div>
      ) : (
        <button onClick={chamar} disabled={chamando || !aptos || sorteio.status !== 'aberto'} className={`btn-primario mt-4 w-full ${grande ? 'py-4 text-lg' : ''}`}>
          {chamando ? <Loader2 className="animate-spin" size={18} /> : <UserRoundSearch size={18} />} Chamar candidato
        </button>
      )}
      {aviso && <p className="mt-2 text-sm font-semibold text-radio">{aviso}</p>}
    </div>
  )
}
