import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { porId, rodar } from '../src/algoritmos/index'
import { geradores } from '../src/nucleo/geradores'
import { corrige, respostaCerta } from '../src/nucleo/exercicio'
const T = JSON.parse(readFileSync('public/dados/aulas.json', 'utf8'))
test('pré-requisitos formam um grafo sem ciclos, e a ordem da trilha os respeita', () => {
  const visto = new Set<string>(); for (const m of T.modulos) { m.pre.forEach((p: string) => assert.ok(visto.has(p), `${m.id} antes de ${p}`)); visto.add(m.id) }
})
test('toda aula tem as nove seções, simulação que roda e exercícios corretos', () => {
  for (const a of Object.values<any>(T.aulas)) {
    assert.equal(a.secoes.length, 9)
    for (const s of a.secoes) for (const b of s.blocos) {
      if (b.b === 'sim') { assert.ok(porId[b.alg], a.id); assert.ok(rodar(b.alg, b.p).length > 2) }
      if (b.b === 'gen') assert.ok(geradores[b.t], `${a.id} ${b.t}`)
      if (b.b === 'q') assert.ok(corrige(b.q, b.q.tipo === 'op' ? b.q.certa : respostaCerta(b.q)), `${a.id} ${b.q.enun}`)
    }
    assert.ok(a.secoes.at(-1).blocos.length >= 3)
  }
})
