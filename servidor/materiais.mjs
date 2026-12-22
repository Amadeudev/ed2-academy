// Índice de busca sobre as aulas da plataforma e o texto dos slides (só leitura).
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

import { criarBusca, docsAulas } from './busca.mjs'

export function indexar(arqAulas, pastaMd) {
  const docs = []
  if (existsSync(arqAulas)) docs.push(...docsAulas(JSON.parse(readFileSync(arqAulas, 'utf8')).aulas))
  if (existsSync(pastaMd)) for (const f of readdirSync(pastaMd).filter((x) => x.endsWith('.md'))) {
    const n = Number(/aula(\d+)/.exec(f)?.[1]); if (!n) continue
    const p = readFileSync(join(pastaMd, f), 'utf8').split(/<!-- Página (\d+) -->/)
    for (let i = 1; i < p.length; i += 2) { const texto = p[i + 1].replace(/<!--[\s\S]*?-->/g, '').replace(/\n{2,}/g, '\n').trim(); if (texto.length > 60) docs.push({ tipo: 'slide', aula: n, pag: Number(p[i]), pdf: f.replace(/\.md$/, '.pdf'), titulo: texto.split('\n')[0].slice(0, 80), texto }) }
  }
  return criarBusca(docs)
}
