import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { BadgeCheck, Camera, Check, Download, Gift, MessageSquareQuote, Pencil, Plus, QrCode, Save, Timer, Trash2, Trophy, Zap } from 'lucide-react'
import { api, ordenarRanking } from '../../shared/backend'
import { useAssinar, useRelogio } from '../../shared/hooks'
import { QUIZ_PADRAO, type ModeloConcurso, type Participacao, type PerguntaQuiz, type ResultadoQuiz, type Sorteio } from '../../shared/tipos'
import { Campo, Selo } from '../../shared/ui/base'
import { hora } from '../../shared/util'
import { NOME_MODELO, PainelSorteio, classificadosQuiz } from '../sorteio'
import { Bloco, Interruptor, confirmar } from '../ui'

const BASE_REGRAS = `Promoção cultural gratuita, sem necessidade de compra.
Cada pessoa participa uma única vez por concurso.
No momento da conferência, é preciso estar seguindo os perfis indicados.
O prêmio é retirado no estúdio da rádio mostrando o QR code. Menores de idade retiram acompanhados do responsável ou conselheiro.
O Instagram não patrocina, administra ou tem qualquer relação com esta promoção.`

interface Modelo { id: ModeloConcurso; icone: ReactNode; resumo: string; regras: string; descricao: string; exige: [boolean, boolean, boolean] }
const MODELOS: Modelo[] = [
  {
    id: 'pergunta-ouro', icone: <Gift size={22} />, exige: [true, true, true],
    resumo: 'A pessoa se inscreve e gera o QR. No ar, o locutor chama alguém ao acaso e faz a pergunta de ouro.',
    descricao: 'Cumpra os passos, gere seu QR code e fique ligado na rádio: o locutor chama um participante e faz uma pergunta. Acertou, levou!',
    regras: `O locutor chama um participante ao acaso e faz uma pergunta no ar. Se a resposta estiver correta, a pessoa ganha o prêmio.\n${BASE_REGRAS}`,
  },
  {
    id: 'quiz', icone: <Zap size={22} />, exige: [true, false, false],
    resumo: 'Perguntas de múltipla escolha com tempo curto. Ranking por acertos e velocidade. Os melhores vão para a pergunta de ouro no ar. Saiu da página, o quiz fecha.',
    descricao: 'Responda rápido! Os melhores colocados vão para a pergunta de ouro no ar.',
    regras: `Cada pessoa responde o quiz uma única vez. Se sair da página durante o quiz, ele é encerrado.\nO ranking considera o número de acertos e, no empate, o menor tempo.\nOs mais bem colocados são chamados para a pergunta de ouro no ar. Se acertar, ganha o prêmio.\n${BASE_REGRAS}`,
  },
  {
    id: 'foto', icone: <Camera size={22} />, exige: [true, true, false],
    resumo: 'A pessoa manda uma foto sobre um tema. A equipe escolhe a melhor (critério de criatividade).',
    descricao: 'Mande a foto mais criativa sobre o tema. A equipe escolhe a vencedora.',
    regras: `A foto precisa ser de autoria do participante e respeitar o tema. A equipe da rádio escolhe a vencedora pelo critério de criatividade.\n${BASE_REGRAS}`,
  },
  {
    id: 'frase', icone: <MessageSquareQuote size={22} />, exige: [true, true, false],
    resumo: 'A pessoa manda uma frase (ex.: "complete a frase", melhor grito de guerra). A equipe escolhe a melhor.',
    descricao: 'Mande a frase mais criativa. A equipe escolhe a vencedora e lê no ar.',
    regras: `A frase precisa ser original e respeitar o tema. A equipe da rádio escolhe a vencedora pelo critério de criatividade.\n${BASE_REGRAS}`,
  },
]

const STATUS: Record<Participacao['status'], string> = {
  inscrito: 'Inscrito', chamado: 'Chamado', ganhador: 'Ganhador', 'nao-acertou': 'Não acertou', desclassificado: 'Não segue',
}

export function ModSorteios() {
  const sorteios = useAssinar<Sorteio[]>((cb) => api.observarSorteios(cb, true), [], [])
  const [selId, setSelId] = useState<string | null>(null)
  const [editando, setEditando] = useState<Partial<Sorteio> | null>(null)
  const [escolhendo, setEscolhendo] = useState(false)
  const sel = sorteios.find((s) => s.id === selId) ?? sorteios[0]

  function novo(m: Modelo) {
    setEscolhendo(false)
    setEditando({
      modelo: m.id, regulamento: m.regras, descricao: m.descricao, exigeRadio: m.exige[0], exigeCatau: m.exige[1], exigeCurtirComentar: m.exige[2],
      quiz: QUIZ_PADRAO, status: 'rascunho',
    })
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        {sorteios.map((s) => (
          <button key={s.id} onClick={() => { setSelId(s.id); setEditando(null); setEscolhendo(false) }}
            className={`rounded-xl border px-3.5 py-2 text-left text-sm font-semibold ${sel?.id === s.id && !editando && !escolhendo ? 'border-ambar bg-superficie' : 'border-linha text-suave'}`}>
            {s.premio || s.titulo || 'Sem título'}
            <span className="block text-[11px] font-bold uppercase tracking-wide text-suave">{NOME_MODELO[s.modelo]} · {s.status}</span>
          </button>
        ))}
        <button onClick={() => { setEscolhendo(true); setEditando(null) }} className="btn-primario py-2 text-sm"><Plus size={16} /> Novo concurso</button>
        <Link to="/scanner" className="btn-fantasma ml-auto py-2 text-sm"><QrCode size={16} /> Ler QR code</Link>
      </div>

      {escolhendo ? (
        <Bloco titulo="Escolha um modelo">
          <div className="grid gap-3 md:grid-cols-2">
            {MODELOS.map((m) => (
              <button key={m.id} onClick={() => novo(m)} className="flex gap-4 rounded-2xl border border-linha p-4 text-left transition hover:border-radio hover:bg-radio/5">
                <span className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-radio text-white">{m.icone}</span>
                <span><b className="block font-display text-lg">{NOME_MODELO[m.id]}</b><span className="text-sm text-suave">{m.resumo}</span></span>
              </button>
            ))}
          </div>
        </Bloco>
      ) : editando ? <Editor key={editando.id ?? `novo-${editando.modelo}`} inicial={editando} onFim={(id) => { setEditando(null); if (id) setSelId(id) }} />
        : sel ? <Detalhe s={sel} onEditar={() => setEditando(sel)} />
        : <p className="py-10 text-center text-suave">Nenhum concurso criado.</p>}
    </div>
  )
}

function Editor({ inicial, onFim }: { inicial: Partial<Sorteio>; onFim: (id?: string) => void }) {
  const [s, setS] = useState<Partial<Sorteio>>(inicial)
  const [perguntas, setPerguntas] = useState<PerguntaQuiz[]>([])
  const [salvando, setSalvando] = useState(false)
  const modelo = s.modelo ?? 'pergunta-ouro'
  const quiz = s.quiz ?? QUIZ_PADRAO
  // Carrega as perguntas uma vez (o formulário não é reiniciado enquanto a pessoa edita).
  useEffect(() => {
    if (inicial.id && inicial.modelo === 'quiz') api.lerPerguntasQuiz(inicial.id).then(setPerguntas)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inicial.id])

  // Limpa opções vazias sem perder qual é a correta.
  const validas = perguntas.flatMap((p) => {
    const ops = p.opcoes.map((o, i) => ({ o: o.trim(), i })).filter((x) => x.o)
    const correta = ops.findIndex((x) => x.i === p.correta)
    return p.texto.trim() && ops.length >= 2 && correta >= 0 ? [{ texto: p.texto.trim(), opcoes: ops.map((x) => x.o), correta }] : []
  })
  async function salvar() {
    setSalvando(true)
    try {
      const dados = modelo === 'quiz' ? { ...s, quiz: { ...quiz, totalPerguntas: Math.min(quiz.totalPerguntas, Math.max(1, validas.length)) } } : s
      const id = await api.salvarSorteio(dados)
      if (modelo === 'quiz') await api.salvarPerguntasQuiz(id, validas)
      onFim(id)
    } finally { setSalvando(false) }
  }
  const txt = (k: keyof Sorteio) => ({ value: (s[k] as string) ?? '', onChange: (e: { target: { value: string } }) => setS({ ...s, [k]: e.target.value }) })
  const num = (k: keyof typeof quiz, min: number, max: number) => ({
    type: 'number', min, max, value: quiz[k] ?? '', className: 'campo',
    onChange: (e: { target: { value: string } }) => setS({ ...s, quiz: { ...quiz, [k]: Math.max(min, Math.min(max, Number(e.target.value) || min)) } }),
  })

  return (
    <Bloco titulo={<span className="flex items-center gap-2">{s.id ? 'Editar' : 'Novo'}: {NOME_MODELO[modelo]}</span>}>
      <div className="grid gap-4 md:grid-cols-2">
        <Campo rotulo="Prêmio"><input className="campo" placeholder="Mochila 10L Catau" {...txt('premio')} /></Campo>
        <Campo rotulo="Título"><input className="campo" placeholder="Hora Catau Camping" {...txt('titulo')} /></Campo>
        <div className="md:col-span-2"><Campo rotulo="Descrição para o público"><textarea className="campo min-h-[70px]" {...txt('descricao')} /></Campo></div>
        {(modelo === 'foto' || modelo === 'frase') && (
          <div className="md:col-span-2"><Campo rotulo="Tema" dica={modelo === 'foto' ? 'Ex.: a foto mais criativa do seu clube no acampamento' : 'Ex.: complete a frase "Ser desbravador é…"'}><input className="campo" {...txt('tema')} /></Campo></div>
        )}
        {(modelo === 'pergunta-ouro' || modelo === 'quiz') && (
          <div className="md:col-span-2"><Campo rotulo="Pergunta de ouro (feita no ar)" dica="Só aparece no estúdio, para o locutor ler na hora."><textarea className="campo min-h-[60px]" {...txt('pergunta')} /></Campo></div>
        )}
        {modelo === 'quiz' && (
          <div className="grid grid-cols-2 gap-3 md:col-span-2 md:grid-cols-4">
            <Campo rotulo="Perguntas por pessoa" dica={`sorteadas entre as ${validas.length} cadastradas`}><input {...num('totalPerguntas', 1, 30)} /></Campo>
            <Campo rotulo="Segundos por pergunta"><input {...num('segundosPorPergunta', 5, 60)} /></Campo>
            <Campo rotulo="Mínimo de acertos"><input {...num('minimoAcertos', 0, 30)} /></Campo>
            <Campo rotulo="Classificados" dica="vão para a pergunta de ouro"><input {...num('classificados', 1, 50)} /></Campo>
          </div>
        )}
        {modelo === 'quiz' && <div className="md:col-span-2"><EditorPerguntas perguntas={perguntas} onChange={setPerguntas} /></div>}
        <div className="md:col-span-2"><Campo rotulo="Regulamento"><textarea className="campo min-h-[150px] text-sm" {...txt('regulamento')} /></Campo></div>
        <div className="flex flex-col divide-y divide-linha">
          <Interruptor rotulo="Exigir seguir a rádio" ligado={!!s.exigeRadio} onChange={(v) => setS({ ...s, exigeRadio: v })} />
          <Interruptor rotulo="Exigir seguir a Catau" ligado={!!s.exigeCatau} onChange={(v) => setS({ ...s, exigeCatau: v })} />
          <Interruptor rotulo="Exigir curtir e comentar o último post" ligado={!!s.exigeCurtirComentar} onChange={(v) => setS({ ...s, exigeCurtirComentar: v })} />
        </div>
        <Campo rotulo="Situação">
          <select className="campo" value={s.status ?? 'rascunho'} onChange={(e) => setS({ ...s, status: e.target.value as Sorteio['status'] })}>
            <option value="rascunho">Rascunho (escondido)</option><option value="aberto">Aberto (aparece no app)</option><option value="encerrado">Encerrado</option>
          </select>
        </Campo>
      </div>
      <div className="mt-5 flex gap-2">
        <button onClick={salvar} disabled={salvando || (modelo === 'quiz' && !validas.length)} className="btn-primario"><Save size={17} /> Salvar</button>
        <button onClick={() => onFim()} className="btn-fantasma">Cancelar</button>
        {modelo === 'quiz' && !validas.length && <p className="self-center text-sm text-suave">Cadastre pelo menos uma pergunta.</p>}
      </div>
    </Bloco>
  )
}

/** Banco de perguntas do quiz: 2 a 4 opções, marque a correta. */
function EditorPerguntas({ perguntas, onChange }: { perguntas: PerguntaQuiz[]; onChange: (p: PerguntaQuiz[]) => void }) {
  const set = (i: number, p: Partial<PerguntaQuiz>) => onChange(perguntas.map((x, j) => (j === i ? { ...x, ...p } : x)))
  return (
    <div className="rounded-2xl border border-linha p-4">
      <div className="mb-3 flex items-center justify-between">
        <b className="font-display">Perguntas do quiz ({perguntas.length})</b>
        <button onClick={() => onChange([...perguntas, { texto: '', opcoes: ['', '', '', ''], correta: 0 }])} className="btn-fantasma py-1.5 text-sm"><Plus size={15} /> Pergunta</button>
      </div>
      <p className="mb-3 text-xs text-suave">As respostas certas ficam guardadas só no servidor — o celular dos participantes nunca recebe a resposta. Marque a bolinha da opção correta.</p>
      <ol className="flex flex-col gap-3">
        {perguntas.map((p, i) => (
          <li key={i} className="rounded-xl bg-elevado/60 p-3">
            <div className="flex gap-2">
              <span className="pt-2.5 font-display font-black text-suave">{i + 1}</span>
              <input className="campo" placeholder="Pergunta" value={p.texto} onChange={(e) => set(i, { texto: e.target.value })} />
              <button onClick={() => onChange(perguntas.filter((_, j) => j !== i))} className="px-2 text-suave hover:text-radio" aria-label="Remover pergunta"><Trash2 size={17} /></button>
            </div>
            <div className="mt-2 grid gap-2 pl-6 sm:grid-cols-2">
              {[0, 1, 2, 3].map((o) => (
                <label key={o} className={`flex items-center gap-2 rounded-lg border px-2 ${p.correta === o ? 'border-emerald-600 bg-emerald-600/10' : 'border-linha bg-superficie'}`}>
                  <input type="radio" name={`correta-${i}`} className="accent-emerald-600" checked={p.correta === o} onChange={() => set(i, { correta: o })} aria-label={`Opção ${'ABCD'[o]} é a correta`} />
                  <span className="text-xs font-black text-suave">{'ABCD'[o]}</span>
                  <input className="w-full bg-transparent py-2 text-sm outline-none" placeholder={o < 2 ? 'Opção' : 'Opção (opcional)'} value={p.opcoes[o] ?? ''}
                    onChange={(e) => { const op = [...p.opcoes]; op[o] = e.target.value; set(i, { opcoes: op }) }} />
                </label>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

function Detalhe({ s, onEditar }: { s: Sorteio; onEditar: () => void }) {
  useRelogio(15_000)
  const parts = useAssinar<Participacao[]>((cb) => api.observarParticipacoes(s.id, cb), [s.id], [])
  const [filtro, setFiltro] = useState('')
  const [minutos, setMinutos] = useState(10)
  const lista = parts.filter((p) => `${p.nome} ${p.clube} ${p.cidade} ${p.instagram}`.toLowerCase().includes(filtro.toLowerCase()))
  const quizAberto = s.modelo === 'quiz' && s.status === 'aberto' && (!s.quiz.fechaEm || Date.now() < s.quiz.fechaEm)

  function exportar() {
    const linhas = [['Nome', 'Clube', 'Cidade', 'País', 'Instagram', 'Sem Instagram', 'Segue rádio', 'Segue Catau', 'Curtiu/comentou', 'Comentário confirmado', 'Resposta', 'Situação', 'Prêmio retirado']]
    parts.forEach((p) => linhas.push([p.nome, p.clube, p.cidade, p.pais, p.instagram, sn(p.semInstagram), sn(p.checks.seguiuRadio), sn(p.checks.seguiuCatau), sn(p.checks.curtiuComentou), sn(p.comentarioConfirmado), p.resposta, STATUS[p.status], sn(p.premioRetirado)]))
    const csv = '﻿' + linhas.map((l) => l.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(';')).join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    a.download = `inscritos-${(s.premio || s.titulo).replace(/\W+/g, '-').toLowerCase()}.csv`
    a.click()
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[400px_minmax(0,1fr)]">
      <div className="flex flex-col gap-4">
        <Bloco titulo="No ar" acao={<button onClick={onEditar} className="btn-fantasma px-3 py-1.5 text-sm"><Pencil size={15} /> Editar</button>}>
          <PainelSorteio sorteio={s} />
        </Bloco>
        {s.modelo === 'quiz' && (
          <Bloco titulo={<span className="flex items-center gap-2"><Timer size={18} /> Janela do quiz</span>}>
            {quizAberto
              ? <p className="mb-3 text-sm"><Selo cor="verde">aberto</Selo> {s.quiz.fechaEm ? <>fecha às <b>{hora(s.quiz.fechaEm)}</b></> : 'sem hora para fechar'}</p>
              : <p className="mb-3 text-sm text-suave">O quiz está fechado. Abra por alguns minutos quando o locutor anunciar no ar.</p>}
            <div className="flex flex-wrap items-center gap-2">
              <input type="number" min={1} max={120} value={minutos} onChange={(e) => setMinutos(Math.max(1, Number(e.target.value) || 1))} className="campo w-24" aria-label="Minutos" />
              <span className="text-sm text-suave">min</span>
              <button onClick={() => api.salvarSorteio({ id: s.id, status: 'aberto', quiz: { ...s.quiz, fechaEm: Date.now() + minutos * 60_000 } })} className="btn-primario py-2 text-sm"><Zap size={16} /> {quizAberto ? 'Reabrir' : 'Abrir'} por {minutos} min</button>
              {quizAberto && <button onClick={() => api.salvarSorteio({ id: s.id, quiz: { ...s.quiz, fechaEm: Date.now() } })} className="btn-fantasma py-2 text-sm">Fechar agora</button>}
            </div>
          </Bloco>
        )}
        <div className="flex flex-wrap gap-2">
          {s.status !== 'aberto' && <button onClick={() => api.salvarSorteio({ id: s.id, status: 'aberto' })} className="btn-fantasma py-2 text-sm">Mostrar no app</button>}
          {s.status === 'aberto' && <button onClick={() => api.salvarSorteio({ id: s.id, status: 'encerrado' })} className="btn-fantasma py-2 text-sm">Encerrar concurso</button>}
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-4">
        {s.modelo === 'quiz' && <RankingQuiz s={s} />}
        {(s.modelo === 'foto' || s.modelo === 'frase') && <Envios s={s} parts={parts} />}
        <Bloco titulo={`Inscritos (${parts.length})`} acao={<button onClick={exportar} className="btn-fantasma px-3 py-1.5 text-sm"><Download size={15} /> Planilha</button>}>
          <input className="campo mb-3" placeholder="Buscar por nome, clube, cidade ou @" value={filtro} onChange={(e) => setFiltro(e.target.value)} />
          <div className="-mx-5 overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="text-left text-xs uppercase tracking-wider text-suave">
                <tr><th className="px-5 py-2">Nome</th><th className="px-2">Instagram</th><th className="px-2">Passos</th><th className="px-2">Situação</th><th className="px-5">Prêmio</th></tr>
              </thead>
              <tbody className="divide-y divide-linha">
                {lista.map((p) => (
                  <tr key={p.uid}>
                    <td className="px-5 py-2.5"><b>{p.nome}</b><span className="block text-xs text-suave">{[p.clube, p.cidade, p.pais].filter(Boolean).join(' · ')}</span></td>
                    <td className="px-2">{p.instagram ? <a className="underline underline-offset-2" href={`https://instagram.com/${p.instagram}`} target="_blank" rel="noreferrer">@{p.instagram}</a> : <span className="text-suave">sem Instagram</span>}</td>
                    <td className="px-2">
                      <span className="flex items-center gap-1 text-xs">
                        {['R', 'C', '♥'].map((l, i) => <span key={l} className={`grid h-5 w-5 place-items-center rounded ${[p.checks.seguiuRadio, p.checks.seguiuCatau, p.checks.curtiuComentou][i] ? 'bg-emerald-600 text-white' : 'bg-elevado text-suave'}`}>{l}</span>)}
                        {p.comentarioConfirmado && <BadgeCheck size={16} className="text-emerald-500" aria-label="Comentário confirmado" />}
                      </span>
                    </td>
                    <td className="px-2"><Selo cor={p.status === 'ganhador' ? 'verde' : p.status === 'chamado' ? 'sol' : 'neutro'}>{STATUS[p.status]}</Selo></td>
                    <td className="px-5">{p.status === 'ganhador' && (
                      <label className="flex items-center gap-1.5 text-xs font-semibold"><input type="checkbox" className="h-4 w-4 accent-emerald-600" checked={p.premioRetirado} onChange={(e) => api.marcarRetirado(s.id, p.uid, e.target.checked)} /> retirado</label>
                    )}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-suave">R = segue a rádio · C = segue a Catau · ♥ = curtiu e comentou (marcado pela pessoa). O selo verde indica comentário confirmado automaticamente pela API do Instagram.</p>
        </Bloco>
      </div>
    </div>
  )
}

function RankingQuiz({ s }: { s: Sorteio }) {
  const ranking = useAssinar<ResultadoQuiz[]>((cb) => api.observarRanking(s.id, cb), [s.id], [])
  const ord = ordenarRanking(ranking)
  const classif = new Set(classificadosQuiz(s, ranking).map((r) => r.uid))
  return (
    <Bloco titulo={<span className="flex items-center gap-2"><Trophy size={18} className="text-ambar" /> Ranking do quiz ({ranking.length})</span>}>
      {!ord.length ? <p className="text-sm text-suave">Ninguém respondeu ainda.</p> : (
        <ol className="-mx-5 divide-y divide-linha">
          {ord.slice(0, 50).map((r, i) => (
            <li key={r.uid} className={`flex items-center gap-3 px-5 py-2 ${classif.has(r.uid) ? 'bg-emerald-600/10' : ''}`}>
              <span className="w-7 text-center font-display text-lg font-black text-suave">{i + 1}</span>
              <div className="min-w-0 flex-1"><b>{r.nome}</b> <span className="text-sm text-suave">{r.clube}</span></div>
              {r.motivo !== 'concluiu' && <Selo>{r.motivo === 'saiu' ? 'saiu da página' : 'tempo'}</Selo>}
              {classif.has(r.uid) && <Selo cor="verde"><Check size={12} /> classificado</Selo>}
              <span className="w-24 text-right text-sm tabular-nums"><b>{r.acertos}/{r.total}</b> · {(r.tempoMs / 1000).toFixed(1)} s</span>
            </li>
          ))}
        </ol>
      )}
      <p className="mt-3 text-xs text-suave">Classificados: {s.quiz.classificados} melhores com pelo menos {s.quiz.minimoAcertos} acertos. Empate é decidido pelo menor tempo.</p>
    </Bloco>
  )
}

/** Fotos ou frases enviadas: a equipe escolhe a vencedora. */
function Envios({ s, parts }: { s: Sorteio; parts: Participacao[] }) {
  const escolher = (p: Participacao) => confirmar(`Escolher ${p.nome} como vencedor(a)?`) && api.definirResultado(s.id, p.uid, 'ganhador')
  return (
    <Bloco titulo={s.modelo === 'foto' ? `Fotos enviadas (${parts.length})` : `Frases enviadas (${parts.length})`}>
      {s.tema && <p className="mb-3 text-sm text-suave">Tema: {s.tema}</p>}
      {!parts.length ? <p className="text-sm text-suave">Nada enviado ainda.</p> : (
        <ul className={s.modelo === 'foto' ? 'grid grid-cols-2 gap-3 md:grid-cols-3' : 'flex flex-col gap-2'}>
          {parts.map((p) => (
            <li key={p.uid} className={`cartao overflow-hidden ${p.status === 'ganhador' ? 'ring-2 ring-emerald-600' : ''}`}>
              {p.fotoUrl && <a href={p.fotoUrl} target="_blank" rel="noreferrer"><img src={p.fotoUrl} alt="" className="aspect-square w-full object-cover" loading="lazy" /></a>}
              <div className="p-3">
                {p.resposta && <p className="mb-2 text-lg font-semibold leading-snug">“{p.resposta}”</p>}
                <p className="truncate text-sm"><b>{p.nome}</b> <span className="text-suave">{p.clube}</span></p>
                {p.status === 'ganhador'
                  ? <Selo cor="verde"><Trophy size={12} /> vencedor</Selo>
                  : !s.ganhador && <button onClick={() => escolher(p)} className="btn-fantasma mt-2 w-full py-1.5 text-sm"><Trophy size={15} /> Escolher</button>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Bloco>
  )
}

const sn = (b: boolean) => (b ? 'sim' : 'não')
