import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Bloco, D, QPorId, modDe, ordemAulas } from '../nucleo/dados'
import { avisar, mudar, registrar, useEstado } from '../nucleo/estado'
import { falta, feita, liberada } from '../nucleo/progresso'
import { respostaCerta } from '../nucleo/exercicio'
import Exercicio, { Treino } from '../componentes/Exercicio'
import Tocador from '../componentes/Simulador'
import { Html, Icone, LinkPdf, Vazio } from '../componentes/ui'
import Anotar from '../componentes/Anotar'

const ORIGEM: Record<string, string> = { professor: 'Conteúdo dos slides do professor', complementar: 'Conhecimento complementar, fora dos slides da disciplina', aprofundamento: 'Aprofundamento' }
export const limpa = (h: string) => h.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
export default function PaginaAula() {
  const { id = '' } = useParams(), a = D.aulas[id]
  if (!a) return <div className="pag"><Vazio t="Aula não encontrada"><Link to="/trilha">Ver a trilha</Link></Vazio></div>
  return <Conteudo key={id} id={id} />
}
function Conteudo({ id }: { id: string }) {
  const a = D.aulas[id], e = useEstado(), nav = useNavigate(), lib = liberada(e, id), m = modDe(id), S = a.secoes.filter((x) => x.id !== 'intuicao'), nome = (x: { id: string; nome: string }) => (x.id === 'objetivos' ? 'A ideia' : x.nome)
  const [k, setK] = useState(() => Math.max(0, S.findIndex((s) => s.id === e.aulas[id]?.secao))), topo = useRef<HTMLElement>(null), pri = useRef(true)
  useEffect(() => {
    if (!lib) return; const s = S[k].id
    mudar((r) => { const x = (r.aulas[id] ??= { secao: s, vistas: [], ts: 0 }); x.secao = s; x.ts = Date.now(); if (!x.vistas.includes(s)) x.vistas.push(s); r.ultima = id })
    if (pri.current) pri.current = false; else { window.scrollTo(0, 0); topo.current?.focus({ preventScroll: true }) }
  }, [k, id]) // eslint-disable-line
  if (!lib) { const f = falta(e, id); return <div className="pag"><Vazio t={`${a.titulo} ainda está bloqueada`}><p>Ela usa ideias da aula <b>{D.aulas[f].titulo}</b>. Se você já domina esse conteúdo, faça só o teste de compreensão dela.</p><p><Link className="btn forte" to={`/aula/${f}`}>Ir para {D.aulas[f].titulo}</Link> <Link className="btn" to="/ajustes">Ligar o modo livre</Link></p></Vazio></div> }
  const s = S[k], i = ordemAulas.indexOf(id), ant = ordemAulas[i - 1], prox = ordemAulas[i + 1], ok = feita(e, id), fav = e.favAulas.includes(id), vis = e.aulas[id]?.vistas ?? []
  return (
    <div className="pag aula">
      <nav className="migalha" aria-label="Localização"><Link to="/trilha">Unidade {m.un}</Link><span>/</span><Link to={`/trilha#mod-${m.id}`}>{m.nome}</Link></nav>
      <header className="aula-t"><h1>{a.titulo}</h1>
        <button className={`bt-i ${fav ? 'lig' : ''}`} aria-pressed={fav} aria-label="Favoritar aula" title={fav ? 'Tirar dos favoritos' : 'Favoritar aula'} onClick={() => mudar((r) => { r.favAulas = fav ? r.favAulas.filter((x) => x !== id) : [...r.favAulas, id] })}><Icone n="estrela" cheio={fav} /></button></header>
      <p className="fontes">{a.fontes.map((f, j) => <span key={j}>{j ? ', ' : 'Fonte: '}<LinkPdf arq={f.pdf} pag={f.ini}>{f.nome}, p. {f.ini}{f.fim > f.ini ? ` a ${f.fim}` : ''}</LinkPdf></span>)}{ok && <b className="sel-ok"><Icone n="certo" t={16} /> Concluída</b>}</p>
      <ol className="partes" aria-label="Partes da aula">{S.map((x, j) => <li key={x.id}><button aria-current={j === k ? 'step' : undefined} className={vis.includes(x.id) ? 'v' : ''} onClick={() => setK(j)}><i />{nome(x)}</button></li>)}</ol>
      <section ref={topo} tabIndex={-1} className="secao" aria-labelledby="st">
        <h2 id="st">{s.nome}</h2>
        {s.origem && <p className={`origem o-${s.origem}`}>{ORIGEM[s.origem]}</p>}
        {s.id === 'teste' ? <Teste key={id} id={id} /> : s.blocos.map((b, j) => <Pedaco key={`${s.id}${j}`} b={b} aula={id} sec={s.id} />)}
        {s.id === 'objetivos' && <><h2 className="h2-i">A ideia</h2>{a.secoes[1].blocos.map((b, j) => <Pedaco key={`i${j}`} b={b} aula={id} sec="intuicao" />)}</>}
        {s.id === 'resumo' && a.provas.length > 0 && <aside className="provas"><h3>Questões reais para tentar agora</h3><ul>{a.provas.map((q) => <li key={q}><Link to={`/questao/${q}`}>{QPorId[q].prova} de {QPorId[q].sem}, questão {QPorId[q].n}</Link></li>)}</ul></aside>}
      </section>
      <footer className="pe-aula">
        {k > 0 ? <button className="btn" onClick={() => setK(k - 1)}>Voltar: {nome(S[k - 1])}</button> : ant && liberada(e, ant) ? <Link className="btn" to={`/aula/${ant}`}>Aula anterior: {D.aulas[ant].titulo}</Link> : <span />}
        {k < S.length - 1 ? <button className="btn forte" onClick={() => setK(k + 1)}>Continuar: {nome(S[k + 1])}</button> : ok && prox && liberada(e, prox) ? <button className="btn forte" onClick={() => nav(`/aula/${prox}`)}>Próxima aula: {D.aulas[prox].titulo}</button> : <span className="nota">{ok ? '' : 'A aula é concluída com 70% de acerto no teste.'}</span>}
      </footer>
      <Anotar refe={`aula:${id}`} />
    </div>
  )
}
function Pedaco({ b, aula, sec }: { b: Bloco; aula: string; sec: string }) {
  if (b.b === 'html') return <Html h={b.html} />
  if (b.b === 'aviso') return <aside className={`aviso a-${b.tipo}`}><h3>{b.titulo}</h3><Html h={b.html} /></aside>
  if (b.b === 'sim') return <Tocador alg={b.alg} p={b.p} compacto />
  if (b.b === 'gen') return <Treino t={b.t} de="fixacao" refe={`${aula}:${sec}`} />
  return <Exercicio e={b.q} aoResponder={(ok, r) => registrar({ de: 'fixacao', ref: `${aula}:${sec}`, t: b.q.topico, nota: ok ? 1 : 0, enun: limpa(b.q.enun), resp: limpa(r), certa: limpa(respostaCerta(b.q)), auto: 1 })} />
}
function Teste({ id }: { id: string }) {
  const a = D.aulas[id], e = useEstado(), qs = a.secoes[8].blocos.flatMap((b) => (b.b === 'q' ? [b.q] : [])), [v, setV] = useState(0), [r, setR] = useState<Record<number, boolean>>({})
  const n = Object.keys(r).length, c = Object.values(r).filter(Boolean).length, nota = c / qs.length, i = ordemAulas.indexOf(id), prox = ordemAulas[i + 1]
  const resp = (j: number, ok: boolean, t: string) => {
    const nr = { ...r, [j]: ok }; setR(nr); const q = qs[j]
    registrar({ de: 'teste', ref: `${id}:teste`, t: q.topico, nota: ok ? 1 : 0, enun: limpa(q.enun), resp: limpa(t), certa: limpa(respostaCerta(q)), auto: 1 })
    if (Object.keys(nr).length === qs.length) { const f = Object.values(nr).filter(Boolean).length / qs.length, ja = !!e.aulas[id]?.feita; mudar((s) => { const x = s.aulas[id]; x.nota = Math.max(x.nota ?? 0, f); if (f >= 0.7 && !x.feita) x.feita = Date.now() }); if (f >= 0.7 && !ja) avisar('Aula concluída. Os cartões dela entraram na sua revisão.') }
  }
  return (
    <div key={v}>
      <p>Responda sem consultar a aula. São {qs.length} perguntas, corrigidas na primeira tentativa.</p>
      {qs.map((q, j) => <Exercicio key={j} e={q} modo="avaliar" aoResponder={(ok, t) => resp(j, ok, t)} />)}
      {n === qs.length && <div className={`fim-t ${nota >= 0.7 ? 'ok' : ''}`} role="status"><h3>{c} de {qs.length} certas</h3>
        {nota >= 0.7 ? <p>Aula concluída.{prox && liberada(e, prox) ? <> A próxima é <Link to={`/aula/${prox}`}>{D.aulas[prox].titulo}</Link>.</> : ''}</p> : <p>Para concluir são necessários 70%. Releia as explicações acima, volte ao exemplo resolvido e tente de novo.</p>}
        <button className="btn" onClick={() => { setR({}); setV(v + 1); window.scrollTo(0, 0) }}>Refazer o teste</button></div>}
    </div>
  )
}
