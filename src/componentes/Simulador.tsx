import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { padroes, porId } from '../algoritmos'
import { EntradaInvalida, Params, Passo } from '../algoritmos/tipos'
import Visual from './Viz'
import { Icone } from './ui'

export const paraUrl = (alg: string, p: Params) => `/laboratorio/${alg}?${new URLSearchParams(p)}`
export function executar(alg: string, p: Params): { ps: Passo[]; erro: string } {
  try { return { ps: porId[alg].gerar({ ...padroes(porId[alg]), ...p }), erro: '' } } catch (e) { if (!(e instanceof EntradaInvalida)) console.error(e); return { ps: [], erro: e instanceof EntradaInvalida ? e.message : 'Não consegui executar com esses dados. Confira a entrada.' } }
}
const VEL: [number, string][] = [[2400, 'Lenta'], [1300, 'Normal'], [600, 'Rápida']]

export default function Tocador({ alg, p, compacto, aoClicar, inicio = 0 }: { alg: string; p: Params; compacto?: boolean; aoClicar?: (v: string) => void; inicio?: number }) {
  const s = porId[alg], ch = JSON.stringify(p), { ps, erro } = useMemo(() => executar(alg, p), [alg, ch]) // eslint-disable-line
  const [i, setI] = useState(inicio), [toca, setToca] = useState(false), [vel, setVel] = useState(1), caixa = useRef<HTMLDivElement>(null)
  useEffect(() => { setI(Math.min(inicio, Math.max(0, ps.length - 1))); setToca(false) }, [ps]) // eslint-disable-line
  useEffect(() => { if (!toca) return; if (i >= ps.length - 1) { setToca(false); return } const t = setTimeout(() => setI((x) => x + 1), VEL[vel][0]); return () => clearTimeout(t) }, [toca, i, vel, ps])
  if (erro) return <div className="sim"><p className="erro" role="alert">{erro}</p></div>
  const n = Math.min(i, ps.length - 1), passo = ps[n], ir = (x: number) => { setToca(false); setI(Math.max(0, Math.min(ps.length - 1, x))) }, marcos = ps.map((q, k) => [q.marco, k] as const).filter(([m]) => m)
  return (
    <div className={`sim ${compacto ? 'sim-c' : ''} ${alg === 'fluxo' ? 'sim-larga' : ''}`} ref={caixa} tabIndex={0} aria-label={`Simulador de ${s.nome}. Use as setas para avançar e voltar.`}
      onKeyDown={(e) => { if ((e.target as HTMLElement).closest('input,textarea,select')) return; if (e.key === 'ArrowRight') { ir(n + 1); e.preventDefault() } if (e.key === 'ArrowLeft') { ir(n - 1); e.preventDefault() } if (e.key === ' ' && e.target === caixa.current) { setToca(!toca); e.preventDefault() } }}>
      {compacto && <div className="sim-cab"><b>{s.nome}</b><Link to={paraUrl(alg, p)}>Abrir no laboratório</Link></div>}
      <div className="sim-corpo">
        <div className="sim-viz"><Visual v={passo.viz} aoClicar={aoClicar} /></div>
        {!compacto && <ol className="sim-cod" aria-label="Pseudocódigo">{s.pseudo.map((l, k) => <li key={k} className={k === passo.l ? 'on' : ''}>{l}</li>)}</ol>}
      </div>
      <p className="sim-txt" aria-live={toca ? 'off' : 'polite'}>{passo.txt}</p>
      <div className="sim-ctl">
        <button className="bt-i" onClick={() => ir(0)} disabled={!n} aria-label="Reiniciar" title="Reiniciar"><Icone n="ini" /></button>
        <button className="bt-i" onClick={() => ir(n - 1)} disabled={!n} aria-label="Etapa anterior" title="Etapa anterior"><Icone n="ant" /></button>
        <button className="bt-i forte" onClick={() => { if (n >= ps.length - 1) setI(0); setToca(!toca) }} aria-label={toca ? 'Pausar' : 'Executar'} title={toca ? 'Pausar' : 'Executar'}><Icone n={toca ? 'pausa' : 'play'} cheio={!toca} /></button>
        <button className="bt-i" onClick={() => ir(n + 1)} disabled={n >= ps.length - 1} aria-label="Próxima etapa" title="Próxima etapa"><Icone n="prox" /></button>
        <input type="range" min={0} max={ps.length - 1} value={n} onChange={(e) => ir(Number(e.target.value))} aria-label="Etapa" aria-valuetext={`Etapa ${n + 1} de ${ps.length}`} />
        <span className="sim-n">{n + 1} de {ps.length}</span>
        <select value={vel} onChange={(e) => setVel(Number(e.target.value))} aria-label="Velocidade">{VEL.map(([, r], k) => <option key={k} value={k}>{r}</option>)}</select>
        {marcos.length > 2 && <select value="" onChange={(e) => ir(Number(e.target.value))} aria-label="Ir para"><option value="" disabled>Ir para…</option>{marcos.map(([m, k]) => <option key={k} value={k}>{m}</option>)}</select>}
      </div>
    </div>
  )
}
export const Legenda = ({ grupo }: { grupo: string }) => <ul className="legenda">{(grupo === 'Árvores' ? [['comp', 'comparando'], ['troca', 'mudou agora'], ['foco', 'em análise']] : [['comp', 'comparando ou descoberto'], ['troca', 'mudou agora'], ['foco', 'em análise'], ['ok', 'definitivo ou concluído'], ['fraco', 'fora do trecho']]).map(([c, t]) => <li key={c}><i className={`c-${c}`} />{t}</li>)}</ul>
