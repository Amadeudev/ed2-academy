import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { rodar, resultado, porId } from '../src/algoritmos/index'
import { comMatricula } from '../src/nucleo/matricula'

const { questoes } = JSON.parse(readFileSync('public/dados/questoes.json', 'utf8'))
test('são 394 questões com ID único, e todas têm fonte e confiabilidade', () => {
  assert.equal(questoes.length, 394); assert.equal(new Set(questoes.map((q: any) => q.id)).size, 394)
  questoes.forEach((q: any) => { assert.ok(q.pdf.endsWith('.pdf')); assert.ok(q.pg.length); assert.ok(['ALTA', 'MÉDIA', 'INCOMPLETA'].includes(q.rel)); assert.ok(q.t.length) })
})
test('toda questão ligada ao laboratório roda com os dados da prova', () => {
  let n = 0
  for (const q of questoes) for (const s of q.sim ?? []) { assert.ok(porId[s.alg], q.id); try { rodar(s.alg, comMatricula(s.p, '2020014589')); n++ } catch (e: any) { assert.fail(`${q.id} ${s.alg}: ${e.message}`) } }
  console.log('simulações de prova:', n)
})
test('respostas objetivas conferidas com os simuladores', () => {
  const sim = (id: string, a: string) => { const s = questoes.find((q: any) => q.id === id).sim.find((x: any) => x.alg === a); return { ps: rodar(a, s.p), r: resultado(a, s.p) } }
  assert.deepEqual(sim('P2-2015.1-II', 'hash').r, [43, null, 35, 3, 14, null, 92, null, null, null, 65])
  const d = sim('P3-2017.2-1', 'dijkstra').ps, b = d.findIndex((p) => p.marco === 'Fecha B'); const fim = d.slice(b).findIndex((p, i) => i > 0 && p.marco?.startsWith('Fecha'))
  assert.deepEqual((d[b + fim - 1].viz as any).sub, { A: '12', B: '10', C: '5', D: '2', E: '12', F: '21', G: '12', H: '0' })
  assert.deepEqual(sim('P3-2017.2-2', 'prim').ps.filter((p) => p.marco?.startsWith('Entra')).map((p) => p.marco!.slice(6)).slice(0, 6), ['E', 'B', 'A', 'C', 'D', 'H'])
  const f = sim('P3-2017.2-3', 'bfs').ps.map((p) => (p.viz as any).filas[0].itens as string[]); assert.equal(Math.max(...f.map((x) => x.length)), 4); assert.deepEqual(f.find((x) => x.length === 4), ['E', 'J', 'G', 'I'])
  assert.deepEqual(sim('P3-2016.1-I', 'prim').r.tot, 1 + 2 + 3 + 5 + 7 + 8 + 7 + 3)
})
