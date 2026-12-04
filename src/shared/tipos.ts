// Modelo de dados do app. Todos os horários estão em milissegundos (Date.now()).

export type Papel = 'admin' | 'moderador' | 'locutor'
export type Idioma = 'pt' | 'es'

export interface ConfigApp {
  aoVivo: {
    modo: 'off' | 'audio' | 'youtube'
    audioUrl: string
    youtubeId: string
  }
  tocandoAgora: { titulo: string; artista: string; desde: number | null }
  programa: { nome: string; locutor: string }
  meta: { ativa: boolean; conta: 'radio' | 'catau'; alvo: number; titulo: string; recompensa: string }
  instagram: { radio: string; catau: string }
  aviso: { ativo: boolean; texto: string; nivel: 'info' | 'urgente'; em: number | null }
  marcas: {
    // URLs enviadas pelo estúdio. Vazio = usa a arte padrão que vem no app.
    seloPt: string
    seloEs: string
    trunfoPt: string
    trunfoEs: string
    logoGiraAoVivo: boolean
  }
}

export interface InstagramPublico {
  radio: ContaInstagram | null
  catau: ContaInstagram | null
  atualizadoEm: number | null
}
export interface ContaInstagram {
  usuario: string
  seguidores: number
  ultimoPost: { id: string; link: string; imagem: string; legenda: string } | null
}

export interface Musica {
  id: string
  titulo: string
  artista: string
}

export type StatusPedido = 'pendente' | 'aprovado' | 'tocou' | 'recusado'
export interface Pedido {
  id: string
  uid: string
  musicaId: string | null
  titulo: string
  artista: string
  nome: string
  clube: string
  dedicatoria: string
  status: StatusPedido
  votos: number
  criadoEm: number
  tocouEm: number | null
}

export type TipoRecado = 'recado' | 'oracao' | 'aniversario' | 'dedicatoria' | 'achados'
export type StatusRecado = 'pendente' | 'suspeito' | 'aprovado' | 'lido' | 'depois' | 'recusado'
export interface Recado {
  id: string
  uid: string
  tipo: TipoRecado
  nome: string
  clube: string
  cidade: string
  pais: string
  texto: string
  status: StatusRecado
  criadoEm: number
  lidoEm: number | null
}

export type StatusFoto = 'pendente' | 'aprovada' | 'recusada'
export interface Foto {
  id: string
  uid: string
  nome: string
  instagram: string
  legenda: string
  url: string
  caminho: string
  status: StatusFoto
  criadoEm: number
}

export type StatusSorteio = 'rascunho' | 'aberto' | 'encerrado'
export interface Sorteio {
  id: string
  titulo: string
  premio: string
  descricao: string
  pergunta: string // pergunta cultural feita no ar para o candidato chamado
  regulamento: string
  status: StatusSorteio
  exigeRadio: boolean
  exigeCatau: boolean
  exigeCurtirComentar: boolean
  criadoEm: number
  ganhador: { uid: string; nome: string; instagram: string } | null
}

export type StatusParticipacao = 'inscrito' | 'chamado' | 'ganhador' | 'nao-acertou' | 'desclassificado'
export interface Participacao {
  uid: string
  sorteioId: string
  nome: string
  clube: string
  instagram: string
  semInstagram: boolean
  checks: { seguiuRadio: boolean; seguiuCatau: boolean; curtiuComentou: boolean }
  comentarioConfirmado: boolean // marcado automaticamente pela API do Instagram
  codigo: string // segredo do QR code
  status: StatusParticipacao
  premioRetirado: boolean
  criadoEm: number
}

export interface ItemProgramacao {
  id: string
  dia: string // AAAA-MM-DD
  hora: string // HH:MM
  titulo: string
  descricao: string
}

export interface Equipe {
  uid: string
  email: string
  nome: string
  papel: Papel
}

export const CONFIG_PADRAO: ConfigApp = {
  aoVivo: { modo: 'off', audioUrl: '', youtubeId: '' },
  tocandoAgora: { titulo: '', artista: '', desde: null },
  programa: { nome: 'Rádio Perfil Jovem', locutor: '' },
  meta: { ativa: false, conta: 'radio', alvo: 5000, titulo: 'Rumo aos 5 mil!', recompensa: 'Sorteio extra da Catau Camping' },
  instagram: { radio: 'radioperfiljovem', catau: 'cataucamping' },
  aviso: { ativo: false, texto: '', nivel: 'info', em: null },
  marcas: { seloPt: '', seloEs: '', trunfoPt: '', trunfoEs: '', logoGiraAoVivo: false },
}
