// Servidor local da ED2 Academy. Só usa módulos do próprio Node: não precisa de npm install.
import { createServer } from 'node:http'
import { copyFileSync, createReadStream, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, statSync, writeFileSync } from 'node:fs'
import { dirname, extname, join, normalize, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'
import { indexar } from './materiais.mjs'
import { criarProfessor } from './professor.mjs'

const APP = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const env = { ...process.env }
if (existsSync(join(APP, '.env'))) for (const l of readFileSync(join(APP, '.env'), 'utf8').split(/\r?\n/)) { const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(l); if (m && !env[m[1]]) env[m[1]] = m[2].replace(/^(["'])(.*)\1$/, '$2') }

const SITE = join(APP, 'dist'), DADOS = resolve(env.ED2_DADOS || join(APP, 'dados')), PASTA = resolve(env.ED2_PASTA || join(APP, '..'))
const ESTADO = join(DADOS, 'progresso.json'), COPIAS = join(DADOS, 'copias')
let porta = Number(env.PORT) || 4870
mkdirSync(COPIAS, { recursive: true })
if (!existsSync(join(SITE, 'index.html'))) { console.error('A pasta dist não foi encontrada. Rode "npm install" e "npm run build".'); process.exit(1) }

/* PDFs originais: apenas leitura, e só os que existem na pasta da disciplina. */
const pdfs = new Map()
const varrer = (d, nivel = 0) => { for (const e of readdirSync(d, { withFileTypes: true })) { if (e.name.startsWith('.') || e.name === 'node_modules' || resolve(d, e.name) === APP) continue; const p = join(d, e.name); if (e.isDirectory() && nivel < 3) varrer(p, nivel + 1); else if (e.isFile() && e.name.toLowerCase().endsWith('.pdf')) pdfs.set(relative(PASTA, p).split(sep).join('/').normalize('NFC'), p) } }
try { varrer(PASTA) } catch (e) { console.warn('Não consegui ler a pasta de PDFs:', e.message) }

const buscar = indexar(join(SITE, 'dados', 'aulas.json'), join(PASTA, 'ED2_MARKDOWN', 'aulas'))
const professor = criarProfessor(env, buscar)

/* Progresso: um arquivo JSON gravado de forma atômica, com cópia diária. */
function lerEstado() {
  for (const f of [ESTADO, ...(existsSync(COPIAS) ? readdirSync(COPIAS).sort().reverse().map((x) => join(COPIAS, x)) : [])]) {
    if (!existsSync(f)) continue
    try { const j = JSON.parse(readFileSync(f, 'utf8')); if (j && typeof j.rev === 'number') { if (f !== ESTADO) console.warn('Progresso recuperado da cópia', f); return j } } catch { console.warn('Arquivo de progresso ilegível, tentando a cópia anterior:', f) }
  }
  return { rev: 0, estado: null }
}
let guardado = lerEstado()
function gravar(estado) {
  if (existsSync(ESTADO)) { const c = join(COPIAS, `progresso-${new Date().toISOString().slice(0, 10)}.json`); if (!existsSync(c)) { copyFileSync(ESTADO, c) } }
  guardado = { rev: guardado.rev + 1, salvoEm: new Date().toISOString(), estado }
  const tmp = `${ESTADO}.tmp`; writeFileSync(tmp, JSON.stringify(guardado))
  try { renameSync(tmp, ESTADO) } catch { writeFileSync(ESTADO, JSON.stringify(guardado)) } // no Windows, um antivírus pode segurar o arquivo
  return guardado.rev
}

const TIPO = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.pdf': 'application/pdf' }
const json = (res, c, o) => { res.writeHead(c, { 'content-type': TIPO['.json'], 'cache-control': 'no-store' }); res.end(JSON.stringify(o)) }
const corpo = (req, max = 12e6) => new Promise((ok, no) => { let n = 0; const p = []; req.on('data', (d) => { n += d.length; if (n > max) { no(Object.assign(new Error('Dados grandes demais.'), { http: 413 })); req.destroy() } else p.push(d) }); req.on('end', () => { try { ok(JSON.parse(Buffer.concat(p).toString('utf8') || '{}')) } catch { no(Object.assign(new Error('JSON inválido.'), { http: 400 })) } }); req.on('error', no) })

const srv = createServer(async (req, res) => {
  try {
    const host = (req.headers.host ?? '').replace(/:\d+$/, '')
    if (!['localhost', '127.0.0.1', '[::1]'].includes(host) && env.ED2_PUBLICO !== '1') return json(res, 403, { erro: 'Acesso permitido apenas neste computador.' })
    const u = new URL(req.url, 'http://x'), cam = decodeURIComponent(u.pathname)
    if (cam.startsWith('/api/')) {
      if (req.method !== 'GET' && req.headers['x-ed2'] !== '1') return json(res, 403, { erro: 'Origem não reconhecida.' })
      if (cam === '/api/saude') return json(res, 200, { app: 'ed2-academy', ia: professor.ativo, modelo: professor.ativo ? professor.modelo : null, pdfs: pdfs.size })
      if (cam === '/api/estado' && req.method === 'GET') return json(res, 200, guardado)
      if (cam === '/api/estado' && req.method === 'PUT') {
        const b = await corpo(req); if (!b.estado || typeof b.estado !== 'object') return json(res, 400, { erro: 'Estado ausente.' })
        if (b.rev !== guardado.rev) return json(res, 409, guardado)
        return json(res, 200, { rev: gravar(b.estado) })
      }
      if (cam === '/api/materiais') { const q = String(u.searchParams.get('q') ?? '').slice(0, 300); return json(res, 200, { aulas: buscar(q, 14, 'aula'), slides: buscar(q, 3, 'slide') }) }
      if (cam === '/api/professor' && req.method === 'POST') {
        if (!professor.ativo) return json(res, 503, { erro: 'O Professor IA não está configurado.' })
        const b = await corpo(req, 4e5), ab = new AbortController(); res.on('close', () => ab.abort())
        return await professor.responder({ mensagens: Array.isArray(b.mensagens) ? b.mensagens : [], perfil: b.perfil }, res, ab.signal)
      }
      return json(res, 404, { erro: 'Rota não encontrada.' })
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') return json(res, 405, { erro: 'Método não permitido.' })
    if (cam.startsWith('/pdf/')) {
      const r = cam.slice(5).normalize('NFC'); if (!pdfs.has(r)) return json(res, 404, { erro: 'PDF não encontrado na pasta da disciplina.' })
      const f = pdfs.get(r); res.writeHead(200, { 'content-type': TIPO['.pdf'], 'content-length': statSync(f).size, 'content-disposition': 'inline' }); return createReadStream(f).pipe(res)
    }
    let f = normalize(join(SITE, cam)); if (!f.startsWith(SITE)) return json(res, 403, { erro: 'Caminho inválido.' })
    if (!existsSync(f) || statSync(f).isDirectory()) { if (extname(cam)) return json(res, 404, { erro: 'Arquivo não encontrado.' }); f = join(SITE, 'index.html') }
    res.writeHead(200, { 'content-type': TIPO[extname(f)] ?? 'application/octet-stream', 'cache-control': cam.startsWith('/assets/') ? 'max-age=31536000, immutable' : 'no-cache' }); createReadStream(f).pipe(res)
  } catch (e) {
    if (e.name === 'AbortError') return
    if (!e.http) console.error(e)
    if (!res.headersSent) json(res, e.http ?? 500, { erro: e.http ? e.message : e.cause?.code ? 'Sem conexão com a API. Confira a internet.' : 'Erro interno do servidor.' }); else res.end()
  }
})

const abrir = (url) => { if (!process.argv.includes('--abrir')) return; const [c, a] = process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]] : process.platform === 'darwin' ? ['open', [url]] : ['xdg-open', [url]]; spawn(c, a, { stdio: 'ignore', detached: true }).on('error', () => {}).unref() }
let tentativas = 0
srv.on('error', async (e) => {
  if (e.code !== 'EADDRINUSE' || tentativas++ > 9) { console.error('Não consegui iniciar:', e.message); process.exit(1) }
  try { const r = await (await fetch(`http://127.0.0.1:${porta}/api/saude`, { signal: AbortSignal.timeout(1500) })).json(); if (r.app === 'ed2-academy') { console.log(`A ED2 Academy já está aberta em http://localhost:${porta}`); abrir(`http://localhost:${porta}`); return setTimeout(() => process.exit(0), 800) } } catch { /* outra aplicação usa a porta */ }
  porta++; srv.listen(porta, env.ED2_PUBLICO === '1' ? '0.0.0.0' : '127.0.0.1')
})
srv.on('listening', () => {
  const url = `http://localhost:${porta}`
  console.log(`\n  ED2 Academy no ar: ${url}\n\n  PDFs encontrados: ${pdfs.size}\n  Progresso salvo em: ${ESTADO}\n  Professor IA: ${professor.ativo ? `ligado (${professor.modelo})` : 'modo local, sem chave de API'}\n\n  Deixe esta janela aberta enquanto estuda. Para encerrar, feche a janela ou aperte Ctrl+C.\n`); abrir(url)
})
srv.listen(porta, env.ED2_PUBLICO === '1' ? '0.0.0.0' : '127.0.0.1')
