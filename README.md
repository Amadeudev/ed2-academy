# ED2 Academy

Plataforma gratuita, em português, para estudar **Estrutura de Dados II**: aulas do zero, laboratório de algoritmos passo a passo, questões de provas e simulados.

**Acesse: https://amadeudev.github.io/ed2-academy/**

Não precisa instalar nada nem criar conta. O progresso fica salvo no seu navegador.

## O que tem

| Área | Conteúdo |
| --- | --- |
| Trilha | 44 aulas em 3 unidades, com mapa de pré-requisitos |
| Aulas | Intuição, explicação formal, visualização, exemplo, código, exercícios, resumo e teste |
| Laboratório | 24 algoritmos animados, com os seus próprios dados e explicação de cada etapa |
| Questões | 394 questões de provas de 2014 a 2026, com filtros por assunto, ano e dificuldade |
| Simulados | Montados com provas antigas, questões inéditas ou as duas |
| Revisão | Cartões com repetição espaçada, metas, histórico de erros e anotações |

Assuntos: análise assintótica, recorrências, ordenação, hashing, AVL, rubro-negra, árvore B, grafos, buscas, árvore geradora mínima, caminhos mínimos e fluxo máximo.

## Leia antes de estudar

- **Este não é um material oficial da UFMA nem do professor.** É um projeto de estudante. Na dúvida, vale o que o professor ensinar.
- **As provas não trazem gabarito.** 232 questões têm resolução elaborada pela plataforma. As outras 162 aparecem como pendentes.
- **A dificuldade das questões** é uma estimativa.
- **Os textos das aulas** foram escritos com ajuda de inteligência artificial (Claude), com base nos slides da disciplina e com a página citada. O que não vem dos slides está marcado como complementar.

Achou um erro? Abra uma [issue](https://github.com/Amadeudev/ed2-academy/issues).

## Créditos

A sequência dos assuntos e os enunciados das questões vêm da disciplina Estrutura de Dados II da UFMA, ministrada pelo professor João Dallyson. Os direitos sobre esse material são dos seus autores. Os PDFs originais das provas e dos slides não fazem parte deste repositório.

## Rodar no seu computador

É preciso ter o [Node.js](https://nodejs.org) 20.19 ou mais recente.

```
npm install
npm run build
npm start
```

Depois abra http://localhost:4870. No Windows, após o `npm run build`, basta dar dois cliques em `Iniciar ED2 Academy.bat`.

A versão local tem três extras:

- **Progresso em arquivo**, em `dados/progresso.json`, com uma cópia por dia de uso.
- **PDFs originais**, se você os tiver: informe a pasta em `ED2_PASTA`, no arquivo `.env`.
- **Professor com IA**: copie `.env.exemplo` com o nome `.env` e preencha `ANTHROPIC_API_KEY`. O uso da API é pago. Nunca publique o arquivo `.env`.

## Contribuir

```
npm run dev          # com "npm start" aberto em outra janela
npm test             # algoritmos, exercícios, aulas e questões
npm run build:site   # a versão que vai para o GitHub Pages
```

Cada envio para a branch `main` roda os testes e publica o site.

| Pasta | O que tem |
| --- | --- |
| `conteudo/` | Aulas em Markdown e `trilha.json`, com módulos e pré-requisitos |
| `src/algoritmos/` | Simuladores: cada um devolve a lista de etapas |
| `src/nucleo/` | Estado, progresso, revisão espaçada, geradores de exercícios e tutor |
| `src/paginas/`, `src/componentes/` | Telas |
| `servidor/` | Servidor da versão local, só com módulos do Node |
| `public/dados/questoes.json` | As 394 questões |
| `ferramentas/gerar-aulas.mjs` | Transforma `conteudo/` nos dados do site |
| `testes/` | Testes automáticos |

### Formato de uma aula

```
=== id | Título | minutos | aula:páginas | questões de prova
## objetivos, intuicao, formal, visual, exemplo, codigo, fixacao, resumo, teste, cartoes
{{sim avl ops=+10 +20 +30}}     simulador dentro da aula
{{gen AV}}                      exercício gerado do assunto
? pergunta    * certa    - errada    = resposta digitada    ~ pista    > explicação
```

A lista completa do que está pronto está em [RELATORIO.md](RELATORIO.md).
