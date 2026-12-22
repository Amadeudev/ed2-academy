import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { D } from '../nucleo/dados'
import { useEstado } from '../nucleo/estado'
import { feita, liberada, modLiberado, pctMod, proxima } from '../nucleo/progresso'
import { Barra, Icone, Titulo } from '../componentes/ui'

/** A trilha é um grafo de pré-requisitos: a posição vem da ordenação por camadas. */
function Mapa({ sel, aoSel }: { sel: string; aoSel: (m: string) => void }) {
  const e = useEstado(), px = proxima(e), pm = px ? D.aulas[px].mod : ''
  const { pos, W, H } = useMemo(() => {
    const nv: Record<string, number> = {}; D.modulos.forEach((m) => (nv[m.id] = m.pre.length ? 1 + Math.max(...m.pre.map((p) => nv[p])) : 0))
    const faixa: Record<number, number> = {}, pos: Record<string, { x: number; y: number }> = {}; let y0 = 0
    for (const u of D.unidades) { const cols: Record<number, number> = {}; let mx = 0; D.modulos.filter((m) => m.un === u.id).forEach((m) => { const c = nv[m.id], l = (cols[c] = (cols[c] ?? -1) + 1); mx = Math.max(mx, l); pos[m.id] = { x: c, y: y0 + l } }); faixa[u.id] = y0; y0 += mx + 1.35 }
    const mc = Math.max(...Object.values(nv)); return { pos: Object.fromEntries(Object.entries(pos).map(([k, p]) => [k, { x: 62 + p.x * 122, y: 34 + p.y * 62 }])), W: 62 * 2 + mc * 122, H: 34 + (y0 - 1.35) * 62 + 46 }
  }, [])
  return (
    <div className="mapa"><svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Mapa de pré-requisitos entre os módulos">
      {D.modulos.flatMap((m) => m.pre.map((p) => { const a = pos[p], b = pos[m.id], x = (a.x + b.x) / 2; return <path key={p + m.id} d={`M${a.x} ${a.y}C${x} ${a.y} ${x} ${b.y} ${b.x} ${b.y}`} className={`m-l ${pctMod(e, p) === 1 ? 'on' : ''} ${sel === m.id || sel === p ? 'sel' : ''}`} /> }))}
      {D.modulos.map((m) => { const p = pos[m.id], v = pctMod(e, m.id), lib = modLiberado(e, m.id), C = 2 * Math.PI * 15; return (
        <g key={m.id} transform={`translate(${p.x} ${p.y})`} className={`m-n ${v === 1 ? 'ok' : lib ? 'lib' : 'fech'} ${sel === m.id ? 'sel' : ''} ${pm === m.id ? 'px' : ''}`} role="button" tabIndex={0} aria-label={`${m.nome}, ${Math.round(v * 100)}% concluído${lib ? '' : ', bloqueado'}`} aria-pressed={sel === m.id} onClick={() => aoSel(m.id)} onKeyDown={(k) => (k.key === 'Enter' || k.key === ' ') && (k.preventDefault(), aoSel(m.id))}>
          <circle r={15} className="m-f" />{v > 0 && <circle r={15} className="m-p" strokeDasharray={`${C * v} ${C}`} transform="rotate(-90)" />}<text y={32}>{curto[m.id] ?? m.nome}</text>
        </g>) })}
    </svg></div>
  )
}
const curto: Record<string, string> = { pre: 'Pré-requisitos', analise: 'Análise', assintotica: 'Notação O, Ω, Θ', ordenacao: 'Ordenação', linear: 'Ord. linear', avl: 'AVL', rn: 'Rubro-negra', arvb: 'Árvore B', grafos: 'Grafos', topologica: 'Topológica', componentes: 'Componentes', bellman: 'Bellman-Ford', floyd: 'Floyd-Warshall', fluxo: 'Fluxo máximo' }

export default function Trilha() {
  const e = useEstado(), px = proxima(e), { hash } = useLocation(), nav = useNavigate(), [sel, setSel] = useState(px ? D.aulas[px].mod : D.modulos[0].id)
  useEffect(() => { if (hash) document.getElementById(hash.slice(1))?.scrollIntoView() }, [hash])
  const aoSel = (m: string) => { setSel(m); document.getElementById(`mod-${m}`)?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) }
  return (
    <div className="pag">
      <Titulo t="Trilha de aprendizagem" sub="Cada linha liga um módulo ao que ele exige. Um módulo abre quando todos os anteriores estão concluídos." />
      <Mapa sel={sel} aoSel={aoSel} />
      {D.unidades.map((u) => <section key={u.id} id={`u${u.id}`} className="unidade"><h2>{u.nome}<small>{u.tema}</small></h2>
        {D.modulos.filter((m) => m.un === u.id).map((m) => { const lib = modLiberado(e, m.id), v = pctMod(e, m.id); return (
          <article key={m.id} id={`mod-${m.id}`} className={`modulo ${sel === m.id ? 'sel' : ''}`}>
            <header><h3>{m.nome}</h3><Barra v={v} rot={m.nome} /><span>{m.aulas.filter((a) => feita(e, a)).length} de {m.aulas.length}</span></header>
            {!lib && <p className="req"><Icone n="cadeado" t={16} /> Conclua antes: {m.pre.filter((p) => pctMod(e, p) < 1).map((p) => D.modulos.find((x) => x.id === p)!.nome).join(' e ')}.</p>}
            <ol>{m.aulas.map((a) => { const l = liberada(e, a), f = feita(e, a), A = D.aulas[a], and = e.aulas[a] && !f; return (
              <li key={a} className={f ? 'ok' : l ? '' : 'fech'}>
                <button onClick={() => nav(`/aula/${a}`)}><span className="est">{f ? <Icone n="certo" t={16} /> : !l ? <Icone n="cadeado" t={15} /> : null}</span><span>{A.titulo}</span><small>{and ? 'em andamento' : f && e.aulas[a].nota !== undefined ? `teste: ${Math.round(e.aulas[a].nota! * 100)}%` : `${A.min} min`}</small></button>
              </li>) })}</ol>
            <Link className="lk" to={`/questoes?t=${m.t[m.t.length - 1]}`}>Questões de prova deste módulo</Link>
          </article>) })}
      </section>)}
      <p className="nota">Já conhece um conteúdo? Abra a aula e vá direto ao teste de compreensão: com 70% de acerto ela é concluída. Para navegar sem bloqueios, ligue o modo livre em <Link to="/ajustes">Ajustes</Link>.</p>
    </div>
  )
}
