import { useState } from 'react'
import { avisar, mudar, useEstado } from '../nucleo/estado'
import { Icone } from './ui'
export default function Anotar({ refe }: { refe: string }) {
  const e = useEstado(), ns = e.notas.filter((n) => n.ref === refe), [t, setT] = useState(''), [ab, setAb] = useState(false)
  return (
    <details className="anotar" open={ab} onToggle={(x) => setAb((x.target as HTMLDetailsElement).open)}><summary>Anotações{ns.length ? ` (${ns.length})` : ''}</summary>
      {ns.map((n) => <div className="nt" key={n.id}><p>{n.texto}</p><button className="bt-i" aria-label="Apagar anotação" title="Apagar" onClick={() => { mudar((r) => { r.notas = r.notas.filter((x) => x.id !== n.id) }); avisar('Anotação apagada.') }}><Icone n="lixo" t={17} /></button></div>)}
      <textarea value={t} onChange={(x) => setT(x.target.value)} rows={3} aria-label="Nova anotação" placeholder="Escreva com as suas palavras" />
      <button className="btn" disabled={!t.trim()} onClick={() => { mudar((r) => { r.notas.push({ id: crypto.randomUUID?.() ?? String(Date.now()), ref: refe, texto: t.trim(), ts: Date.now() }) }); setT('') }}>Salvar anotação</button>
    </details>
  )
}
