# Relatório da versão 1.0

A plataforma existe em duas formas: o **site**, sem servidor, e a **versão local**, com servidor Node. Onde houver diferença, ela está indicada.

## Arquitetura

React + TypeScript compilado com Vite, publicado como site estático no GitHub Pages ou servido por um servidor Node local sem dependências. No site, o progresso fica no navegador. Na versão local, em arquivo JSON gravado de forma atômica. Escolhas: abrir com dois cliques, funcionar sem internet e sem serviço pago, e permitir trocar o armazenamento depois.

## Funcionalidades implementadas

| Área | Situação |
| --- | --- |
| Início | Saudação, progresso geral e por unidade, sequência de dias, tempo, última e próxima aula, pendências, desempenho |
| Trilha | 3 unidades, 22 módulos, 44 aulas, mapa de pré-requisitos, bloqueio por pré-requisito e modo livre |
| Sala de aula | Nove partes por aula, retomada do ponto em que parou, conclusão com 70% no teste |
| Laboratório | 24 simuladores: os 20 pedidos, mais Shellsort, Bucket Sort, ordenação topológica e componentes fortemente conectados |
| Questões | 394 questões com filtros, PDF original (só na versão local), confiabilidade e situação da resolução |
| Simulados | Unidade, assunto, quantidade, dificuldade, tempo, provas antigas e inéditas, nota e recomendações |
| Professor | Modo local pronto; modo com IA só na versão local, com chave |
| Revisão | Cartões com repetição espaçada, cartões próprios |
| Progresso | Metas, dias de estudo, desempenho por assunto, histórico de erros |
| Caderno | Anotações e favoritos |

## Situação das resoluções das 394 questões

- **Validadas por professor ou gabarito oficial: nenhuma.** As provas não trazem gabarito.
- **23** objetivas têm resposta elaborada pela plataforma e correção automática.
- **214** têm simulação pronta com os dados da prova, com o cálculo etapa por etapa.
- Somando os dois grupos, 232 questões têm resolução elaborada. As outras 162 aparecem como pendentes até alguém escrever a própria resolução.
- Quem estuda pode marcar uma resolução como validada e registrar com quem conferiu.

## Critérios que vale conhecer

- **Dificuldade** é uma estimativa da plataforma, pelo tipo de tarefa. As provas não informam.
- **Aulas:** o texto é da plataforma, com base nos slides e com a página citada. O que não está nos slides vem marcado como complementar. Pontos em que o slide tem erro de escrita aparecem em "Atenção ao slide".
- **Árvore B, rubro-negra e AVL** podem ter mais de uma resposta correta (mediana, sucessor ou antecessor). O laboratório mostra a opção escolhida.
- **Tentativa quadrática** segue a fórmula do slide 7 da aula 10. A variante h + i² também está disponível.
- **Figuras das provas** estão descritas em texto, com link para o PDF na versão local.

## Dependem de algo externo

- Conversa livre com IA: chave da API da Anthropic. Testada com uma API simulada, não com a API real.
- Contas de usuário e progresso sincronizado entre aparelhos: login e banco de dados.
