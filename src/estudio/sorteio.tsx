import { useState } from 'react'
import { BadgeCheck, Check, CircleSlash, ExternalLink, Gift, Loader2, Trophy, UserRoundSearch, X } from 'lucide-react'
import { api, ordenarRanking } from '../shared/backend'
import { useAssinar, useConfig } from '../shared/hooks'
import type { ModeloConcurso, Participacao, ResultadoQuiz, Sorteio } from '../shared/tipos'
import { Selo } from '../shared/ui/base'

export const NOME_MODELO: Record<ModeloConcurso, string> = {
  'pergunta-ouro': 'Pergunta de ouro', quiz: 'Quiz relâmpago', foto: 'Concurso de foto', frase: 'Concurso de frase',
}

/** Classificados do quiz: mais acertos e menor tempo, com o mínimo de acertos, até o número de vagas. */
export function classificadosQuiz(s: Sorteio, ranking: ResultadoQuiz[]) {
  return ordenarRanking(ranking).filter((r) => r.acertos >= s.quiz.minimoAcertos).slice(0, s.quiz.classificados)
}

/**
 * Painel do concurso no ar.
 * - Pergunta de ouro: chama um inscrito ao acaso (no servidor).
 * - Quiz: chama o próximo classificado do ranking para a pergunta de ouro.
 * - Foto/frase: a equipe escolhe o vencedor na Moderação.
 */
export function PainelSorteio({ sorteio, grande = false }: { sorteio: Sorteio; grande?: boolean }) {
  const config = useConfig()
  const parts = useAssinar<Participacao[]>((cb) => api.observarParticipacoes(sorteio.id, cb), [sorteio.id], [])
  const ranking = useAssinar<ResultadoQuiz[]>((cb) => sorteio.modelo === 'quiz' ? api.observarRanking(sorteio.id, cb) : () => {}, [sorteio.id, sorteio.modelo], [])
  const [chamando, setChamando] = useState(false)
  const [aviso, setAviso] = useState('')
  const chamado = parts.find((p) => p.status === 'chamado')
  const ehQuiz = sorteio.modelo === 'quiz'
  const ehCriativo = sorteio.modelo === 'foto' || sorteio.modelo === 'frase'
  const jaResolvidos = new Set(parts.filter((p) => p.status !== 'inscrito').map((p) => p.uid))
  const filaQuiz = ehQuiz ? classificadosQuiz(sorteio, ranking).filter((r) => !jaResolvidos.has(r.uid)) : []
  const aptos = ehQuiz ? filaQuiz.length : parts.filter((p) => p.status === 'inscrito').length

  async function chamar() {
    setChamando(true); setAviso('')
    try {
      if (ehQuiz) {
        if (!filaQuiz.length) setAviso('Não há mais classificados para chamar.')
        else await api.definirResultado(sorteio.id, filaQuiz[0].uid, 'chamado')
      } else {
        const c = await api.chamarCandidato(sorteio.id)
        if (!c) setAviso('Não há mais participantes aptos.')
      }
    } catch (e) { setAviso(String((e as Error).message)) } finally { setChamando(false) }
  }
  const resultado = (status: Participacao['status']) => chamado && api.definirResultado(sorteio.id, chamado.uid, status)
  const meuQuiz = chamado && ranking.find((r) => r.uid === chamado.uid)

  return (
    <div>
      <div className="flex items-start gap-3">
        <Gift className="mt-1 flex-none text-ambar" size={20} />
        <div className="min-w-0 flex-1">
          <b className="block">{sorteio.premio || sorteio.titulo}</b>
          <span className="text-sm text-suave">
            {NOME_MODELO[sorteio.modelo]} · {parts.length} inscritos
            {ehQuiz ? ` · ${ranking.length} jogaram · ${aptos} classificados na fila` : !ehCriativo ? ` · ${aptos} aptos para chamar` : ''}
          </span>
        </div>
      </div>

      {sorteio.ganhador && (
        <p className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-600/15 px-3 py-2 text-sm"><Trophy size={15} /> <b>Ganhador:</b> {sorteio.ganhador.nome}{sorteio.ganhador.instagram && ` (@${sorteio.ganhador.instagram})`}</p>
      )}

      {ehCriativo ? (
        <p className="mt-3 text-sm text-suave">A equipe escolhe a melhor {sorteio.modelo === 'foto' ? 'foto' : 'frase'} em Moderação → Concursos.</p>
      ) : chamado ? (
        <div className="mt-4 rounded-2xl bg-sol p-4 text-[#141414]">
          <p className="text-[11px] font-black uppercase tracking-widest">{ehQuiz ? 'Classificado chamado' : 'Candidato chamado'}</p>
          <p className={`${grande ? 'text-3xl' : 'text-2xl'} mt-1 font-display font-black leading-tight`}>{chamado.nome}</p>
          <p className="text-sm font-semibold">{[chamado.clube || 'sem clube', chamado.cidade, chamado.pais].filter(Boolean).join(' · ')}{chamado.instagram ? ` · @${chamado.instagram}` : ' · sem Instagram'}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {meuQuiz && <Selo cor="verde">quiz: {meuQuiz.acertos}/{meuQuiz.total} em {(meuQuiz.tempoMs / 1000).toFixed(1)} s</Selo>}
            {chamado.comentarioConfirmado ? <Selo cor="verde"><BadgeCheck size={12} /> comentou (automático)</Selo> : sorteio.exigeCurtirComentar && <Selo>comentário não confirmado</Selo>}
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
              <p className="text-[11px] font-black uppercase tracking-widest">Pergunta de ouro</p>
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
        <button onClick={chamar} disabled={chamando || !aptos || sorteio.status !== 'aberto' || Boolean(sorteio.ganhador)} className={`btn-primario mt-4 w-full ${grande ? 'py-4 text-lg' : ''}`}>
          {chamando ? <Loader2 className="animate-spin" size={18} /> : <UserRoundSearch size={18} />} {ehQuiz ? 'Chamar próximo classificado' : 'Chamar candidato'}
        </button>
      )}
      {aviso && <p className="mt-2 text-sm font-semibold text-radio">{aviso}</p>}
    </div>
  )
}
