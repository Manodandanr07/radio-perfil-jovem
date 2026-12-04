import { backendDemo } from './demo'
import { backendFirebase } from './firebase'
import type { Backend } from './contrato'

/** O app usa o Firebase quando o .env está preenchido; senão, roda em modo demonstração. */
export const api: Backend = backendFirebase ?? backendDemo
export * from './contrato'
