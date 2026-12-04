// MODO DEMONSTRAÇÃO — usado quando o .env não tem as chaves do Firebase.
// Tudo fica salvo só neste navegador (localStorage) e sincroniza entre abas abertas,
// então dá para abrir o app do ouvinte e o estúdio lado a lado e testar.
import { CONFIG_PADRAO } from '../tipos'
import type { ConfigApp, Equipe, Foto, InstagramPublico, ItemProgramacao, Musica, Participacao, Pedido, Recado, Sorteio } from '../tipos'
import { codigoAleatorio, lerQr, mesclar, type Backend, type Cancelar } from './contrato'

interface Banco {
  config: ConfigApp
  instagram: InstagramPublico
  musicas: Musica[]
  pedidos: Pedido[]
  votos: Record<string, string[]>
  recados: Recado[]
  fotos: Foto[]
  sorteios: Sorteio[]
  participacoes: Participacao[]
  programacao: ItemProgramacao[]
  equipe: Equipe | null
}

const CHAVE = 'rpj-demo-v1'
const UID_CHAVE = 'rpj-demo-uid'
const agora = () => Date.now()
const id = () => codigoAleatorio(12)
const MIN = 60_000

function semente(): Banco {
  const t = agora()
  const hoje = new Date().toISOString().slice(0, 10)
  const musicas: Musica[] = [
    ['Trilha do Amanhecer', 'Coral Jovem'], ['Acampamento sob as Estrelas', 'Grupo Horizonte'], ['Sempre Desbravador', 'Hino do Campori'],
    ['Fogueira de Louvor', 'Banda Caminho'], ['Mochila nas Costas', 'Trio Esperança'], ['Rumo ao Norte', 'Vozes do Vale'],
    ['Chuva de Graça', 'Ministério Aurora'], ['Ideal JA', 'Coral Unido'], ['Bandeira ao Vento', 'Grupo Horizonte'],
    ['Passos de Fé', 'Banda Caminho'], ['Luz na Floresta', 'Vozes do Vale'], ['Canção do Explorador', 'Trio Esperança'],
  ].map(([titulo, artista], i) => ({ id: `m${i}`, titulo, artista }))
  const pedido = (i: number, m: Musica, nome: string, clube: string, votos: number, status: Pedido['status'], ded = ''): Pedido => ({
    id: `p${i}`, uid: `u${i}`, musicaId: m.id, titulo: m.titulo, artista: m.artista, nome, clube, dedicatoria: ded,
    status, votos, criadoEm: t - i * 7 * MIN, tocouEm: status === 'tocou' ? t - i * 5 * MIN : null,
  })
  const recado = (i: number, tipo: Recado['tipo'], nome: string, clube: string, texto: string, status: Recado['status']): Recado => ({
    id: `r${i}`, uid: `u${i}`, tipo, nome, clube, cidade: 'Barretos', pais: 'Brasil', texto, status, criadoEm: t - i * 4 * MIN,
    lidoEm: status === 'lido' ? t - i * 3 * MIN : null,
  })
  return {
    config: mesclar(CONFIG_PADRAO, {
      tocandoAgora: { titulo: 'Fogueira de Louvor', artista: 'Banda Caminho', desde: t - 2 * MIN },
      programa: { nome: 'Manhã no Campori', locutor: 'Marciel' },
      meta: { ativa: true, conta: 'radio', alvo: 5000, titulo: 'Rumo aos 5 mil seguidores!', recompensa: 'Sorteio extra de um kit Catau Camping' },
    }),
    instagram: {
      radio: { usuario: 'radioperfiljovem', seguidores: 3712, ultimoPost: null },
      catau: { usuario: 'cataucamping', seguidores: 2480, ultimoPost: null },
      atualizadoEm: t - 6 * MIN,
    },
    musicas,
    pedidos: [
      pedido(1, musicas[2], 'Ana Clara', 'Águia Real', 14, 'aprovado', 'Para todo o clube Águia Real!'),
      pedido(2, musicas[7], 'Pedro', 'Lírio dos Vales', 9, 'aprovado'),
      pedido(3, musicas[0], 'Júlia', 'Orion', 6, 'aprovado', 'Para minha mãe, que está na cozinha do acampamento'),
      pedido(4, musicas[9], 'Lucas', 'Pioneiros', 2, 'pendente'),
      pedido(5, musicas[4], 'Bia', 'Estrela do Mar', 1, 'tocou'),
      pedido(6, musicas[10], 'Davi', 'Leão de Judá', 1, 'tocou'),
    ],
    votos: {},
    recados: [
      recado(1, 'aniversario', 'Clube Orion', 'Orion', 'Hoje é aniversário da nossa conselheira Raquel! Parabéns, você é demais!', 'aprovado'),
      recado(2, 'recado', 'Mateus', 'Pioneiros', 'Alô clube Pioneiros, encontro na barraca às 18h para ensaiar o grito de guerra!', 'aprovado'),
      recado(3, 'oracao', 'Lívia', 'Lírio dos Vales', 'Peço oração pela minha avó, que está internada.', 'pendente'),
      recado(4, 'achados', 'Equipe de apoio', '', 'Foi encontrada uma garrafa azul com adesivos perto do refeitório.', 'pendente'),
      recado(5, 'dedicatoria', 'Rafa', 'Águia Real', 'Mando um abraço pra galera do Águia Real que veio de Goiânia!', 'lido'),
    ],
    fotos: [],
    sorteios: [{
      id: 's1', titulo: 'Kit Mochileiro Catau Camping', premio: 'Mochila 10L + chapéu de campo', status: 'aberto',
      descricao: 'Cumpra os passos, gere seu QR code e fique ligado na rádio: o locutor chama um participante e faz uma pergunta. Acertou, levou!',
      pergunta: 'Em que ano foi fundado o Clube de Desbravadores?',
      regulamento: 'Promoção cultural sem custo. O participante chamado precisa responder corretamente a pergunta no ar. É preciso estar seguindo os perfis indicados no momento da conferência. O Instagram não patrocina, administra ou tem qualquer relação com esta promoção.',
      exigeRadio: true, exigeCatau: true, exigeCurtirComentar: true, criadoEm: t - 60 * MIN, ganhador: null,
    }],
    participacoes: ['Gabriel|Orion|gabriel.dbv', 'Sofia|Águia Real|sofia_aguia', 'Enzo|Pioneiros|enzo.pioneiro'].map((s, i) => {
      const [nome, clube, instagram] = s.split('|')
      return {
        uid: `u${10 + i}`, sorteioId: 's1', nome, clube, instagram, semInstagram: false,
        checks: { seguiuRadio: true, seguiuCatau: true, curtiuComentou: true }, comentarioConfirmado: i !== 2,
        codigo: codigoAleatorio(), status: 'inscrito', premioRetirado: false, criadoEm: t - (20 - i) * MIN,
      }
    }),
    programacao: [
      ['07:00', 'Despertar Campori', 'Música e avisos para começar o dia'], ['09:30', 'Manhã no Campori', 'Pedidos de música e recados'],
      ['12:00', 'Hora Catau Camping', 'Quiz e sorteio do patrocinador'], ['15:00', 'Tarde Jovem', 'Entrevistas com os clubes'],
      ['19:00', 'Especial da Noite', 'Destaques do dia e dedicatórias'],
    ].map(([hora, titulo, descricao], i) => ({ id: `g${i}`, dia: hoje, hora, titulo, descricao })),
    equipe: null,
  }
}

function carregar(): Banco {
  try {
    const raw = localStorage.getItem(CHAVE)
    if (raw) return { ...semente(), ...JSON.parse(raw) }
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

  observarConfig: (cb) => assinar((b) => b.config, cb),
  async salvarConfig(patch) { banco.config = mesclar(banco.config, patch); salvar() },
  observarInstagram: (cb) => assinar((b) => b.instagram, cb),
  async salvarTokenInstagram() { /* na demonstração não há Instagram de verdade */ },
  async enviarArquivoMarca(arquivo) { return reduzirImagem(arquivo, 700) },

  observarCatalogo: (cb) => assinar((b) => [...b.musicas].sort((a, c) => a.titulo.localeCompare(c.titulo)), cb),
  async importarCatalogo(lista) { lista.forEach((m) => banco.musicas.push({ ...m, id: id() })); salvar(); return lista.length },
  async removerMusica(mid) { banco.musicas = banco.musicas.filter((m) => m.id !== mid); salvar() },
  async criarPedido(p) {
    banco.pedidos.push({ ...p, id: id(), uid: meuUid(), status: 'pendente', votos: 1, criadoEm: agora(), tocouEm: null })
    salvar()
  },
  async votarPedido(pid) {
    const u = meuUid()
    const lista = (banco.votos[pid] ??= [])
    if (lista.includes(u)) return
    lista.push(u)
    const p = banco.pedidos.find((x) => x.id === pid)
    if (p) p.votos++
    salvar()
  },
  observarFila: (cb) => assinar((b) => b.pedidos.filter((p) => p.status === 'aprovado').sort((a, c) => c.votos - a.votos || a.criadoEm - c.criadoEm), cb),
  observarTocadas: (cb) => assinar((b) => b.pedidos.filter((p) => p.status === 'tocou').sort((a, c) => (c.tocouEm ?? 0) - (a.tocouEm ?? 0)).slice(0, 10), cb),
  observarMeusPedidos: (cb) => assinar((b) => b.pedidos.filter((p) => p.uid === meuUid()).sort(porData), cb),
  observarPedidosEquipe: (cb) => assinar((b) => b.pedidos.filter((p) => p.status === 'pendente' || p.status === 'aprovado').sort(porData), cb),
  async atualizarPedido(pid, patch) {
    const p = banco.pedidos.find((x) => x.id === pid)
    if (p) Object.assign(p, patch, patch.status === 'tocou' ? { tocouEm: agora() } : {})
    salvar()
  },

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
    banco.fotos.push({ ...dados, id: id(), uid: meuUid(), url, caminho: '', status: 'pendente', criadoEm: agora() })
    salvar()
  },
  observarFotosAprovadas: (cb) => assinar((b) => b.fotos.filter((f) => f.status === 'aprovada').sort(porData), cb),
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
      id: id(), titulo: '', premio: '', descricao: '', pergunta: '', regulamento: '', status: 'rascunho',
      exigeRadio: true, exigeCatau: true, exigeCurtirComentar: true, ganhador: null, ...s, criadoEm: agora(),
    }
    banco.sorteios.push(novo)
    salvar()
    return novo.id
  },
  async participar(sorteioId, dados) {
    const uid = meuUid()
    if (banco.participacoes.some((p) => p.sorteioId === sorteioId && p.uid === uid)) return
    banco.participacoes.push({
      ...dados, uid, sorteioId, codigo: codigoAleatorio(), status: 'inscrito', premioRetirado: false,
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
    const p = banco.participacoes.find((x) => x.sorteioId === sid && x.uid === uid)
    const s = banco.sorteios.find((x) => x.id === sid)
    if (p) p.status = status
    if (p && s && status === 'ganhador') s.ganhador = { uid, nome: p.nome, instagram: p.instagram }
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

  observarProgramacao: (cb) => assinar((b) => [...b.programacao].sort((a, c) => (a.dia + a.hora).localeCompare(c.dia + c.hora)), cb),
  async salvarItemProgramacao(i) {
    const x = i.id && banco.programacao.find((y) => y.id === i.id)
    if (x) Object.assign(x, i)
    else banco.programacao.push({ dia: '', hora: '', titulo: '', descricao: '', ...i, id: id() })
    salvar()
  },
  async removerItemProgramacao(gid) { banco.programacao = banco.programacao.filter((g) => g.id !== gid); salvar() },
}

/** Apaga os dados de demonstração e volta ao exemplo inicial. */
export function reiniciarDemo() { localStorage.removeItem(CHAVE); banco = semente(); salvar() }
