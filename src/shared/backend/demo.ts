// MODO DEMONSTRAÇÃO — usado quando o .env não tem as chaves do Firebase.
// Tudo fica salvo só neste navegador (localStorage) e sincroniza entre abas abertas,
// então dá para abrir o app do ouvinte e o estúdio lado a lado e testar.
import { CONFIG_PADRAO, QUIZ_PADRAO } from '../tipos'
import type {
  ConfigApp, Convite, Equipe, EstadoQuiz, Foto, InstagramPublico, Participacao, PerguntaQuiz, Recado, ResultadoQuiz, Sorteio,
} from '../tipos'
import { codigoAleatorio, embaralhar, lerQr, mesclar, type Backend, type Cancelar } from './contrato'

interface Tentativa {
  sid: string
  uid: string
  ordem: number[]
  indice: number
  acertos: number
  iniciadoEm: number
  servidaEm: number
  andamento: boolean
}

interface Banco {
  config: ConfigApp
  instagram: InstagramPublico
  recados: Recado[]
  fotos: Foto[]
  sorteios: Sorteio[]
  participacoes: Participacao[]
  perguntas: Record<string, PerguntaQuiz[]>
  tentativas: Tentativa[]
  resultados: (ResultadoQuiz & { sid: string })[]
  convites: Convite[]
  equipe: Equipe | null
}

const CHAVE = 'rpj-demo-v2'
const UID_CHAVE = 'rpj-demo-uid'
const agora = () => Date.now()
const id = () => codigoAleatorio(12)
const MIN = 60_000
/** Folga para a internet: depois disso a resposta conta como "saiu da página". */
const FOLGA_MS = 4000

/** "Fotos" de exemplo (desenhos), só para o mural não ficar vazio na demonstração. */
function fotoExemplo(c1: string, c2: string, sol: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="400" height="500" fill="url(#g)"/><circle cx="290" cy="150" r="56" fill="${sol}"/><path d="M0 360 120 230 220 330 300 260 400 350V500H0Z" fill="#1d2a14"/><path d="M150 430 210 330 270 430Z" fill="#F26419"/><path d="M0 440H400V500H0Z" fill="#10180B"/></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

function semente(): Banco {
  const t = agora()
  const recado = (i: number, tipo: Recado['tipo'], nome: string, clube: string, cidade: string, pais: string, texto: string, status: Recado['status'], musica: Recado['musica'] = null): Recado => ({
    id: `r${i}`, uid: `u${i}`, tipo, nome, clube, cidade, pais, texto, musica, status, criadoEm: t - i * 4 * MIN,
    lidoEm: status === 'lido' ? t - i * 3 * MIN : null,
  })
  const foto = (i: number, nome: string, clube: string, cidade: string, pais: string, legenda: string, cores: [string, string, string]): Foto => ({
    id: `f${i}`, uid: `u${20 + i}`, nome, clube, cidade, pais, instagram: '', legenda, url: fotoExemplo(...cores), caminho: '',
    status: 'aprovada', naTela: i < 3, criadoEm: t - i * 9 * MIN,
  })
  return {
    config: mesclar(CONFIG_PADRAO, {
      aoVivo: { proxima: 'Hoje, às 15h' },
      programa: { nome: 'Manhã no Campori', locutor: 'Marciel' },
      meta: { ativa: true, conta: 'radio', alvo: 5000, titulo: 'Rumo aos 5 mil seguidores!', recompensa: 'Sorteio extra de um kit Catau Camping' },
      telao: { mensagem: { titulo: 'Bem-vindos ao Campori!', texto: 'Mande seu recado e sua foto pelo app da rádio.' } },
    }),
    instagram: {
      radio: { usuario: 'radioperfiljovem', seguidores: 3712, ultimoPost: null },
      catau: { usuario: 'cataucamping', seguidores: 2480, ultimoPost: null },
      atualizadoEm: t - 6 * MIN,
    },
    recados: [
      recado(1, 'aniversario', 'Clube Orion', 'Orion', 'Curitiba', 'Brasil', 'Hoje é aniversário da nossa conselheira Raquel! Parabéns, você é demais!', 'aprovado', { titulo: 'Parabéns pra você', artista: '' }),
      recado(2, 'recado', 'Mateus', 'Pioneiros', 'Campinas', 'Brasil', 'Alô clube Pioneiros, encontro na barraca às 18h para ensaiar o grito de guerra!', 'aprovado'),
      recado(3, 'oracao', 'Lívia', 'Lírio dos Vales', 'Asunción', 'Paraguay', 'Peço oração pela minha avó, que está internada.', 'pendente'),
      recado(4, 'achados', 'Equipe de apoio', '', 'Barretos', 'Brasil', 'Foi encontrada uma garrafa azul com adesivos perto do refeitório.', 'pendente'),
      recado(5, 'dedicatoria', 'Rafa', 'Águia Real', 'Goiânia', 'Brasil', 'Mando um abraço pra galera do Águia Real que veio de Goiânia!', 'lido', { titulo: 'Sempre Desbravador', artista: 'Hino do Campori' }),
      recado(6, 'recado', 'Sofía', 'Estrella del Sur', 'Montevideo', 'Uruguay', '', 'pendente', { titulo: 'Somos Conquistadores', artista: '' }),
    ],
    fotos: [
      foto(0, 'Ana Clara', 'Águia Real', 'Goiânia', 'Brasil', 'Nascer do sol no acampamento', ['#FFB347', '#E20000', '#FFD400']),
      foto(1, 'Pedro', 'Lírio dos Vales', 'Asunción', 'Paraguay', 'Nossa barraca!', ['#5DA9E9', '#1B4965', '#FFF3B0']),
      foto(2, 'Júlia', 'Orion', 'Curitiba', 'Brasil', '', ['#F7B267', '#F26419', '#FFFFFF']),
      foto(3, 'Lucas', 'Pioneiros', 'Campinas', 'Brasil', 'Fim de tarde', ['#9D4EDD', '#E20000', '#FFD400']),
      foto(4, 'Bia', 'Estrela do Mar', 'Santos', 'Brasil', '', ['#8ECAE6', '#219EBC', '#FFB703']),
      foto(5, 'Davi', 'Leão de Judá', 'Lima', 'Perú', 'Fogueira', ['#2B2D42', '#E20000', '#FF9F1C']),
    ],
    sorteios: [
      {
        id: 's1', modelo: 'pergunta-ouro', titulo: 'Kit Mochileiro Catau Camping', premio: 'Mochila 10L + chapéu de campo', status: 'aberto',
        descricao: 'Cumpra os passos, gere seu QR code e fique ligado na rádio: o locutor chama um participante e faz uma pergunta. Acertou, levou!',
        pergunta: 'Em que ano o Clube de Desbravadores foi oficializado pela Igreja Adventista no mundo?', tema: '',
        regulamento: 'Promoção cultural gratuita. O participante chamado precisa responder corretamente a pergunta no ar. É preciso estar seguindo os perfis indicados no momento da conferência. O Instagram não patrocina, administra ou tem qualquer relação com esta promoção.',
        exigeRadio: true, exigeCatau: true, exigeCurtirComentar: true, quiz: QUIZ_PADRAO, criadoEm: t - 60 * MIN, ganhador: null,
      },
      {
        id: 's2', modelo: 'quiz', titulo: 'Quiz relâmpago', premio: 'Lanterna de cabeça Catau', status: 'aberto',
        descricao: 'Responda rápido! Os melhores colocados vão para a pergunta de ouro no ar.', pergunta: 'Qual é o primeiro livro da Bíblia?', tema: '',
        regulamento: 'Promoção cultural gratuita. Cada pessoa responde uma única vez. Se sair da página durante o quiz, ele é encerrado. Os mais bem colocados (mais acertos e menor tempo) são chamados para a pergunta de ouro no ar.',
        exigeRadio: true, exigeCatau: false, exigeCurtirComentar: false, quiz: { ...QUIZ_PADRAO, totalPerguntas: 5, segundosPorPergunta: 12, minimoAcertos: 3, classificados: 5 },
        criadoEm: t - 30 * MIN, ganhador: null,
      },
      {
        id: 's3', modelo: 'foto', titulo: 'Foto do acampamento', premio: 'Cadeira de camping Catau', status: 'aberto',
        descricao: 'Mande a foto mais criativa do seu clube no acampamento. A equipe escolhe a vencedora.', pergunta: '',
        tema: 'A foto mais criativa do seu clube no acampamento', regulamento: 'Promoção cultural gratuita. A foto precisa ser sua e mostrar o seu clube. A equipe da rádio escolhe a vencedora pelo critério de criatividade.',
        exigeRadio: true, exigeCatau: true, exigeCurtirComentar: false, quiz: QUIZ_PADRAO, criadoEm: t - 20 * MIN, ganhador: null,
      },
    ],
    participacoes: ['Gabriel|Orion|gabriel.dbv', 'Sofia|Águia Real|sofia_aguia', 'Enzo|Pioneiros|enzo.pioneiro'].map((s, i) => {
      const [nome, clube, instagram] = s.split('|')
      return {
        uid: `u${10 + i}`, sorteioId: 's1', nome, clube, cidade: '', pais: '', instagram, semInstagram: false,
        checks: { seguiuRadio: true, seguiuCatau: true, curtiuComentou: true }, comentarioConfirmado: i !== 2,
        codigo: codigoAleatorio(), resposta: '', fotoUrl: '', fotoCaminho: '', status: 'inscrito', premioRetirado: false, criadoEm: t - (20 - i) * MIN,
      }
    }),
    perguntas: {
      s2: [
        { texto: 'Qual é a cidade-sede do VI Campori Sul-Americano?', opcoes: ['Barretos', 'Curitiba', 'Brasília', 'Goiânia'], correta: 0 },
        { texto: 'Qual é o lema do VI Campori?', opcoes: ['Sempre Desbravador', 'Rumo ao Norte', 'Fé e Ação', 'Pronto para Servir'], correta: 0 },
        { texto: 'Quantos livros tem a Bíblia?', opcoes: ['55', '66', '72', '39'], correta: 1 },
        { texto: 'Quem construiu a arca?', opcoes: ['Moisés', 'Abraão', 'Noé', 'Davi'], correta: 2 },
        { texto: 'Qual é o primeiro livro da Bíblia?', opcoes: ['Êxodo', 'Gênesis', 'Mateus', 'Salmos'], correta: 1 },
        { texto: 'Em que ano acontece este Campori?', opcoes: ['2025', '2026', '2027', '2028'], correta: 2 },
        { texto: 'Quem apresenta a Rádio Perfil Jovem no Campori?', opcoes: ['Catau Camping', 'Rádio Novo Tempo', 'Clube Orion', 'Ninguém'], correta: 0 },
      ],
    },
    tentativas: [],
    resultados: [
      { sid: 's2', uid: 'u30', nome: 'Helena', clube: 'Orion', acertos: 5, total: 5, tempoMs: 21400, motivo: 'concluiu', finalizadoEm: t - 9 * MIN },
      { sid: 's2', uid: 'u31', nome: 'Miguel', clube: 'Pioneiros', acertos: 5, total: 5, tempoMs: 28900, motivo: 'concluiu', finalizadoEm: t - 8 * MIN },
      { sid: 's2', uid: 'u32', nome: 'Valentina', clube: 'Estrella del Sur', acertos: 4, total: 5, tempoMs: 19800, motivo: 'concluiu', finalizadoEm: t - 7 * MIN },
      { sid: 's2', uid: 'u33', nome: 'Arthur', clube: 'Águia Real', acertos: 3, total: 5, tempoMs: 33000, motivo: 'concluiu', finalizadoEm: t - 6 * MIN },
      { sid: 's2', uid: 'u34', nome: 'Laura', clube: 'Lírio dos Vales', acertos: 2, total: 5, tempoMs: 15000, motivo: 'saiu', finalizadoEm: t - 5 * MIN },
    ],
    convites: [],
    equipe: null,
  }
}

function carregar(): Banco {
  try {
    const raw = localStorage.getItem(CHAVE)
    if (raw) { const b = JSON.parse(raw) as Banco; return { ...semente(), ...b, config: mesclar(CONFIG_PADRAO, b.config) } }
  } catch { /* volta para a semente */ }
  return semente()
}

let banco = carregar()
const ouvintes = new Set<() => void>()
function salvar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(banco)) } catch { alert('O armazenamento do modo demonstração encheu. Limpe os dados do site.') }
  ouvintes.forEach((f) => f())
}
window.addEventListener('storage', (e) => {
  if (e.key === CHAVE) { banco = carregar(); ouvintes.forEach((f) => f()) }
})

/** Assina um "pedaço" do banco: chama cb agora e a cada mudança. */
function assinar<T>(ler: (b: Banco) => T, cb: (v: T) => void): Cancelar {
  const f = () => cb(structuredClone(ler(banco)))
  ouvintes.add(f)
  queueMicrotask(f)
  return () => ouvintes.delete(f)
}

function meuUid() {
  let u = localStorage.getItem(UID_CHAVE)
  if (!u) { u = 'demo-' + codigoAleatorio(10); localStorage.setItem(UID_CHAVE, u) }
  return u
}

async function reduzirImagem(arquivo: File, max = 900): Promise<string> {
  const bmp = await createImageBitmap(arquivo)
  const r = Math.min(1, max / Math.max(bmp.width, bmp.height))
  const c = document.createElement('canvas')
  c.width = Math.round(bmp.width * r); c.height = Math.round(bmp.height * r)
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height)
  return c.toDataURL('image/jpeg', 0.8)
}

const porData = <T extends { criadoEm: number }>(a: T, b: T) => b.criadoEm - a.criadoEm

// ---------------------------------------------------------------- Quiz (mesma lógica das funções do servidor)
function finalizar(tv: Tentativa, motivo: ResultadoQuiz['motivo']): EstadoQuiz {
  tv.andamento = false
  const p = banco.participacoes.find((x) => x.sorteioId === tv.sid && x.uid === tv.uid)
  const r = { sid: tv.sid, uid: tv.uid, nome: p?.nome ?? '', clube: p?.clube ?? '', acertos: tv.acertos, total: tv.ordem.length, tempoMs: agora() - tv.iniciadoEm, motivo, finalizadoEm: agora() }
  banco.resultados = banco.resultados.filter((x) => !(x.sid === tv.sid && x.uid === tv.uid)).concat(r)
  salvar()
  return { fase: 'fim', acertos: r.acertos, total: r.total, tempoMs: r.tempoMs, motivo }
}
function perguntaAtual(tv: Tentativa, s: Sorteio): EstadoQuiz {
  const q = banco.perguntas[tv.sid][tv.ordem[tv.indice]]
  const ms = s.quiz.segundosPorPergunta * 1000
  return { fase: 'pergunta', indice: tv.indice, total: tv.ordem.length, texto: q.texto, opcoes: q.opcoes, segundos: s.quiz.segundosPorPergunta, restanteMs: Math.max(0, ms - (agora() - tv.servidaEm)) }
}

export const backendDemo: Backend = {
  demo: true,

  async garantirUid() { return meuUid() },
  observarEquipe: (cb) => assinar((b) => b.equipe, cb),
  async entrarEquipe(email) {
    banco.equipe = { uid: 'demo-equipe', email, nome: email.split('@')[0], papel: 'admin' }
    salvar()
  },
  async sairEquipe() { banco.equipe = null; salvar() },
  async definirPapel() { /* sem efeito na demonstração */ },
  async criarConvite(papel, horas, maxUsos) {
    const c: Convite = { id: codigoAleatorio(24), papel, criadoEm: agora(), expiraEm: agora() + horas * 3600_000, maxUsos, usos: 0, criadoPor: banco.equipe?.email ?? '' }
    banco.convites.push(c); salvar()
    return c
  },
  observarConvites: (cb) => assinar((b) => b.convites.filter((c) => c.expiraEm > agora() && c.usos < c.maxUsos).sort(porData), cb),
  async revogarConvite(cid) { banco.convites = banco.convites.filter((c) => c.id !== cid); salvar() },
  async aceitarConvite(token, dados) {
    const c = banco.convites.find((x) => x.id === token)
    if (!c || c.expiraEm < agora() || c.usos >= c.maxUsos) throw new Error('Este convite expirou ou já foi usado.')
    c.usos++
    banco.equipe = { uid: 'demo-' + codigoAleatorio(6), email: dados.email, nome: dados.nome, papel: c.papel }
    salvar()
  },

  observarConfig: (cb) => assinar((b) => b.config, cb),
  async salvarConfig(patch) { banco.config = mesclar(banco.config, patch); salvar() },
  observarInstagram: (cb) => assinar((b) => b.instagram, cb),
  async salvarTokenInstagram() { /* na demonstração não há Instagram de verdade */ },
  async enviarArquivoMarca(arquivo) { return reduzirImagem(arquivo, 700) },

  async criarRecado(r) {
    banco.recados.push({ ...r, id: id(), uid: meuUid(), status: 'pendente', criadoEm: agora(), lidoEm: null })
    salvar()
  },
  observarMeusRecados: (cb) => assinar((b) => b.recados.filter((r) => r.uid === meuUid()).sort(porData), cb),
  observarRecadosLidos: (cb) => assinar((b) => b.recados.filter((r) => r.status === 'lido').sort((a, c) => (c.lidoEm ?? 0) - (a.lidoEm ?? 0)).slice(0, 20), cb),
  observarRecadosEquipe: (cb) => assinar((b) => b.recados.filter((r) => r.status !== 'recusado').sort(porData).slice(0, 200), cb),
  async atualizarRecado(rid, patch) {
    const r = banco.recados.find((x) => x.id === rid)
    if (r) Object.assign(r, patch, patch.status === 'lido' ? { lidoEm: agora() } : {})
    salvar()
  },

  async enviarFoto(arquivo, dados) {
    const url = await reduzirImagem(arquivo)
    banco.fotos.push({ ...dados, id: id(), uid: meuUid(), url, caminho: '', status: 'pendente', naTela: false, criadoEm: agora() })
    salvar()
  },
  observarFotosAprovadas: (cb) => assinar((b) => b.fotos.filter((f) => f.status === 'aprovada').sort(porData), cb),
  observarMinhasFotos: (cb) => assinar((b) => b.fotos.filter((f) => f.uid === meuUid()).sort(porData), cb),
  observarFotosEquipe: (cb) => assinar((b) => b.fotos.filter((f) => f.status !== 'recusada').sort(porData), cb),
  async atualizarFoto(fid, patch) { const f = banco.fotos.find((x) => x.id === fid); if (f) Object.assign(f, patch); salvar() },
  async removerFoto(foto) { banco.fotos = banco.fotos.filter((f) => f.id !== foto.id); salvar() },

  observarSorteios: (cb, rascunhos) => assinar((b) => b.sorteios.filter((s) => rascunhos || s.status !== 'rascunho').sort(porData), cb),
  async salvarSorteio(s) {
    if (s.id) {
      const x = banco.sorteios.find((y) => y.id === s.id)
      if (x) Object.assign(x, s)
      salvar()
      return s.id
    }
    const novo: Sorteio = {
      id: id(), modelo: 'pergunta-ouro', titulo: '', premio: '', descricao: '', pergunta: '', tema: '', regulamento: '', status: 'rascunho',
      exigeRadio: true, exigeCatau: true, exigeCurtirComentar: true, quiz: QUIZ_PADRAO, ganhador: null, ...s, criadoEm: agora(),
    }
    banco.sorteios.push(novo)
    salvar()
    return novo.id
  },
  async participar(sorteioId, dados, foto) {
    const uid = meuUid()
    if (banco.participacoes.some((p) => p.sorteioId === sorteioId && p.uid === uid)) return
    const fotoUrl = foto ? await reduzirImagem(foto) : ''
    banco.participacoes.push({
      ...dados, uid, sorteioId, codigo: codigoAleatorio(), fotoUrl, fotoCaminho: '', status: 'inscrito', premioRetirado: false,
      comentarioConfirmado: false, criadoEm: agora(),
    })
    salvar()
  },
  observarMinhaParticipacao: (sid, cb) => assinar((b) => b.participacoes.find((p) => p.sorteioId === sid && p.uid === meuUid()) ?? null, cb),
  observarParticipacoes: (sid, cb) => assinar((b) => b.participacoes.filter((p) => p.sorteioId === sid).sort((a, c) => a.criadoEm - c.criadoEm), cb),
  async chamarCandidato(sid) {
    const aptos = banco.participacoes.filter((p) => p.sorteioId === sid && p.status === 'inscrito')
    if (!aptos.length) return null
    const escolhido = aptos[Math.floor(Math.random() * aptos.length)]
    escolhido.status = 'chamado'
    salvar()
    return structuredClone(escolhido)
  },
  async definirResultado(sid, uid, status) {
    let p = banco.participacoes.find((x) => x.sorteioId === sid && x.uid === uid)
    const s = banco.sorteios.find((x) => x.id === sid)
    if (!p) {
      // Classificado do quiz de exemplo que não tem inscrição na demonstração.
      const r = banco.resultados.find((x) => x.sid === sid && x.uid === uid)
      if (!r) return
      p = { uid, sorteioId: sid, nome: r.nome, clube: r.clube, cidade: '', pais: '', instagram: '', semInstagram: true, checks: { seguiuRadio: true, seguiuCatau: true, curtiuComentou: true }, comentarioConfirmado: false, codigo: codigoAleatorio(), resposta: '', fotoUrl: '', fotoCaminho: '', status: 'inscrito', premioRetirado: false, criadoEm: agora() }
      banco.participacoes.push(p)
    }
    p.status = status
    if (s && status === 'ganhador') s.ganhador = { uid, nome: p.nome, instagram: p.instagram }
    salvar()
  },
  async marcarRetirado(sid, uid, v) {
    const p = banco.participacoes.find((x) => x.sorteioId === sid && x.uid === uid)
    if (p) p.premioRetirado = v
    salvar()
  },
  async buscarPorQr(texto) {
    const q = lerQr(texto)
    if (!q) return null
    const participacao = banco.participacoes.find((p) => p.sorteioId === q.sorteioId && p.uid === q.uid && p.codigo === q.codigo)
    const sorteio = banco.sorteios.find((s) => s.id === q.sorteioId)
    return participacao && sorteio ? structuredClone({ sorteio, participacao }) : null
  },

  async lerPerguntasQuiz(sid) { return structuredClone(banco.perguntas[sid] ?? []) },
  async salvarPerguntasQuiz(sid, perguntas) { banco.perguntas[sid] = perguntas; salvar() },
  async iniciarQuiz(sid) {
    const s = banco.sorteios.find((x) => x.id === sid)
    const uid = meuUid()
    if (!s || s.modelo !== 'quiz' || s.status !== 'aberto') throw new Error('O quiz não está aberto agora.')
    if (s.quiz.fechaEm && agora() > s.quiz.fechaEm) throw new Error('O tempo do quiz acabou.')
    if (!banco.participacoes.some((p) => p.sorteioId === sid && p.uid === uid)) throw new Error('Faça a inscrição primeiro.')
    const antiga = banco.tentativas.find((x) => x.sid === sid && x.uid === uid)
    if (antiga) {
      if (antiga.andamento) finalizar(antiga, 'saiu')
      const r = banco.resultados.find((x) => x.sid === sid && x.uid === uid)
      return { fase: 'fim', acertos: r?.acertos ?? 0, total: r?.total ?? 0, tempoMs: r?.tempoMs ?? 0, motivo: 'ja-respondeu' }
    }
    const banco_ = banco.perguntas[sid] ?? []
    if (!banco_.length) throw new Error('O quiz ainda não tem perguntas.')
    const ordem = embaralhar(banco_.map((_, i) => i)).slice(0, Math.min(s.quiz.totalPerguntas, banco_.length))
    const tv: Tentativa = { sid, uid, ordem, indice: 0, acertos: 0, iniciadoEm: agora(), servidaEm: agora(), andamento: true }
    banco.tentativas.push(tv)
    salvar()
    return perguntaAtual(tv, s)
  },
  async responderQuiz(sid, opcao) {
    const s = banco.sorteios.find((x) => x.id === sid)!
    const tv = banco.tentativas.find((x) => x.sid === sid && x.uid === meuUid())
    if (!tv || !tv.andamento) return { fase: 'fim', acertos: tv?.acertos ?? 0, total: tv?.ordem.length ?? 0, tempoMs: 0, motivo: 'ja-respondeu' }
    const passou = agora() - tv.servidaEm
    if (passou > s.quiz.segundosPorPergunta * 1000 + FOLGA_MS) return finalizar(tv, 'tempo')
    const q = banco.perguntas[sid][tv.ordem[tv.indice]]
    if (opcao !== null && opcao === q.correta && passou <= s.quiz.segundosPorPergunta * 1000 + 1500) tv.acertos++
    tv.indice++
    if (tv.indice >= tv.ordem.length) return finalizar(tv, 'concluiu')
    tv.servidaEm = agora()
    salvar()
    return perguntaAtual(tv, s)
  },
  abandonarQuiz(sid) {
    const tv = banco.tentativas.find((x) => x.sid === sid && x.uid === meuUid())
    if (tv?.andamento) finalizar(tv, 'saiu')
  },
  observarRanking: (sid, cb) => assinar((b) => b.resultados.filter((r) => r.sid === sid), cb),
  observarMeuResultado: (sid, cb) => assinar((b) => b.resultados.find((r) => r.sid === sid && r.uid === meuUid()) ?? null, cb),
}

/** Apaga os dados de demonstração e volta ao exemplo inicial. */
export function reiniciarDemo() { localStorage.removeItem(CHAVE); banco = semente(); salvar() }
