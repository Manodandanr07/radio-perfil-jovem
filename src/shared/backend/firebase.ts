// Implementação de produção: Firebase (Firestore, Storage, Auth, Functions, App Check).
// A segurança de verdade está nas regras (firestore.rules / storage.rules) e nas Cloud Functions.
import { initializeApp } from 'firebase/app'
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check'
import { getAuth, onAuthStateChanged, signInAnonymously, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import {
  collection, doc, getDoc, getFirestore, limit, onSnapshot, orderBy, query, serverTimestamp, setDoc, Timestamp,
  updateDoc, where, writeBatch, deleteDoc, type DocumentData, type Query,
} from 'firebase/firestore'
import { deleteObject, getDownloadURL, getStorage, ref, uploadBytes } from 'firebase/storage'
import { getFunctions, httpsCallable } from 'firebase/functions'
import { CONFIG_PADRAO } from '../tipos'
import type { ConfigApp, Foto, InstagramPublico, ItemProgramacao, Musica, Papel, Participacao, Pedido, Recado, Sorteio } from '../tipos'
import { codigoAleatorio, lerQr, mesclar, type Backend, type Cancelar } from './contrato'

const env = import.meta.env
export const firebaseConfigurado = Boolean(env.VITE_FIREBASE_API_KEY && env.VITE_FIREBASE_PROJECT_ID)

function criar(): Backend {
  const app = initializeApp({
    apiKey: env.VITE_FIREBASE_API_KEY,
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: env.VITE_FIREBASE_APP_ID,
  })
  if (env.VITE_RECAPTCHA_ENTERPRISE_KEY) {
    initializeAppCheck(app, { provider: new ReCaptchaEnterpriseProvider(env.VITE_RECAPTCHA_ENTERPRISE_KEY), isTokenAutoRefreshEnabled: true })
  }
  const auth = getAuth(app)
  const db = getFirestore(app)
  const storage = getStorage(app)
  const fns = getFunctions(app, 'southamerica-east1')
  const chamar = <I, O>(nome: string) => (dados: I) => httpsCallable<I, O>(fns, nome)(dados).then((r) => r.data)

  // Converte Timestamps do Firestore em milissegundos.
  const ms = (v: unknown) => (v instanceof Timestamp ? v.toMillis() : (v as number | null) ?? null)
  function ler<T>(id: string, d: DocumentData): T {
    const o: Record<string, unknown> = { id, ...d }
    for (const k of ['criadoEm', 'tocouEm', 'lidoEm', 'em', 'desde', 'atualizadoEm']) if (k in o) o[k] = ms(o[k])
    return o as T
  }
  const lista = <T>(q: Query, cb: (v: T[]) => void, onErro?: (e: Error) => void): Cancelar =>
    onSnapshot(q, (s) => cb(s.docs.map((d) => ler<T>(d.id, d.data()))), (e) => { console.error(e); onErro?.(e) })

  async function uid() {
    await auth.authStateReady()
    if (!auth.currentUser) await signInAnonymously(auth)
    return auth.currentUser!.uid
  }
  const comUid = (f: (u: string) => Cancelar): Cancelar => {
    let cancel: Cancelar = () => {}
    let vivo = true
    uid().then((u) => { if (vivo) cancel = f(u) })
    return () => { vivo = false; cancel() }
  }

  /** Grava o documento junto com o "carimbo" de último envio do usuário (limite de frequência nas regras). */
  async function criarComLimite(colecao: string, dados: DocumentData, campo = 'ultimoEnvio') {
    const u = await uid()
    const b = writeBatch(db)
    b.set(doc(db, 'usuarios', u), { [campo]: serverTimestamp() }, { merge: true })
    b.set(doc(collection(db, colecao)), { ...dados, uid: u, criadoEm: serverTimestamp() })
    await b.commit()
  }

  async function comprimir(arquivo: File, max = 1600): Promise<Blob> {
    try {
      const bmp = await createImageBitmap(arquivo)
      const r = Math.min(1, max / Math.max(bmp.width, bmp.height))
      const c = document.createElement('canvas')
      c.width = Math.round(bmp.width * r); c.height = Math.round(bmp.height * r)
      c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height)
      return await new Promise((ok) => c.toBlob((b) => ok(b ?? arquivo), 'image/jpeg', 0.82))
    } catch { return arquivo }
  }

  const participacaoRef = (sid: string, u: string) => doc(db, 'sorteios', sid, 'participacoes', u)

  return {
    demo: false,

    garantirUid: uid,
    observarEquipe(cb) {
      return onAuthStateChanged(auth, async (u) => {
        if (!u || u.isAnonymous) return cb(null)
        const t = await u.getIdTokenResult(true)
        const papel = t.claims.papel as Papel | undefined
        cb(papel ? { uid: u.uid, email: u.email ?? '', nome: u.displayName ?? u.email ?? '', papel } : null)
      })
    },
    async entrarEquipe(email, senha) {
      const c = await signInWithEmailAndPassword(auth, email, senha)
      let t = await c.user.getIdTokenResult(true)
      if (!t.claims.papel) {
        // Primeiro acesso do administrador inicial: o servidor promove a conta (só funciona para o e-mail definido no deploy).
        try {
          await chamar<{ email: string; papel: Papel }, unknown>('definirPapel')({ email: c.user.email ?? '', papel: 'admin' })
          t = await c.user.getIdTokenResult(true)
        } catch { /* não é o admin inicial */ }
      }
      if (!t.claims.papel) { await signOut(auth); throw new Error('Esta conta não faz parte da equipe.') }
    },
    sairEquipe: () => signOut(auth),
    async definirPapel(email, papel) { await chamar<{ email: string; papel: Papel | null }, unknown>('definirPapel')({ email, papel }) },

    observarConfig(cb) {
      return onSnapshot(doc(db, 'config', 'app'), (s) => cb(mesclar(CONFIG_PADRAO, s.exists() ? ler<ConfigApp>('app', s.data()) : {})),
        () => cb(CONFIG_PADRAO))
    },
    salvarConfig: (patch) => setDoc(doc(db, 'config', 'app'), patch as DocumentData, { merge: true }),
    observarInstagram(cb) {
      return onSnapshot(doc(db, 'config', 'instagram'), (s) =>
        cb(s.exists() ? ler<InstagramPublico>('instagram', s.data()) : { radio: null, catau: null, atualizadoEm: null }))
    },
    async salvarTokenInstagram(conta, token) { await chamar('salvarTokenInstagram')({ conta, token }) },
    async enviarArquivoMarca(arquivo, nome) {
      const r = ref(storage, `marcas/${Date.now()}_${nome.replace(/[^\w.-]+/g, '_')}`)
      await uploadBytes(r, arquivo, { contentType: arquivo.type })
      return getDownloadURL(r)
    },

    observarCatalogo: (cb) => lista<Musica>(query(collection(db, 'musicas'), orderBy('titulo')), cb),
    async importarCatalogo(itens) {
      for (let i = 0; i < itens.length; i += 400) {
        const b = writeBatch(db)
        itens.slice(i, i + 400).forEach((m) => b.set(doc(collection(db, 'musicas')), m))
        await b.commit()
      }
      return itens.length
    },
    removerMusica: (id) => deleteDoc(doc(db, 'musicas', id)),
    criarPedido: (p) => criarComLimite('pedidos', { ...p, status: 'pendente', votos: 1, tocouEm: null }),
    async votarPedido(id) {
      const u = await uid()
      await setDoc(doc(db, 'pedidos', id, 'votos', u), { em: serverTimestamp() })
    },
    observarFila: (cb) => lista<Pedido>(query(collection(db, 'pedidos'), where('status', '==', 'aprovado'), limit(100)),
      (v) => cb(v.sort((a, b) => b.votos - a.votos || a.criadoEm - b.criadoEm))),
    observarTocadas: (cb) => lista<Pedido>(query(collection(db, 'pedidos'), where('status', '==', 'tocou'), orderBy('tocouEm', 'desc'), limit(10)), cb),
    observarMeusPedidos: (cb) => comUid((u) => lista<Pedido>(query(collection(db, 'pedidos'), where('uid', '==', u), limit(30)),
      (v) => cb(v.sort((a, b) => b.criadoEm - a.criadoEm)))),
    observarPedidosEquipe: (cb) => lista<Pedido>(query(collection(db, 'pedidos'), where('status', 'in', ['pendente', 'aprovado']), limit(300)),
      (v) => cb(v.sort((a, b) => b.criadoEm - a.criadoEm))),
    atualizarPedido: (id, patch) => updateDoc(doc(db, 'pedidos', id), { ...patch, ...(patch.status === 'tocou' ? { tocouEm: serverTimestamp() } : {}) }),

    criarRecado: (r) => criarComLimite('recados', { ...r, status: 'pendente', lidoEm: null }),
    observarMeusRecados: (cb) => comUid((u) => lista<Recado>(query(collection(db, 'recados'), where('uid', '==', u), limit(30)),
      (v) => cb(v.sort((a, b) => b.criadoEm - a.criadoEm)))),
    observarRecadosLidos: (cb) => lista<Recado>(query(collection(db, 'recados'), where('status', '==', 'lido'), orderBy('lidoEm', 'desc'), limit(20)), cb),
    observarRecadosEquipe: (cb) => lista<Recado>(query(collection(db, 'recados'), orderBy('criadoEm', 'desc'), limit(200)),
      (v) => cb(v.filter((r) => r.status !== 'recusado'))),
    atualizarRecado: (id, patch) => updateDoc(doc(db, 'recados', id), { ...patch, ...(patch.status === 'lido' ? { lidoEm: serverTimestamp() } : {}) }),

    async enviarFoto(arquivo, dados) {
      const u = await uid()
      const caminho = `fotos/${u}/${Date.now()}_${codigoAleatorio(6)}.jpg`
      const r = ref(storage, caminho)
      await uploadBytes(r, await comprimir(arquivo), { contentType: 'image/jpeg' })
      await criarComLimite('fotos', { ...dados, url: await getDownloadURL(r), caminho, status: 'pendente' }, 'ultimaFoto')
    },
    observarFotosAprovadas: (cb) => lista<Foto>(query(collection(db, 'fotos'), where('status', '==', 'aprovada'), orderBy('criadoEm', 'desc'), limit(60)), cb),
    observarFotosEquipe: (cb) => lista<Foto>(query(collection(db, 'fotos'), orderBy('criadoEm', 'desc'), limit(200)),
      (v) => cb(v.filter((f) => f.status !== 'recusada'))),
    atualizarFoto: (id, patch) => updateDoc(doc(db, 'fotos', id), patch),
    async removerFoto(foto) {
      if (foto.caminho) await deleteObject(ref(storage, foto.caminho)).catch((e) => console.warn('Arquivo já não existia', e))
      await deleteDoc(doc(db, 'fotos', foto.id))
    },

    observarSorteios(cb, rascunhos) {
      const base = collection(db, 'sorteios')
      const q = rascunhos ? query(base, limit(50)) : query(base, where('status', 'in', ['aberto', 'encerrado']), limit(50))
      return lista<Sorteio>(q, (v) => cb(v.sort((a, b) => b.criadoEm - a.criadoEm)))
    },
    async salvarSorteio(s) {
      const { id, ...resto } = s
      if (id) { await updateDoc(doc(db, 'sorteios', id), resto); return id }
      const r = doc(collection(db, 'sorteios'))
      await setDoc(r, {
        titulo: '', premio: '', descricao: '', pergunta: '', regulamento: '', status: 'rascunho',
        exigeRadio: true, exigeCatau: true, exigeCurtirComentar: true, ganhador: null, ...resto, criadoEm: serverTimestamp(),
      })
      return r.id
    },
    async participar(sid, dados) {
      const u = await uid()
      await setDoc(participacaoRef(sid, u), {
        ...dados, uid: u, sorteioId: sid, codigo: codigoAleatorio(), status: 'inscrito', premioRetirado: false,
        comentarioConfirmado: false, criadoEm: serverTimestamp(),
      })
    },
    observarMinhaParticipacao: (sid, cb) => comUid((u) => onSnapshot(participacaoRef(sid, u),
      (s) => cb(s.exists() ? ler<Participacao>(u, s.data()) : null), () => cb(null))),
    observarParticipacoes: (sid, cb) => lista<Participacao>(query(collection(db, 'sorteios', sid, 'participacoes'), limit(5000)),
      (v) => cb(v.sort((a, b) => a.criadoEm - b.criadoEm))),
    chamarCandidato: (sid) => chamar<{ sorteioId: string }, Participacao | null>('chamarCandidato')({ sorteioId: sid }),
    async definirResultado(sid, u, status) {
      const b = writeBatch(db)
      b.update(participacaoRef(sid, u), { status })
      if (status === 'ganhador') {
        const p = await getDoc(participacaoRef(sid, u))
        b.update(doc(db, 'sorteios', sid), { ganhador: { uid: u, nome: p.get('nome') ?? '', instagram: p.get('instagram') ?? '' } })
      }
      await b.commit()
    },
    marcarRetirado: (sid, u, v) => updateDoc(participacaoRef(sid, u), { premioRetirado: v }),
    async buscarPorQr(texto) {
      const q = lerQr(texto)
      if (!q) return null
      const [p, s] = await Promise.all([getDoc(participacaoRef(q.sorteioId, q.uid)), getDoc(doc(db, 'sorteios', q.sorteioId))])
      if (!p.exists() || !s.exists() || p.get('codigo') !== q.codigo) return null
      return { sorteio: ler<Sorteio>(s.id, s.data()), participacao: ler<Participacao>(p.id, p.data()) }
    },

    observarProgramacao: (cb) => lista<ItemProgramacao>(query(collection(db, 'programacao'), limit(200)),
      (v) => cb(v.sort((a, b) => (a.dia + a.hora).localeCompare(b.dia + b.hora)))),
    async salvarItemProgramacao(i) {
      const { id, ...resto } = i
      await setDoc(id ? doc(db, 'programacao', id) : doc(collection(db, 'programacao')), resto, { merge: true })
    },
    removerItemProgramacao: (id) => deleteDoc(doc(db, 'programacao', id)),
  }
}

export const backendFirebase = firebaseConfigurado ? criar() : null
