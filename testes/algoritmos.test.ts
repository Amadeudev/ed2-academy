import test from 'node:test'
import assert from 'node:assert/strict'
import { resultado, rodar, simuladores, padroes } from '../src/algoritmos/index'

let sem = 7
const al = (n: number) => { sem = (sem * 1103515245 + 12345) % 2147483648; return Math.floor((sem / 2147483648) * n) }
const lista = (n: number, m: number) => Array.from({ length: n }, () => al(m))
const num = (a: number, b: number) => a - b

test('todo simulador roda com os valores padrão e explica cada passo', () => {
  for (const s of simuladores) { const ps = s.gerar(padroes(s)); assert.ok(ps.length > 2, s.id); ps.forEach((p) => { assert.ok(p.txt.length > 3); assert.ok(!/undefined|NaN|\[object/.test(p.txt), `${s.id}: ${p.txt}`); assert.ok(p.l === undefined || p.l < s.pseudo.length, s.id) }) }
})
test('ordenações: 300 vetores aleatórios, nas duas ordens', () => {
  for (let q = 0; q < 300; q++) {
    const v = lista(1 + al(14), 21), c = [...v].sort(num), d = [...c].reverse(), t = v.join(',')
    for (const id of ['bolha', 'selecao', 'insercao', 'shell', 'merge', 'quick']) { assert.deepEqual(resultado(id, { v: t }), c, id); assert.deepEqual(resultado(id, { v: t, ordem: 'd' }), d, id) }
    for (const pivo of ['ultimo', 'meio']) assert.deepEqual(resultado('quick', { v: t, pivo }), c)
    assert.deepEqual(resultado('shell', { v: t, h: '5,3,1' }), c)
    assert.deepEqual(resultado('heap', { v: t }), c); assert.deepEqual(resultado('heap', { v: t, tipo: 'min' }), d)
    assert.deepEqual(resultado('counting', { v: t }), c); assert.deepEqual(resultado('radix', { v: v.map((x) => x * 37).join(',') }), c.map((x) => x * 37))
    assert.deepEqual(resultado('bucket', { v: v.map((x) => x / 100).join(' ') }), c.map((x) => x / 100))
  }
})
test('exemplos dos slides', () => {
  assert.deepEqual(rodar('shell', { v: '34,8,64,51,32,21', h: '3,2,1' }).filter((p) => p.marco?.startsWith('h =')).map((p) => p.res), [[34, 8, 21, 51, 32, 64], [21, 8, 32, 51, 34, 64], [8, 21, 32, 34, 51, 64]])
  assert.deepEqual(rodar('quick', { v: '23,4,67,-8,90,54,21' }).find((p) => p.marco === 'Pivô 23')!.res, [-8, 4, 21, 23, 90, 54, 67])
  assert.deepEqual(resultado('hash', { ops: '+12 +20 +28 +36', m: '8', met: 'quadratica' }), [null, null, 36, null, 12, 20, null, 28])
  assert.deepEqual(resultado('hash', { ops: '+48 +3 +80 +31 +20', m: '7', met: 'interior', zona: '4' }), [48, null, null, 3, 80, 31, 20])
})
test('fórmulas de hash digitadas', () => { assert.equal(resultado('hash', { ops: '+20', m: '10', h1: '2k mod m' })[0], 20); assert.throws(() => resultado('hash', { ops: '+1', m: '5', h1: 'alert(1)' })) })
test('tabela hash guarda e acha todas as chaves; busca não para em removida', () => {
  for (let q = 0; q < 200; q++) { const ks = [...new Set(lista(9, 200))]
    const t = resultado('hash', { ops: ks.map((k) => '+' + k).join(' '), m: '11', met: 'linear' }); assert.deepEqual(t.filter((x: any) => x !== null).sort(num), [...ks].sort(num))
    const s = resultado('hash', { ops: ks.map((k) => '+' + k).join(' ') + ' ' + ks.map((k) => '-' + k).join(' '), m: '11', met: 'linear' }); assert.ok(s.every((x: any) => x === null))
    const d = resultado('hash', { ops: ks.map((k) => '+' + k).join(' '), m: '11', met: 'duplo', h2: '7 - (k mod 7)' }); assert.equal(d.filter((x: any) => x !== null).length, ks.length) }
})
const ops = (n: number, m: number) => { const s = new Set<number>(), r: string[] = []; for (let i = 0; i < n; i++) { const k = al(m); if (s.size && al(3) === 0) { const a = [...s][al(s.size)]; s.delete(a); r.push('-' + a) } else { s.add(k); r.push('+' + k) } } return { t: r.join(' '), s: [...s].sort(num) } }
const ord = (n: any): number[] => (n ? [...ord(n.e), n.k, ...ord(n.d)] : [])
test('AVL: 500 sequências mantêm ordem e balanceamento', () => {
  const h = (n: any): number => { if (!n) return -1; const e = h(n.e), d = h(n.d); assert.ok(Math.abs(d - e) < 2); assert.equal(n.fb, d - e); return 1 + Math.max(e, d) }
  for (let q = 0; q < 500; q++) { const o = ops(28, 60); for (const sub of ['suc', 'pred']) { const r = resultado('avl', { ops: o.t, sub }); assert.deepEqual(ord(r.raiz), o.s); assert.equal(h(r.raiz), r.h) } }
})
test('Rubro-Negra: 500 sequências mantêm as cinco propriedades', () => {
  const bh = (n: any): number => { if (!n) return 1; if (n.c === 'V') assert.ok(n.e?.c !== 'V' && n.d?.c !== 'V'); const a = bh(n.e), b = bh(n.d); assert.equal(a, b); return a + (n.c === 'P' ? 1 : 0) }
  for (let q = 0; q < 500; q++) { const o = ops(28, 60); for (const sub of ['suc', 'pred']) { const r = resultado('rn', { ops: o.t, sub }).raiz; assert.deepEqual(ord(r), o.s); if (r) assert.equal(r.c, 'P'); bh(r) } }
})
test('Árvore B: 400 sequências, por ordem e por grau mínimo', () => {
  for (let q = 0; q < 400; q++) { const o = ops(38, 90); for (const [modo, g] of [['m', 3], ['m', 4], ['m', 5], ['m', 6], ['t', 2], ['t', 3]] as const) for (const sub of ['suc', 'pred']) {
    const r = resultado('b', { ops: o.t, modo, g: String(g), sub }); const pr = new Set<number>()
    const an = (n: any, d: number): number[] => { assert.ok(n.ks.length <= r.max); if (d) assert.ok(n.ks.length >= r.min, `${modo}${g} ${o.t}`); if (!n.f.length) { pr.add(d); return n.ks } assert.equal(n.f.length, n.ks.length + 1); return n.f.flatMap((x: any, i: number) => [...an(x, d + 1), ...(i < n.ks.length ? [n.ks[i]] : [])]) }
    assert.deepEqual(r.raiz ? an(r.raiz, 0) : [], o.s); assert.ok(pr.size < 2) } }
})
const grafo = (n: number, e: number, neg = false) => { const V = 'ABCDEFGH'.slice(0, n).split(''), L: string[] = [], u = new Set<string>(); for (let i = 1; i < n; i++) { const a = al(i); u.add(`${a}-${i}`); L.push(`${V[a]} ${V[i]} ${1 + al(12)}`) } for (let q = 0; q < e; q++) { const a = al(n), b = al(n); const k = a < b ? `${a}-${b}` : `${b}-${a}`; if (a === b || u.has(k)) continue; u.add(k); L.push(`${V[a]} ${V[b]} ${neg && a < b ? al(12) - 3 : 1 + al(12)}`) } return L.join('\n') }
test('grafos: Dijkstra = Bellman-Ford = Floyd; Prim = Kruskal; fluxo = corte; BFS mínima', () => {
  for (let q = 0; q < 300; q++) {
    const g = grafo(4 + al(4), 7), f = resultado('floyd', { g }), d = resultado('dijkstra', { g, s: 'A' }).d, b = resultado('bellman', { g, s: 'A' }).d
    f.vs.forEach((v: string, j: number) => { assert.equal(d[v], f.D[0][j]); assert.equal(b[v], f.D[0][j]) })
    assert.equal(resultado('prim', { g, s: 'A' }).tot, resultado('kruskal', { g }).tot)
    const x = resultado('fluxo', { g, s: 'A', t: f.vs.at(-1) }), y = resultado('fluxo', { g, s: 'A', t: f.vs.at(-1), met: 'dfs' }); assert.equal(x.tot, x.corte); assert.equal(x.tot, y.tot)
    const u = g.replace(/ \d+(?=\n|$)/g, ' 1'), w = resultado('floyd', { g: u, dir: 'n' }), z = resultado('bfs', { g, s: 'A' }).d; w.vs.forEach((v: string, j: number) => assert.equal(z[v], w.D[0][j]))
    const n = grafo(6, 6, true), fn = resultado('floyd', { g: n }), bn = resultado('bellman', { g: n, s: 'A' }); if (fn && bn) fn.vs.forEach((v: string, j: number) => assert.equal(bn.d[v], fn.D[0][j]))
    const t = resultado('topo', { g }); if (t) g.split('\n').forEach((l) => { const [a, c] = l.split(' '); assert.ok(t.indexOf(a) < t.indexOf(c)) }); else assert.equal(resultado('dfs', { g, s: 'A' }).ciclo, true)
    const cc = resultado('scc', { g, s: 'A' }), al1 = (a: string, c: string) => f.D[f.vs.indexOf(a)][f.vs.indexOf(c)] < Infinity
    f.vs.forEach((a: string) => f.vs.forEach((c: string) => assert.equal(cc.find((k: string[]) => k.includes(a)).includes(c), al1(a, c) && al1(c, a))))
  }
})
test('exemplos clássicos do Cormen usados nos slides', () => {
  assert.equal(resultado('prim').tot, 37); assert.equal(resultado('fluxo').tot, 23); assert.equal(resultado('scc').length, 4)
  assert.deepEqual(resultado('bellman').d, { s: 0, t: 2, x: 4, y: 7, z: -2 }); assert.equal(resultado('bellman', { g: 'a b 1\nb c -3\nc b 1', s: 'a' }), null)
})
