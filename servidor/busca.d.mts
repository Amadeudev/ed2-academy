export interface Achado { tipo: 'aula' | 'slide'; id: string; sec: string; aula: number; pag: number; pdf: string; titulo: string; texto: string; nota: number }
export function docsAulas(aulas: Record<string, any>): any[]
export function criarBusca(docs: any[]): (consulta: string, quantos?: number, tipo?: 'aula' | 'slide') => Achado[]
