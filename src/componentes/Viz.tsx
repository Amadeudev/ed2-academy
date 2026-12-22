import { useEffect, useMemo, useRef, useState } from 'react'
import type { Aresta, Chave, Cor, NoB, NoViz, Tabela, Viz, VizGrafo, VizHash, VizMatriz, VizVetor } from '../algoritmos/tipos'

const cl = (c?: Cor) => `c-${c ?? 'base'}`

function Vetor({ v }: { v: VizVetor }) {
  const nums = v.v.every((x) => x === null || typeof x === 'number'), mx = Math.max(1, ...v.v.map((x) => Math.abs(Number(x) || 0))), barras = nums && v.heap === undefined && v.v.every((x) => Number(x ?? 0) >= 0)
  const pont = Object.entries(v.pont ?? {})
  return (
    <div className="v-vetor">
      {v.heap !== undefined && v.heap > 0 && <Arvore raiz={deVetor(v)} />}
      <Celulas itens={v.v} cor={v.cor} barras={barras ? mx : 0} pont={pont} />
      {v.aux?.map((a) => <div key={a.nome} className="v-aux"><span>{a.nome}</span><Celulas itens={a.v} cor={a.cor ?? {}} inicio={a.inicio} vazio={!a.v.length} /></div>)}
      {v.baldes && <div className="v-baldes">{v.baldes.map((b) => <div key={b.nome}><b>{b.nome}</b>{b.itens.map((x, i) => <span key={i}>{x}</span>)}</div>)}</div>}
    </div>
  )
}
function Celulas({ itens, cor, barras = 0, pont = [], inicio = 0, vazio }: { itens: (Chave | null)[]; cor: Record<string, Cor>; barras?: number; pont?: [string, number][]; inicio?: number; vazio?: boolean }) {
  if (vazio) return <div className="v-cels"><div className="v-col"><div className="v-cel c-fraco">&nbsp;</div></div></div>
  return (
    <div className="v-cels">
      {itens.map((x, i) => (
        <div className="v-col" key={i}>
          {barras > 0 && <div className="v-trilho"><div className={`v-barra ${cl(cor[i])}`} style={{ height: `${x === null ? 0 : 6 + (Math.abs(Number(x)) / barras) * 94}%` }} /></div>}
          <div className={`v-cel ${cl(cor[i])}`}>{x ?? ''}</div>
          <div className="v-idx">{i + inicio}</div>
          <div className="v-pont">{pont.filter(([, p]) => p === i).map(([n]) => n).join(', ')}</div>
        </div>
      ))}
    </div>
  )
}
const deVetor = (v: VizVetor): NoViz | null => { const f = (i: number): NoViz | null => (i < v.heap! && v.v[i] !== null ? { k: v.v[i]!, m: v.cor[i], e: f(2 * i + 1), d: f(2 * i + 2) } : null); return f(0) }

function Arvore({ raiz, rn, fb }: { raiz: NoViz | null; rn?: boolean; fb?: boolean }) {
  const { nos, ars, w, h } = useMemo(() => {
    const nos: { n: NoViz; x: number; y: number; id: string }[] = [], ars: { x1: number; y1: number; x2: number; y2: number; id: string }[] = []; let c = 0
    const larg = Math.max(46, ...lista(raiz).map((n) => String(n.k).length * 10 + 26))
    const go = (n: NoViz | null | undefined, d: number): { x: number; y: number } | null => {
      if (!n) return null
      const e = go(n.e, d + 1), x = c++ * larg + larg / 2, y = d * 62 + 30, r = go(n.d, d + 1); nos.push({ n, x, y, id: String(n.k) })
      ;[[e, n.e], [r, n.d]].forEach(([p, f]: any) => p && ars.push({ x1: x, y1: y, x2: p.x, y2: p.y, id: `${n.k}-${f.k}` })); return { x, y }
    }
    go(raiz, 0); return { nos, ars, w: Math.max(c * larg, 120), h: Math.max(...nos.map((n) => n.y), 0) + 34 }
  }, [raiz])
  if (!raiz) return <p className="v-vazia">Árvore vazia</p>
  const rep = new Set<string>()
  return (
    <div className="v-rola"><svg viewBox={`0 0 ${w} ${h}`} style={{ width: w, maxWidth: w > 760 ? undefined : '100%' }} role="img" aria-label="Desenho da árvore">
      {ars.map((a, i) => <line key={i} {...{ x1: a.x1, y1: a.y1, x2: a.x2, y2: a.y2 }} className="g-ar" />)}
      {nos.map(({ n, x, y, id }) => { const k = rep.has(id) ? `${id}#${x}` : id; rep.add(id); return (
        <g key={k} className={`g-no ${rn ? (n.c === 'V' ? 'n-v' : 'n-p') : cl(n.m)} ${rn && n.m ? `r-${n.m}` : ''}`} style={{ transform: `translate(${x}px,${y}px)` }}>
          <circle r={18} /><text dy=".35em">{String(n.k)}</text>{fb && n.fb !== undefined && <text className="g-sub" x={23} y={-12}>{n.fb > 0 ? `+${n.fb}` : String(n.fb).replace('-', '−')}</text>}
        </g>) })}
    </svg></div>
  )
}
const lista = (n?: NoViz | null): NoViz[] => (n ? [n, ...lista(n.e), ...lista(n.d)] : [])

function ArvoreB({ raiz }: { raiz: NoB | null }) {
  if (!raiz) return <p className="v-vazia">Árvore vazia</p>
  const CW = 34, H = 32, nos: { n: NoB; x: number; y: number; w: number }[] = [], ars: number[][] = []
  const lar = (n: NoB) => n.ks.reduce<number>((s, k) => s + Math.max(CW, String(k).length * 10 + 14), 0) || CW
  const med = (n: NoB): number => Math.max(lar(n) + 18, n.f.reduce<number>((s, f) => s + med(f), 0))
  const go = (n: NoB, x0: number, d: number) => {
    const t = med(n), w = lar(n), x = x0 + (t - w) / 2, y = 10 + d * 78; nos.push({ n, x, y, w }); let p = x0 + (t - n.f.reduce<number>((s, f) => s + med(f), 0)) / 2
    let cx = x; n.f.forEach((f, i) => { const m = med(f); ars.push([cx, y + H, p + m / 2, y + 78]); go(f, p, d + 1); p += m; if (i < n.ks.length) cx += Math.max(CW, String(n.ks[i]).length * 10 + 14) })
  }
  go(raiz, 0, 0); const w = Math.max(med(raiz), 120), h = Math.max(...nos.map((n) => n.y)) + H + 12
  return (
    <div className="v-rola"><svg viewBox={`0 0 ${w} ${h}`} style={{ width: w, maxWidth: w > 760 ? undefined : '100%' }} role="img" aria-label="Desenho da árvore B">
      {ars.map((a, i) => <line key={i} x1={a[0]} y1={a[1]} x2={a[2]} y2={a[3]} className="g-ar" />)}
      {nos.map(({ n, x, y, w: l }, i) => { let c = x; return <g key={i} className={`g-b ${cl(n.m)}`}><rect x={x} y={y} width={l} height={H} rx={5} />{n.ks.map((k, j) => { const q = Math.max(CW, String(k).length * 10 + 14), m = c + q / 2; c += q; return <g key={j}><text x={m} y={y + H / 2} dy=".35em">{String(k)}</text>{j < n.ks.length - 1 && <line x1={c} x2={c} y1={y} y2={y + H} />}</g> })}</g> })}
    </svg></div>
  )
}

function Hash({ v }: { v: VizHash }) {
  return (
    <div className="v-hash">
      <div className="v-conta" aria-live="off">{v.conta || ' '}</div>
      <div className={v.listas ? 'v-listas' : 'v-tab'}>
        {v.tab.map((x, i) => (
          <div key={i} className="v-linha">
            <span className="v-idx">{i}</span>
            {v.listas ? <span className="v-cadeia"><span className={`v-slot ${cl(v.cor[i])}`} />{v.listas[i].map((k) => <span key={k} className="v-item">{k}</span>)}</span>
              : <span className={`v-slot ${cl(v.cor[i])} ${v.rem.includes(i) ? 'v-rem' : ''} ${v.base !== undefined && i >= v.base ? 'v-sin' : ''}`}>{x ?? (v.rem.includes(i) ? 'removida' : '')}</span>}
            {v.prox && v.prox[i] !== null && <span className="v-prox">liga a {v.prox[i]}</span>}
          </div>
        ))}
      </div>
    </div>
  )
}

/* ---------- grafos ---------- */
type P = { x: number; y: number }
export function posicoes(vs: string[], as: Aresta[], camadas?: boolean, W = 560, H = 330): Record<string, P> {
  const n = vs.length, ix = Object.fromEntries(vs.map((v, i) => [v, i])), o: Record<string, P> = {}, mg = 34
  if (camadas) {
    const ent = vs.map((v) => as.filter((a) => a.v === v && a.u !== v).length), nv: Record<string, number> = {}; const ini = vs.filter((v, i) => /^s$/i.test(v) || (ent[i] === 0 && !vs.some((x) => /^s$/i.test(x)))); const q = ini.length ? ini : [vs[0]]
    q.forEach((v) => (nv[v] = 0)); const f = [...q]; while (f.length) { const u = f.shift()!; as.filter((a) => a.u === u).forEach((a) => { if (nv[a.v] === undefined) { nv[a.v] = nv[u] + 1; f.push(a.v) } }) }
    const mx0 = Math.max(0, ...Object.values(nv)); vs.forEach((v) => { if (nv[v] === undefined) nv[v] = 0 }); const t = vs.find((v) => /^t$/i.test(v)); if (t) nv[t] = Math.max(mx0, ...vs.filter((v) => v !== t).map((v) => nv[v] + 1))
    const cam: string[][] = []; vs.forEach((v) => (cam[nv[v]] ??= []).push(v)); const cs = cam.filter(Boolean)
    for (let r = 0; r < 4; r++) cs.forEach((c, i) => { if (!i) return; const b = (v: string) => { const z = as.filter((a) => a.v === v || a.u === v).map((a) => cs[i - 1].indexOf(a.v === v ? a.u : a.v)).filter((x) => x >= 0); return z.length ? z.reduce((s, x) => s + x, 0) / z.length : 99 }; c.sort((a, d) => b(a) - b(d)) })
    cs.forEach((c, i) => c.forEach((v, j) => (o[v] = { x: mg + (cs.length === 1 ? 0.5 : i / (cs.length - 1)) * (W - 2 * mg), y: H / 2 + (j - (c.length - 1) / 2) * Math.min(190, (H - 90) / Math.max(1, c.length - 1 || 1)) + (c.length === 1 && i % 2 ? 12 : 0) })))
    return o
  }
  const p = vs.map((_, i) => ({ x: Math.cos((2 * Math.PI * i) / n - Math.PI / 2), y: Math.sin((2 * Math.PI * i) / n - Math.PI / 2) })), viz = as.filter((a) => a.u !== a.v).map((a) => [ix[a.u], ix[a.v]]), k = Math.sqrt(4 / n)
  for (let t = 0; t < 320; t++) {
    const d = p.map(() => ({ x: 0, y: 0 })), T = 0.14 * (1 - t / 320)
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const dx = p[i].x - p[j].x, dy = p[i].y - p[j].y, q = Math.hypot(dx, dy) || 0.01, f = (k * k) / q; d[i].x += (dx / q) * f; d[i].y += (dy / q) * f; d[j].x -= (dx / q) * f; d[j].y -= (dy / q) * f }
    for (const [i, j] of viz) { const dx = p[i].x - p[j].x, dy = p[i].y - p[j].y, q = Math.hypot(dx, dy) || 0.01, f = (q * q) / k; d[i].x -= (dx / q) * f; d[i].y -= (dy / q) * f; d[j].x += (dx / q) * f; d[j].y += (dy / q) * f }
    p.forEach((a, i) => { const q = Math.hypot(d[i].x, d[i].y) || 0.01; a.x += (d[i].x / q) * Math.min(q, T) - a.x * 0.002; a.y += (d[i].y / q) * Math.min(q, T) - a.y * 0.002 })
  }
  const x0 = Math.min(...p.map((a) => a.x)), x1 = Math.max(...p.map((a) => a.x)), y0 = Math.min(...p.map((a) => a.y)), y1 = Math.max(...p.map((a) => a.y))
  vs.forEach((v, i) => (o[v] = { x: x1 - x0 < 1e-3 ? W / 2 : mg + ((p[i].x - x0) / (x1 - x0)) * (W - 2 * mg), y: y1 - y0 < 1e-3 ? H / 2 : mg + ((p[i].y - y0) / (y1 - y0)) * (H - 2 * mg) })); return o
}
let seq = 0
export function Desenho({ vs, as, dir, corV = {}, corA = {}, sub, rot, pos, setPos, aoClicar, W = 560, H = 330 }: { vs: string[]; as: Aresta[]; dir: boolean; corV?: Record<string, Cor>; corA?: Record<string, Cor>; sub?: Record<string, string>; rot: (i: number) => string; pos: Record<string, P>; setPos?: (v: string, p: P) => void; aoClicar?: (v: string) => void; W?: number; H?: number }) {
  const svg = useRef<SVGSVGElement>(null), arr = useRef<{ v: string; mov: boolean } | null>(null), [id] = useState(() => `m${++seq}`)
  const pt = (e: React.PointerEvent) => { const s = svg.current!, m = s.getScreenCTM()!.inverse(), q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return { x: Math.min(W - 20, Math.max(20, q.x)), y: Math.min(H - 20, Math.max(20, q.y)) } }
  const cores: Cor[] = ['base', 'comp', 'troca', 'ok', 'foco', 'fraco'], raio = Math.max(17, ...vs.map((v) => Math.min(30, v.length * 4.6 + 6)))
  return (
    <svg ref={svg} className="g-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Grafo com vértices ${vs.join(', ')}`} onPointerMove={(e) => { if (arr.current && setPos) { arr.current.mov = true; setPos(arr.current.v, pt(e)) } }} onPointerUp={() => (arr.current = null)} onPointerLeave={() => (arr.current = null)}>
      <defs>{cores.map((c) => <marker key={c} id={`${id}${c}`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 8 4 0 8z" className={`g-ponta ${cl(c)}`} /></marker>)}</defs>
      {as.map((a, i) => {
        const p = pos[a.u], q = pos[a.v]; if (!p || !q) return null; const c = corA[i] ?? 'base', mk = dir ? `url(#${id}${c})` : undefined, r = rot(i)
        if (a.u === a.v) return <g key={i} className={`g-lig ${cl(c)}`}><path d={`M${p.x - 9} ${p.y - raio + 2}c-16 -30 34 -30 18 0`} markerEnd={mk} />{r && <Rot x={p.x} y={p.y - raio - 25} t={r} />}</g>
        const dx = q.x - p.x, dy = q.y - p.y, L = Math.hypot(dx, dy) || 1, inv = dir && as.some((b) => b.u === a.v && b.v === a.u), nx = -dy / L, ny = dx / L, k = inv ? Math.min(26, L * 0.16) : 0, mx = (p.x + q.x) / 2 + nx * k * 2, my = (p.y + q.y) / 2 + ny * k * 2
        const s = (z: P, ax: number, ay: number, ex: number) => { const l = Math.hypot(ax - z.x, ay - z.y) || 1; return { x: z.x + ((ax - z.x) / l) * (raio + ex), y: z.y + ((ay - z.y) / l) * (raio + ex) } }, A = s(p, mx, my, 0), B = s(q, mx, my, dir ? 3 : 0)
        const tx = (A.x + B.x) / 4 + mx / 2, ty = (A.y + B.y) / 4 + my / 2, t = inv || !dir ? 0 : 0
        return <g key={i} className={`g-lig ${cl(c)}`}><path d={`M${A.x} ${A.y}Q${mx} ${my} ${B.x} ${B.y}`} markerEnd={mk} />{r && <Rot x={tx + t} y={ty} t={r} />}</g>
      })}
      {vs.map((v) => pos[v] && (
        <g key={v} className={`g-no ${cl(corV[v])} ${setPos ? 'g-mov' : ''}`} style={{ transform: `translate(${pos[v].x}px,${pos[v].y}px)`, transition: arr.current ? 'none' : undefined }}
          onPointerDown={(e) => { if (!setPos) return; e.preventDefault(); arr.current = { v, mov: false } }} onClick={() => aoClicar?.(v)}>
          <circle r={raio} /><text dy=".35em" style={{ fontSize: v.length > 5 ? 10 : v.length > 3 ? 12 : undefined }}>{v}</text>{sub?.[v] && <text className="g-sub" y={raio + 14}>{sub[v]}</text>}
        </g>))}
    </svg>
  )
}
const Rot = ({ x, y, t }: { x: number; y: number; t: string }) => <g className="g-rot"><rect x={x - t.length * 4 - 4} y={y - 9} width={t.length * 8 + 8} height={18} rx={4} /><text x={x} y={y} dy=".35em">{t}</text></g>
export const QuadroTabela = ({ t }: { t: Tabela }) => <div className="tabela v-quadro"><table><thead><tr>{t.cab.map((c, i) => <th key={i} className={t.dest?.includes(i) ? 'dest' : ''}>{c}</th>)}</tr></thead><tbody>{t.lin.map((l, i) => <tr key={i} className={i === t.lin.length - 1 && l[0] === 'agora' ? 'agora' : ''}>{l.map((c, j) => <td key={j} className={t.dest?.includes(j) ? 'dest' : ''}>{c}</td>)}</tr>)}</tbody></table></div>

function Grafo({ v, aoClicar }: { v: VizGrafo; aoClicar?: (n: string) => void }) {
  // Gᵀ tem as mesmas ligações: a chave ignora o sentido, para o desenho não saltar entre os passos.
  const ch = v.vs.join() + '|' + v.as.map((a) => [a.u, a.v].sort().join('-')).join(), [pos, setPos] = useState(() => posicoes(v.vs, v.as, v.camadas))
  useEffect(() => setPos(posicoes(v.vs, v.as, v.camadas)), [ch]) // eslint-disable-line
  const pesos = v.as.some((a) => a.p !== 1), mv = (n: string, p: P) => setPos((o) => ({ ...o, [n]: p })), ok = v.vs.every((x) => pos[x]) ? pos : posicoes(v.vs, v.as, v.camadas)
  return (
    <div className="v-grafo">
      <div className={v.res ? 'v-dois' : ''}>
        <figure><Desenho vs={v.vs} as={v.as} dir={v.dir} corV={v.corV} corA={v.corA as any} sub={v.sub} rot={(i) => v.rotA?.[i] ?? (pesos ? String(v.as[i].p).replace('-', '−') : '')} pos={ok} setPos={mv} aoClicar={aoClicar} />{v.res && <figcaption>Fluxo / capacidade</figcaption>}</figure>
        {v.res && <figure><Desenho vs={v.vs} as={v.res.map((r) => ({ u: r.u, v: r.v, p: r.p }))} dir corV={v.corV} corA={v.corR as any} rot={(i) => String(v.res![i].p)} pos={ok} setPos={mv} /><figcaption>Grafo residual</figcaption></figure>}
      </div>
      {v.filas?.map((f) => <div className="v-fila" key={f.nome}><span>{f.nome}</span><div>{f.itens.length ? f.itens.map((x, i) => <b key={i}>{x}</b>) : <em>vazia</em>}</div></div>)}
      {v.tab && <QuadroTabela t={v.tab} />}
    </div>
  )
}
function Matriz({ v }: { v: VizMatriz }) {
  const M = ({ nome, f, m }: { nome: string; f: (i: number, j: number) => string; m?: boolean }) => (
    <figure><div className="tabela v-quadro"><table><thead><tr><th>{nome}</th>{v.vs.map((x, j) => <th key={x} className={m && j === v.k ? 'dest' : ''}>{x}</th>)}</tr></thead><tbody>{v.vs.map((x, i) => <tr key={x}><th className={m && i === v.k ? 'dest' : ''}>{x}</th>{v.vs.map((_, j) => { const cel = v.cel?.[0] === i && v.cel[1] === j, via = m && v.via?.some(([a, b]) => a === i && b === j); return <td key={j} className={cel ? 'c-troca' : via ? 'c-comp' : m && (i === v.k || j === v.k) ? 'dest' : ''}>{f(i, j)}</td> })}</tr>)}</tbody></table></div></figure>
  )
  return <div className="v-dois v-mat"><M nome="D" m f={(i, j) => (v.D[i][j] === null ? '∞' : String(v.D[i][j]).replace('-', '−'))} /><M nome="Pred" f={(i, j) => v.P[i][j] ?? '–'} /></div>
}
export default function Visual({ v, aoClicar }: { v: Viz; aoClicar?: (n: string) => void }) {
  switch (v.t) {
    case 'vetor': return <Vetor v={v} />
    case 'hash': return <Hash v={v} />
    case 'arvore': return <Arvore raiz={v.raiz} rn={v.rn} fb={v.fb} />
    case 'arvoreB': return <ArvoreB raiz={v.raiz} />
    case 'grafo': return <Grafo v={v} aoClicar={aoClicar} />
    case 'matriz': return <Matriz v={v} />
  }
}
