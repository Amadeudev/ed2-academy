import type { Params } from '../algoritmos/tipos'
export const MATRICULA_EXEMPLO = '2020014589'
/** Troca XX, YY e D1..D4 pelos dígitos da matrícula, como as provas pedem. */
export function comMatricula(p: Params, matricula = MATRICULA_EXEMPLO): Params {
  const m = matricula.replace(/\D/g, '').padStart(4, '0'), d = m.slice(-4)
  const t = (s: string) => s.replace(/\bXX\b/g, String(Number(d.slice(0, 2)))).replace(/\bYY\b/g, String(Number(d.slice(2)))).replace(/\bD([1-4])\b/g, (_, i) => d[Number(i) - 1])
  return Object.fromEntries(Object.entries(p).map(([k, v]) => [k, k === 'dir' || k === 's' || k === 't' ? v : t(v)]))
}
export const usaMatricula = (p: Params) => Object.values(p).some((v) => /\b(XX|YY|D[1-4])\b/.test(v))
