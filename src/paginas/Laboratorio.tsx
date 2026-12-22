import { FormEvent, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { padroes, porId, simuladores } from '../algoritmos'
import { Campo, Params } from '../algoritmos/tipos'
import { comMatricula, usaMatricula } from '../nucleo/matricula'
import { D, modDoTopico } from '../nucleo/dados'
import { useEstado } from '../nucleo/estado'
import Tocador, { Legenda, executar } from '../componentes/Simulador'
import { Titulo, Vazio } from '../componentes/ui'

const GR = ['Ordenação', 'Hashing', 'Árvores', 'Grafos'] as const
export function Laboratorio() {
  return (
    <div className="pag"><Titulo t="Laboratório de algoritmos" sub="Escolha um algoritmo, ponha os seus dados e acompanhe cada etapa com explicação." />
      {GR.map((g) => <section key={g} className="lab-g"><h2>{g}</h2><ul>{simuladores.filter((s) => s.grupo === g).map((s) => <li key={s.id}><Link to={`/laboratorio/${s.id}`}><b>{s.nome}</b><span>{s.resumo}</span></Link></li>)}</ul></section>)}
    </div>
  )
}
export function PaginaSim() {
  const { alg = '' } = useParams(), s = porId[alg]
  if (!s) return <div className="pag"><Vazio t="Algoritmo não encontrado"><Link to="/laboratorio">Ver todos</Link></Vazio></div>
  return <Sim key={alg} alg={alg} />
}
function Sim({ alg }: { alg: string }) {
  const s = porId[alg], [q, setQ] = useSearchParams(), nav = useNavigate(), e = useEstado()
  const deUrl = useMemo(() => { const u: Params = {}; s.campos.forEach((c) => { const x = q.get(c.id); if (x !== null) u[c.id] = x }); const tem = Object.keys(u).length > 0; const base = padroes(s); if (tem) s.campos.forEach((c) => { if (c.id === 'ini') base.ini = '' }); return { p: { ...base, ...u }, mat: usaMatricula(u) } }, [q, s])
  const p = useMemo(() => (deUrl.mat ? comMatricula(deUrl.p, e.perfil.matricula) : deUrl.p), [deUrl, e.perfil.matricula])
  const [f, setF] = useState<Params>(p); useEffect(() => setF(p), [p])
  const [ini, setIni] = useState(0)
  // Ao acrescentar uma operação, a execução recomeça dela, e não do início.
  const aplicar = (x: Params) => { const a = p.ops?.trim(); setIni(a !== undefined && x.ops?.trim() !== a && x.ops?.trim().startsWith(a) ? Math.max(0, executar(alg, p).ps.length - 1) : 0); setQ(new URLSearchParams(x), { replace: true }) }, mudou = JSON.stringify(f) !== JSON.stringify(p), m = modDoTopico(s.topico)
  const temOri = s.campos.some((c) => c.id === 's')
  return (
    <div className="pag lab">
      <nav className="migalha"><Link to="/laboratorio">Laboratório</Link><span>/</span><select value={alg} onChange={(x) => nav(`/laboratorio/${x.target.value}`)} aria-label="Trocar algoritmo">{GR.map((g) => <optgroup key={g} label={g}>{simuladores.filter((x) => x.grupo === g).map((x) => <option key={x.id} value={x.id}>{x.nome}</option>)}</optgroup>)}</select></nav>
      <Titulo t={s.nome} sub={<>{s.resumo} Custo: {s.custo}.</>} />
      {deUrl.mat && <p className="nota">Esta questão usa a sua matrícula. Usei {e.perfil.matricula}; troque em <Link to="/ajustes">Ajustes</Link>.</p>}
      <Tocador alg={alg} p={p} inicio={ini} aoClicar={temOri ? (v) => aplicar({ ...f, s: v }) : undefined} />
      <Legenda grupo={s.grupo} />
      {temOri && <p className="nota">Clique em um vértice para usá-lo como {alg === 'fluxo' ? 'fonte' : 'início'}. Arraste para reorganizar o desenho.</p>}
      <section className="lab-dados"><h2>Seus dados</h2>
      <form className="lab-f" onSubmit={(x: FormEvent) => { x.preventDefault(); aplicar(f) }}>
        {s.campos.map((c) => <CampoF key={c.id} c={c} v={f[c.id] ?? ''} aoMudar={(v, ja) => { const n = { ...f, [c.id]: v }; setF(n); if (ja) aplicar(n) }} />)}
        <div className="lab-b"><button className="btn forte">{mudou ? 'Aplicar e executar' : 'Executar de novo'}</button><button type="button" className="btn" onClick={() => { setIni(0); setQ({}, { replace: true }) }}>Voltar ao exemplo</button></div>
      </form>
      </section>
      <p>{m && <Link to={`/aula/${m.aulas[m.aulas.length > 1 && s.grupo === 'Árvores' ? 1 : 0]}`}>Estudar {m.nome}</Link>} <Link to={`/questoes?t=${s.topico}`}>Questões de prova de {D.topicos[s.topico]}</Link></p>
    </div>
  )
}
function CampoF({ c, v, aoMudar }: { c: Campo; v: string; aoMudar: (v: string, ja?: boolean) => void }) {
  const [k, setK] = useState(''), [ar, setAr] = useState({ u: '', v: '', p: '' }), id = `c-${c.id}`
  if (c.tipo === 'opcao') return <div className="campo"><label htmlFor={id}>{c.rot}</label><select id={id} value={v} onChange={(x) => aoMudar(x.target.value, true)}>{c.opcoes!.map(([a, b]) => <option key={a} value={a}>{b}</option>)}</select>{c.ajuda && <small>{c.ajuda}</small>}</div>
  if (c.tipo === 'ops') {
    const add = (o: string) => { const ks = k.split(/[\s,;]+/).filter(Boolean); if (!ks.length) return; aoMudar(`${v} ${ks.map((x) => o + x).join(' ')}`.trim(), true); setK('') }
    return <div className="campo ops-c"><label htmlFor={id}>Chave</label><div className="linha"><input id={id} value={k} onChange={(x) => setK(x.target.value)} placeholder="Ex.: 25 ou 25, 40" onKeyDown={(x) => { if (x.key === 'Enter') { x.preventDefault(); add('+') } }} /><button type="button" className="btn" onClick={() => add('+')}>Inserir</button><button type="button" className="btn" onClick={() => add('-')}>Remover</button><button type="button" className="btn" onClick={() => aoMudar(v.trim().split(/\s+/).slice(0, -1).join(' '), true)} disabled={!v.trim()}>Desfazer</button><button type="button" className="btn" onClick={() => aoMudar('', true)} disabled={!v.trim()}>Limpar</button></div>
      <label htmlFor={id + 't'}>Sequência de operações</label><input id={id + 't'} value={v} onChange={(x) => aoMudar(x.target.value)} /><small>+ insere e − remove, na ordem escrita. Ex.: +10 +20 -10</small></div>
  }
  if (c.tipo === 'grafo') return <div className="campo gr-c"><label htmlFor={id}>{c.rot}</label><textarea id={id} rows={6} value={v} onChange={(x) => aoMudar(x.target.value)} spellCheck={false} /><small>{c.ajuda}</small>
    <div className="linha"><input value={ar.u} onChange={(x) => setAr({ ...ar, u: x.target.value })} placeholder="De" aria-label="Aresta: vértice de origem" /><input value={ar.v} onChange={(x) => setAr({ ...ar, v: x.target.value })} placeholder="Para" aria-label="Aresta: vértice de destino" /><input value={ar.p} onChange={(x) => setAr({ ...ar, p: x.target.value })} placeholder="Peso" aria-label="Aresta: peso" inputMode="numeric" /><button type="button" className="btn" disabled={!ar.u.trim() || !ar.v.trim()} onClick={() => { aoMudar(`${v.trim()}\n${ar.u.trim()} ${ar.v.trim()}${ar.p.trim() ? ` ${ar.p.trim()}` : ''}`.trim(), true); setAr({ u: '', v: '', p: '' }) }}>Adicionar aresta</button></div></div>
  return <div className="campo"><label htmlFor={id}>{c.rot}</label><input id={id} value={v} onChange={(x) => aoMudar(x.target.value)} spellCheck={false} />{c.ajuda && <small>{c.ajuda}</small>}</div>
}
