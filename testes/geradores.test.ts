import test from 'node:test'
import assert from 'node:assert/strict'
import { geradores, Sorte } from '../src/nucleo/geradores'
import { corrige, respostaCerta } from '../src/nucleo/exercicio'
test('cada gerador produz 120 exercícios coerentes e a resposta certa é aceita', () => {
  for (const [t, gs] of Object.entries(geradores)) gs.forEach((g, i) => { for (let s = 1; s <= 120; s++) {
    const e = g(new Sorte(s * 7919 + i)); assert.equal(e.topico, t); assert.ok(!/undefined|NaN|Infinity|null/.test(e.enun + e.exp + JSON.stringify(e.aceitas ?? e.ops)), `${t}${i}: ${e.enun} ${e.exp}`)
    if (e.tipo === 'op') { assert.ok(e.ops!.length >= 3, `${t}${i} ${e.ops}`); assert.equal(new Set(e.ops).size, e.ops!.length); assert.ok(corrige(e, e.certa!)); assert.ok(!corrige(e, (e.certa! + 1) % e.ops!.length)) }
    else { assert.ok(corrige(e, respostaCerta(e))); assert.ok(corrige(e, `[ ${respostaCerta(e)} ]`)); assert.ok(!corrige(e, '')); assert.ok(!corrige(e, respostaCerta(e) + ' 999')) }
  } })
})
