import { ordenacao } from './ordenacao'
import { hashing } from './hash'
import { arvores } from './arvores'
import { grafos } from './grafos'
import type { Params, Passo, Simulador } from './tipos'

export const simuladores: Simulador[] = [...ordenacao, ...hashing, ...arvores, ...grafos]
export const porId = Object.fromEntries(simuladores.map((s) => [s.id, s])) as Record<string, Simulador>
export const padroes = (s: Simulador): Params => Object.fromEntries(s.campos.map((c) => [c.id, c.padrao]))
/** Executa com os valores informados sobre os padrões. Campos de partida não herdam o exemplo. */
export function rodar(id: string, p: Params = {}): Passo[] { const s = porId[id]; return s.gerar({ ...padroes(s), ...p }) }
export const resultado = (id: string, p: Params = {}) => { const ps = rodar(id, p); return ps[ps.length - 1].res }
