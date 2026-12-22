import { FormEvent, useState } from 'react'
import { Link } from 'react-router-dom'
import { D, modDe } from '../nucleo/dados'
import { dia, minutos, mudar, sequencia, somaDias, useEstado } from '../nucleo/estado'
import { desempenho, feita, fracos, pctTotal, pctUn, proxima, vencidos } from '../nucleo/progresso'
import { Barra, Icone } from '../componentes/ui'

const saudacao = () => { const h = new Date().getHours(); return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite' }
export default function Inicio() {
  const e = useEstado(), [nome, setNome] = useState(''), px = proxima(e), a = px ? D.aulas[px] : undefined, seg = e.tempo[dia()] ?? 0, meta = e.perfil.metaMin * 60
  const nova = !Object.keys(e.aulas).length, secs = a ? a.secoes.filter((s) => s.id !== 'intuicao') : [], st = px ? e.aulas[px] : undefined, iS = st ? Math.max(0, secs.findIndex((s) => s.id === st.secao)) : 0
  const venc = vencidos(e).length, fr = fracos(e), des = Object.entries(desempenho(e)).sort((x, y) => y[1].n - x[1].n).slice(0, 6), total = Object.values(e.tempo).reduce((s, x) => s + x, 0), seq = sequencia(e)
  const sem = Array.from({ length: 7 }, (_, i) => somaDias(i - 6)), mx = Math.max(meta, ...sem.map((d) => e.tempo[d] ?? 0))
  const corr = e.tentativas.filter((t) => t.auto).slice(-50), ac = corr.length ? corr.reduce((s, t) => s + t.nota, 0) / corr.length : null
  const ult = e.ultima && D.aulas[e.ultima]
  return (
    <div className="pag inicio">
      <h1>{saudacao()}{e.perfil.nome ? `, ${e.perfil.nome}` : ''}</h1>
      {!e.perfil.nome && <form className="nome" onSubmit={(v: FormEvent) => { v.preventDefault(); const n = nome.trim(); if (n) mudar((r) => { r.perfil.nome = n.slice(0, 40) }) }}><label htmlFor="nm">Como quer ser chamado?</label><input id="nm" value={nome} onChange={(v) => setNome(v.target.value)} maxLength={40} autoComplete="given-name" /><button className="btn">Salvar</button></form>}
      <section className="retomar">
        {a ? <>
          <div>
            <p className="sup">{nova ? 'Comece por aqui' : st ? 'Você parou aqui' : 'Próxima aula recomendada'}</p>
            <h2>{a.titulo}</h2>
            <p>{modDe(a.id).nome}, Unidade {modDe(a.id).un}. {st && iS > 0 ? `Parte ${iS + 1} de ${secs.length}: ${secs[iS].nome.toLowerCase()}.` : `Cerca de ${a.min} minutos.`}</p>
          </div>
          <Link className="btn forte grande" to={`/aula/${a.id}`}>{nova ? 'Começar a estudar' : 'Continuar estudando'}</Link>
        </> : <div><h2>Trilha concluída</h2><p>Você terminou as {Object.keys(D.aulas).length} aulas. Mantenha a revisão em dia e faça simulados com provas antigas.</p><Link className="btn forte" to="/simulados">Fazer um simulado</Link></div>}
      </section>
      <div className="grade-i">
        <section className="bloco">
          <h3>Progresso na disciplina</h3>
          <p className="num">{Math.round(pctTotal(e) * 100)}%<small> das aulas concluídas</small></p>
          {D.unidades.map((u) => <Link key={u.id} to={`/trilha#u${u.id}`} className="un-l"><span>{u.nome}</span><small>{u.tema}</small><Barra v={pctUn(e, u.id)} rot={u.nome} /><b>{Math.round(pctUn(e, u.id) * 100)}%</b></Link>)}
        </section>
        <section className="bloco">
          <h3>Ritmo de estudo</h3>
          <p className="num">{seq}<small> {seq === 1 ? 'dia seguido' : 'dias seguidos'}</small></p>
          <div className="semana" role="img" aria-label={`Minutos por dia na semana: ${sem.map((d) => minutos(e.tempo[d] ?? 0)).join(', ')}`}>{sem.map((d) => <div key={d} title={`${d.slice(8)}/${d.slice(5, 7)}: ${minutos(e.tempo[d] ?? 0)}`}><i style={{ height: `${((e.tempo[d] ?? 0) / mx) * 100}%` }} className={(e.tempo[d] ?? 0) >= meta ? 'ok' : ''} /><span>{'dstqqss'[new Date(d + 'T12:00').getDay()]}</span></div>)}</div>
          <p>Hoje: {minutos(seg)} de {e.perfil.metaMin} min. No total: {minutos(total)}.</p>
        </section>
        <section className="bloco">
          <h3>Pendências</h3>
          <ul className="pend">
            {venc > 0 && <li><Link to="/revisao">Revisar {venc} {venc === 1 ? 'cartão' : 'cartões'}</Link></li>}
            {e.andamento && <li><Link to="/simulados">Terminar o simulado em andamento</Link></li>}
            {Object.entries(e.aulas).filter(([k, v]) => !v.feita && k !== px && D.aulas[k]).slice(0, 2).map(([k]) => <li key={k}><Link to={`/aula/${k}`}>Terminar a aula {D.aulas[k].titulo}</Link></li>)}
            {fr.slice(0, 2).map((t) => <li key={t}><Link to={`/progresso`}>Reforçar {D.topicos[t]}</Link></li>)}
            {!venc && !e.andamento && !fr.length && !Object.entries(e.aulas).some(([k, v]) => !v.feita && k !== px) && <li className="ok-l"><Icone n="certo" t={18} /> Nada pendente.</li>}
          </ul>
          {ult && <p>Última aula acessada: <Link to={`/aula/${ult.id}`}>{ult.titulo}</Link>{feita(e, ult.id) ? ', concluída' : ''}.</p>}
        </section>
        <section className="bloco largo">
          <h3>Desempenho nos exercícios</h3>
          {ac === null ? <p>Os resultados aparecem aqui depois dos primeiros exercícios. Cada aula tem alguns, e você pode <Link to="/questoes">treinar por assunto</Link> quando quiser.</p> : <>
            <p>{Math.round(ac * 100)}% de acerto nos últimos {corr.length} exercícios com correção automática.</p>
            <div className="desemp">{des.map(([t, v]) => <div key={t}><span>{D.topicos[t]}</span><Barra v={v.nota} rot={D.topicos[t]} /><b>{Math.round(v.nota * 100)}%</b></div>)}</div></>}
        </section>
      </div>
    </div>
  )
}
