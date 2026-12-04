import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BadgeCheck, Download, Pencil, Plus, QrCode, Save } from 'lucide-react'
import { api } from '../../shared/backend'
import { useAssinar } from '../../shared/hooks'
import type { Participacao, Sorteio } from '../../shared/tipos'
import { Campo, Selo } from '../../shared/ui/base'
import { PainelSorteio } from '../sorteio'
import { Bloco, Interruptor } from '../ui'

const REGULAMENTO_PADRAO = `Promoção cultural gratuita, sem necessidade de compra.
1. Para participar, cumpra os passos indicados no app e gere seu QR code.
2. Durante a programação, o locutor chama um participante aleatório e faz uma pergunta no ar. Se a resposta estiver correta, a pessoa ganha o prêmio.
3. No momento da conferência, é preciso estar seguindo os perfis indicados. Se não estiver, outro participante é chamado.
4. O prêmio é retirado no estúdio da rádio mostrando o QR code. Menores de idade retiram acompanhados do responsável ou conselheiro.
5. Cada pessoa participa uma única vez por concurso.
6. O Instagram não patrocina, administra ou tem qualquer relação com esta promoção.`

const STATUS: Record<Participacao['status'], string> = {
  inscrito: 'Inscrito', chamado: 'Chamado', ganhador: 'Ganhador', 'nao-acertou': 'Não acertou', desclassificado: 'Não segue',
}

export function ModSorteios() {
  const sorteios = useAssinar<Sorteio[]>((cb) => api.observarSorteios(cb, true), [], [])
  const [selId, setSelId] = useState<string | null>(null)
  const [editando, setEditando] = useState<Partial<Sorteio> | null>(null)
  const sel = sorteios.find((s) => s.id === selId) ?? sorteios[0]

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        {sorteios.map((s) => (
          <button key={s.id} onClick={() => { setSelId(s.id); setEditando(null) }}
            className={`rounded-xl border px-3.5 py-2 text-sm font-semibold ${sel?.id === s.id ? 'border-ambar bg-superficie' : 'border-linha text-suave'}`}>
            {s.premio || s.titulo || 'Sem título'} <span className="ml-1 text-xs uppercase text-suave">{s.status}</span>
          </button>
        ))}
        <button onClick={() => setEditando({ regulamento: REGULAMENTO_PADRAO, exigeRadio: true, exigeCatau: true, exigeCurtirComentar: true })} className="btn-primario py-2 text-sm"><Plus size={16} /> Novo concurso</button>
        <Link to="/scanner" className="btn-fantasma ml-auto py-2 text-sm"><QrCode size={16} /> Ler QR code</Link>
      </div>

      {editando ? <Editor inicial={editando} onFim={(id) => { setEditando(null); if (id) setSelId(id) }} />
        : sel ? <Detalhe s={sel} onEditar={() => setEditando(sel)} />
        : <p className="py-10 text-center text-suave">Nenhum concurso criado.</p>}
    </div>
  )
}

function Editor({ inicial, onFim }: { inicial: Partial<Sorteio>; onFim: (id?: string) => void }) {
  const [s, setS] = useState<Partial<Sorteio>>(inicial)
  useEffect(() => setS(inicial), [inicial])
  async function salvar() { onFim(await api.salvarSorteio(s)) }
  const txt = (k: keyof Sorteio) => ({ value: (s[k] as string) ?? '', onChange: (e: { target: { value: string } }) => setS({ ...s, [k]: e.target.value }) })
  return (
    <Bloco titulo={s.id ? 'Editar concurso' : 'Novo concurso'}>
      <div className="grid gap-4 md:grid-cols-2">
        <Campo rotulo="Prêmio"><input className="campo" placeholder="Mochila 10L Catau" {...txt('premio')} /></Campo>
        <Campo rotulo="Título"><input className="campo" placeholder="Hora Catau Camping" {...txt('titulo')} /></Campo>
        <div className="md:col-span-2"><Campo rotulo="Descrição para o público"><textarea className="campo min-h-[80px]" {...txt('descricao')} /></Campo></div>
        <div className="md:col-span-2"><Campo rotulo="Pergunta feita no ar" dica="Só aparece no estúdio, para o locutor ler na hora."><textarea className="campo min-h-[70px]" {...txt('pergunta')} /></Campo></div>
        <div className="md:col-span-2"><Campo rotulo="Regulamento"><textarea className="campo min-h-[180px] text-sm" {...txt('regulamento')} /></Campo></div>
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
        <button onClick={salvar} className="btn-primario"><Save size={17} /> Salvar</button>
        <button onClick={() => onFim()} className="btn-fantasma">Cancelar</button>
      </div>
    </Bloco>
  )
}

function Detalhe({ s, onEditar }: { s: Sorteio; onEditar: () => void }) {
  const parts = useAssinar<Participacao[]>((cb) => api.observarParticipacoes(s.id, cb), [s.id], [])
  const [filtro, setFiltro] = useState('')
  const lista = parts.filter((p) => `${p.nome} ${p.clube} ${p.instagram}`.toLowerCase().includes(filtro.toLowerCase()))

  function exportar() {
    const linhas = [['Nome', 'Clube', 'Instagram', 'Sem Instagram', 'Segue rádio', 'Segue Catau', 'Curtiu/comentou', 'Comentário confirmado', 'Situação', 'Prêmio retirado']]
    parts.forEach((p) => linhas.push([p.nome, p.clube, p.instagram, sn(p.semInstagram), sn(p.checks.seguiuRadio), sn(p.checks.seguiuCatau), sn(p.checks.curtiuComentou), sn(p.comentarioConfirmado), STATUS[p.status], sn(p.premioRetirado)]))
    const csv = '﻿' + linhas.map((l) => l.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    a.download = `inscritos-${(s.premio || s.titulo).replace(/\W+/g, '-').toLowerCase()}.csv`
    a.click()
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[380px_minmax(0,1fr)]">
      <div className="flex flex-col gap-4">
        <Bloco titulo="No ar" acao={<button onClick={onEditar} className="btn-fantasma px-3 py-1.5 text-sm"><Pencil size={15} /> Editar</button>}>
          <PainelSorteio sorteio={s} />
        </Bloco>
        <div className="flex flex-wrap gap-2">
          {s.status !== 'aberto' && <button onClick={() => api.salvarSorteio({ id: s.id, status: 'aberto' })} className="btn-fantasma py-2 text-sm">Abrir no app</button>}
          {s.status === 'aberto' && <button onClick={() => api.salvarSorteio({ id: s.id, status: 'encerrado' })} className="btn-fantasma py-2 text-sm">Encerrar inscrições</button>}
        </div>
      </div>
      <Bloco titulo={`Inscritos (${parts.length})`} acao={<button onClick={exportar} className="btn-fantasma px-3 py-1.5 text-sm"><Download size={15} /> Planilha</button>}>
        <input className="campo mb-3" placeholder="Buscar por nome, clube ou @" value={filtro} onChange={(e) => setFiltro(e.target.value)} />
        <div className="-mx-5 overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="text-left text-xs uppercase tracking-wider text-suave">
              <tr><th className="px-5 py-2">Nome</th><th className="px-2">Instagram</th><th className="px-2">Passos</th><th className="px-2">Situação</th><th className="px-5">Prêmio</th></tr>
            </thead>
            <tbody className="divide-y divide-linha">
              {lista.map((p) => (
                <tr key={p.uid}>
                  <td className="px-5 py-2.5"><b>{p.nome}</b><span className="block text-xs text-suave">{p.clube}</span></td>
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
  )
}
const sn = (b: boolean) => (b ? 'sim' : 'não')
