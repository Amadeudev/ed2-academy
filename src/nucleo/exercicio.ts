import type { Params } from '../algoritmos/tipos'
export interface Exercicio {
  topico: string
  enun: string
  /** op: escolher uma opção; txt: digitar a resposta. */
  tipo: 'op' | 'txt'
  ops?: string[]
  /** op: índice da correta. txt: respostas aceitas. */
  certa?: number
  aceitas?: string[]
  exp: string
  dica?: string
  codigo?: string
  sim?: { alg: string; p: Params }
  grafo?: { g: string; dir: boolean; pesos: boolean }
}
export const normaliza = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/−/g, '-').replace(/[[\](){}]/g, ' ').replace(/→|->|–|—|;|,/g, ' ').replace(/(\d)\s+e\s+(?=-?\d)/g, '$1 ').replace(/\s+/g, ' ').trim()
/** Letras podem vir coladas ("ABC"); números não, porque 12 é diferente de 1, 2. */
const cola = (s: string) => (/\d/.test(s) ? s : s.replace(/ /g, ''))
export function corrige(e: Exercicio, r: string | number): boolean {
  if (e.tipo === 'op') return Number(r) === e.certa
  const x = normaliza(String(r)); return !!x && e.aceitas!.some((a) => cola(normaliza(a)) === cola(x))
}
export const respostaCerta = (e: Exercicio) => (e.tipo === 'op' ? e.ops![e.certa!] : e.aceitas![0])
