=== prim-aula | Árvore geradora mínima e Prim | 35 | 19:3-28 | P3-2017.1-V, P3-2018.1-2, P3-2020.2-4
@prim
## objetivos
- Definir árvore geradora mínima.
- Entender por que a aresta mais leve de um corte é segura.
- Executar o Prim com a tabela de chaves e pais.
## intuicao
Você precisa ligar várias casas por cabo gastando o mínimo. Basta que todas fiquem conectadas, ainda que passando por outras. Um ciclo seria desperdício: dá para tirar um cabo e ninguém fica isolado. A solução é uma **árvore**.

O **Prim** começa em uma casa e repete: *entre todos os cabos que ligam alguém de dentro a alguém de fora, use o mais barato*.
## formal
**Árvore geradora**: subgrafo que é árvore e contém todos os vértices. Tem **V − 1** arestas. A **mínima** (AGM) é a de menor soma de pesos. Vale para grafo conectado, **não direcionado** e ponderado.

- **Corte**: divisão dos vértices em dois grupos.
- **Aresta leve**: a de menor peso que cruza o corte.
- Se nenhuma aresta já escolhida cruza o corte, a leve é **segura**: pode entrar sem estragar a solução (slide 15).

**Prim:** o corte é "dentro da árvore" contra "fora".

- chave[v] = peso da aresta mais leve que liga v à árvore; começa em ∞.
- A cada passo, entra o vértice de fora com **menor chave**; atualizam-se os vizinhos dele.

Custo: O(E log V) com heap binário; O(V²) com vetor.

Se todos os pesos são distintos, a AGM é **única**. Com empates, pode haver várias, todas com o **mesmo custo**.

:::prova
Muitas questões não dizem "AGM": falam em cabos, gás, metrô ou "difusão por spanning tree". Pistas: ligar **todos**, com custo total **mínimo**, sem importar o caminho entre dois pontos.
:::
## visual
{{sim prim}}
## exemplo
**A-B 2, A-C 6, A-F 3, A-G 7, B-C 1, B-E 10, C-D 12, C-E 11, D-E 15, E-F 14, E-G 13, E-H 8, F-H 9, a partir de A** (P3-2017.1-V).

| Entra | Aresta | Peso | Candidatas depois |
| --- | --- | --- | --- |
| A | — | | B 2, F 3, C 6, G 7 |
| B | (A, B) | 2 | C **1**, F 3, G 7, E 10 |
| C | (B, C) | 1 | F 3, G 7, E 10, D 12 |
| F | (A, F) | 3 | G 7, H 9, E 10, D 12 |
| G | (A, G) | 7 | H 9, E 10, D 12 |
| H | (F, H) | 9 | E **8**, D 12 |
| E | (H, E) | 8 | D 12 |
| D | (C, D) | 12 | |

**Custo:** 2 + 1 + 3 + 7 + 9 + 8 + 12 = **42**, com 7 arestas para 8 vértices.
## codigo
```
PRIM(G, w, r)
  para cada u: chave[u] = ∞;  pai[u] = NIL
  chave[r] = 0
  Q = todos os vértices                  // fila de prioridade (MinHeap)
  enquanto Q ≠ vazio
      u = EXTRAI-MINIMO(Q)
      para cada vizinho v de u
          se v está em Q e w(u, v) < chave[v]
              pai[v] = u
              chave[v] = w(u, v)         // DIMINUI-CHAVE
```
## fixacao
? Uma AGM de um grafo com 10 vértices tem quantas arestas?
= 9
> V − 1.
? No Prim, chave[v] guarda:
- A distância da raiz até v
* O peso da aresta mais leve entre v e a árvore
- O grau de v
- A ordem de entrada
> A distância acumulada é do Dijkstra. É a confusão mais comum.
{{gen PR}}
## resumo
- AGM: liga todos com V − 1 arestas e custo total mínimo.
- Prim: uma árvore só, crescendo pela aresta mais leve que sai dela.
- chave = peso de **uma** aresta, não a soma do caminho.
## teste
? A AGM garante o menor caminho entre dois vértices?
- Sim
* Não, só o menor custo total de ligação
- Só a partir da raiz
- Só se os pesos forem distintos
> Caminhos mínimos são outro problema.
? Durante o Prim, as arestas escolhidas formam:
- Uma floresta
* Sempre uma única árvore
- Um ciclo
- Um grafo completo
> É a diferença em relação ao Kruskal.
? A-B 4, A-C 1, B-C 2, B-D 5, C-D 8. Qual é o custo da AGM?
= 8
> 1 + 2 + 5.
## cartoes
O que é chave[v] no Prim? :: O peso da aresta mais leve que liga v à árvore atual.
Quantas arestas tem uma árvore geradora? :: V − 1
Quando a AGM é única? :: Quando todos os pesos são distintos (condição suficiente).
=== kruskal-aula | Kruskal e conjuntos disjuntos | 30 | 20:3-12 | P3-2018.2-2, P3-2020.1-1, P3-2024.2-3
@kruskal
## objetivos
- Executar o Kruskal listando aceitas e rejeitadas.
- Usar conjuntos disjuntos para detectar ciclos.
- Comparar com o Prim.
## intuicao
Em vez de crescer a partir de uma casa, ponha **todos os cabos em ordem de preço**. Pegue o mais barato; depois o próximo… e só recuse quando as duas pontas **já estiverem ligadas** de algum jeito, porque aí o cabo fecharia um ciclo.

Começa com muitas ilhas que vão se juntando.
## formal
1. Cada vértice é um conjunto.
2. Ordene as arestas por peso.
3. Para cada aresta (u, v): se FIND-SET(u) ≠ FIND-SET(v), aceite e faça UNION(u, v). Senão, rejeite.
4. Pare com V − 1 arestas.

**Conjuntos disjuntos** (slide 5): FIND-SET devolve o representante do grupo; UNION junta dois grupos.

Custo dominado pela ordenação: **O(E log E)**, que é o mesmo que O(E log V).

| | Prim | Kruskal |
| --- | --- | --- |
| Durante a execução | uma árvore | uma **floresta** |
| Escolhe | o vértice mais perto da árvore | a aresta mais leve do grafo |
| Estrutura | fila de prioridade | ordenação + conjuntos disjuntos |
| Vértice inicial | precisa | **não usa** |
| Costuma ser melhor em | grafos densos | grafos esparsos |

:::prova
A P3-2018.2-2 pede Kruskal "usando o vértice e como origem". O Kruskal não tem origem. Resolva normalmente e diga isso.
:::
## visual
{{sim kruskal}}
## exemplo
**A-B 3, A-C 4, A-D 5, A-F 2, B-C 3, B-D 3, C-D 4, C-E 1, C-F 5, D-F 2, E-F 2** (P3-2020.1-1).

Em ordem: C-E 1, A-F 2, D-F 2, E-F 2, A-B 3, B-C 3, B-D 3, …

| Aresta | Decisão | Conjuntos |
| --- | --- | --- |
| C-E 1 | aceita | {C,E} {A} {B} {D} {F} |
| A-F 2 | aceita | {A,F} {C,E} {B} {D} |
| D-F 2 | aceita | {A,D,F} {C,E} {B} |
| E-F 2 | aceita | {A,C,D,E,F} {B} |
| A-B 3 | aceita | todos |

**5 arestas para 6 vértices: pare.** Custo: 1 + 2 + 2 + 2 + 3 = **10**.

Trocar A-B por B-C ou B-D daria outra árvore, com o mesmo custo 10.
## codigo
```c
int rep[MAXV];
int find(int x) { return rep[x] == x ? x : (rep[x] = find(rep[x])); }

int kruskal(struct aresta E[], int m, int n) {
    int custo = 0, usadas = 0;
    for (int v = 0; v < n; v++) rep[v] = v;
    ordena_por_peso(E, m);
    for (int i = 0; i < m && usadas < n - 1; i++) {
        int a = find(E[i].u), b = find(E[i].v);
        if (a != b) {
            rep[a] = b;            // union
            custo += E[i].peso;
            usadas++;
        }
    }
    return custo;
}
```
## fixacao
? Quando o Kruskal rejeita uma aresta?
- Quando ela é pesada
* Quando as duas pontas já estão no mesmo conjunto
- Quando toca a origem
- Quando empata com outra
> Ela fecharia um ciclo.
? Arestas: A-B 1, B-C 2, A-C 3, C-D 4. Qual é rejeitada?
= A-C | C-A
> A, B e C já estão juntos.
{{gen KR}}
## resumo
- Ordene as arestas; aceite se une conjuntos diferentes.
- Floresta que vira árvore; O(E log E).
- Mesmo custo total que o Prim.
## teste
? Prim e Kruskal no mesmo grafo dão sempre:
- A mesma árvore
* O mesmo custo total
- Custos diferentes
- A mesma ordem de arestas
> Com empates, as árvores podem diferir.
? Que passo domina o custo do Kruskal?
- UNION
* Ordenar as arestas
- FIND-SET
- Criar os conjuntos
> O(E log E).
? O Kruskal precisa de vértice de origem?
- Sim
* Não
- Só em grafo desconexo
- Só com empates
> Ele olha as arestas do grafo inteiro.
## cartoes
Como o Kruskal detecta ciclo? :: As duas pontas da aresta estão no mesmo conjunto disjunto (FIND-SET igual).
Custo do Kruskal? :: O(E log E), por causa da ordenação das arestas.
