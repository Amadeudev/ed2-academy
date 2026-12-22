import { Component, ReactNode, StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import './estilos/base.css'
import { D, QPorId, carregar } from './nucleo/dados'
import { contarTempo, iniciar, useAviso, useEstado, useSituacao } from './nucleo/estado'
import { vencidos } from './nucleo/progresso'
import { porId } from './algoritmos'
import { Icone, Vazio } from './componentes/ui'
import Inicio from './paginas/Inicio'
import Trilha from './paginas/Trilha'
import Aula from './paginas/Aula'
import { Laboratorio, PaginaSim } from './paginas/Laboratorio'
import { PaginaQuestao, Questoes } from './paginas/Questoes'
import Simulados from './paginas/Simulados'
import Professor from './paginas/Professor'
import { Ajustes, Caderno, Progresso, Revisao } from './paginas/Estudo'

const NAV = [['/', 'inicio', 'Início'], ['/trilha', 'trilha', 'Trilha'], ['/laboratorio', 'lab', 'Laboratório'], ['/questoes', 'questoes', 'Questões'], ['/simulados', 'simulado', 'Simulados'], ['/professor', 'professor', 'Professor IA'], ['/revisao', 'revisao', 'Revisão'], ['/progresso', 'progresso', 'Progresso'], ['/caderno', 'caderno', 'Caderno'], ['/ajustes', 'ajustes', 'Ajustes']]
const SITU = { carregando: 'Carregando', salvo: 'Progresso salvo', salvando: 'Salvando', navegador: 'Salvo só neste navegador', erro: 'Sem servidor. Tentando salvar de novo' }
class Rede extends Component<{ children: ReactNode; k: string }, { e: Error | null }> {
  state = { e: null as Error | null }
  static getDerivedStateFromError(e: Error) { return { e } }
  componentDidUpdate(a: { k: string }) { if (a.k !== this.props.k && this.state.e) this.setState({ e: null }) }
  render() { return this.state.e ? <div className="pag"><Vazio t="Esta tela encontrou um erro"><p>Seu progresso está salvo. Volte ao início e tente de novo. Detalhe: {this.state.e.message}</p><Link className="btn forte" to="/">Voltar ao início</Link></Vazio></div> : this.props.children }
}
function App() {
  const l = useLocation(), [ab, setAb] = useState(false), e = useEstado(), s = useSituacao(), av = useAviso(), v = vencidos(e).length
  useEffect(() => { setAb(false); if (!l.hash) window.scrollTo(0, 0); const [, a, b] = l.pathname.split('/'); const t = a === 'aula' ? D.aulas[b]?.titulo : a === 'questao' && QPorId[b] ? b : a === 'laboratorio' && porId[b] ? porId[b].nome : NAV.find(([u]) => u === `/${a}`)?.[2]; document.title = t && t !== 'Início' ? `${t} – ED2 Academy` : 'ED2 Academy' }, [l.pathname]) // eslint-disable-line
  const ativo = (u: string) => (u === '/trilha' && l.pathname.startsWith('/aula')) || (u === '/questoes' && l.pathname.startsWith('/questao'))
  return (
    <div className={`app ${ab ? 'aberto' : ''}`}>
      <a className="pular" href="#conteudo" onClick={(x) => { x.preventDefault(); document.getElementById('conteudo')?.focus() }}>Ir para o conteúdo</a>
      <header className="topo"><button className="bt-i" aria-label={ab ? 'Fechar menu' : 'Abrir menu'} aria-expanded={ab} onClick={() => setAb(!ab)}><Icone n={ab ? 'fechar' : 'menu'} /></button><Link to="/" className="marca-l">ED2 Academy</Link></header>
      <aside className="lado"><Link to="/" className="marca-l"><img src="./icone.svg" alt="" width={30} height={30} />ED2 Academy</Link>
        <nav aria-label="Principal">{NAV.map(([u, i, n]) => <NavLink key={u} to={u} end={u === '/'} className={({ isActive }) => (isActive || ativo(u) ? 'on' : '')}><Icone n={i} />{n}{u === '/revisao' && v > 0 && <b aria-label={`${v} para revisar`}>{v}</b>}</NavLink>)}</nav>
        <p className={`situ s-${s}`} role="status">{SITU[s]}</p></aside>
      <div className="veu" onClick={() => setAb(false)} />
      <main id="conteudo" tabIndex={-1}><Rede k={l.pathname}><Routes>
        <Route path="/" element={<Inicio />} /><Route path="/trilha" element={<Trilha />} /><Route path="/aula/:id" element={<Aula />} /><Route path="/laboratorio" element={<Laboratorio />} /><Route path="/laboratorio/:alg" element={<PaginaSim />} /><Route path="/questoes" element={<Questoes />} /><Route path="/questao/:id" element={<PaginaQuestao />} /><Route path="/simulados" element={<Simulados />} /><Route path="/professor" element={<Professor />} /><Route path="/revisao" element={<Revisao />} /><Route path="/progresso" element={<Progresso />} /><Route path="/caderno" element={<Caderno />} /><Route path="/ajustes" element={<Ajustes />} />
        <Route path="*" element={<div className="pag"><Vazio t="Página não encontrada"><Link className="btn forte" to="/">Voltar ao início</Link></Vazio></div>} />
      </Routes></Rede></main>
      {av && <div className="aviso-f" role="status">{av}</div>}
    </div>
  )
}
const raiz = createRoot(document.getElementById('raiz')!)
Promise.all([carregar(), iniciar()]).then(() => { contarTempo(); raiz.render(<StrictMode><HashRouter><App /></HashRouter></StrictMode>) }).catch((x) => raiz.render(<div className="pag"><Vazio t="Não consegui abrir a plataforma"><p>{String(x.message ?? x)}. Feche a janela do servidor, abra "Iniciar ED2 Academy" de novo e recarregue a página.</p></Vazio></div>))
