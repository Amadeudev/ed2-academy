=== gra-conceitos | Conceitos de grafos | 30 | 15:3-38 | P3-2017.1-I, P3-2018.1-4
## objetivos
- Usar os termos vértice, aresta, grau, caminho, ciclo e componente.
- Diferenciar grafo direcionado, ponderado, completo e bipartido.
- Não confundir hamiltoniano com euleriano.
## intuicao
Um mapa de metrô é um grafo: estações são **vértices** e trechos são **arestas**. Não importa o desenho, só quem se liga a quem. Uma rede social em que a amizade é mútua é um grafo **não direcionado**. Uma em que se segue alguém sem ser seguido de volta é **direcionado**. Se cada trecho tem um tempo de viagem, é **ponderado**.

A história começa em 1736: Euler provou que não dava para passear por Königsberg cruzando cada uma das sete pontes exatamente uma vez.
## formal
Um grafo é G = (V, E), com V vértices e E arestas.

- **Grau**: número de arestas que tocam o vértice. No direcionado, soma das que chegam e das que saem.
- **Caminho**: sequência de vértices ligados. O **comprimento** é o número de **arestas**. É **simples** se não repete vértice.
- **Ciclo**: caminho que volta ao início. No não direcionado, precisa de pelo menos três arestas.
- **Conectado**: há caminho entre todo par de vértices.
- **Fortemente conectado** (direcionado): todo vértice alcança todos os outros, nos **dois** sentidos.
- **Completo**: todos os pares são adjacentes. Tem V(V − 1)/2 arestas.
- **Bipartido**: dá para separar os vértices em dois grupos, com arestas só entre grupos.

| | Passa uma vez por | Condição (não direcionado) |
| --- | --- | --- |
| Ciclo **hamiltoniano** | cada **vértice** | não há regra simples |
| Ciclo **euleriano** | cada **aresta** | grafo conectado e todos os graus pares |

Caminho euleriano aberto: exatamente dois vértices de grau ímpar.

:::slide
O slide 26 não menciona que, para ser euleriano, o grafo também precisa ser conectado (sem contar vértices isolados). Sem isso, dois triângulos separados teriam todos os graus pares e nenhum ciclo euleriano.
:::

:::prova
Afirmativas que se repetem: "hamiltoniano passa por todas as **arestas**" é **falsa**; "euleriano se não tiver vértice de grau **par**" é **falsa**; "fortemente conexo se tiver **mais de um** componente" é **falsa**.
:::
## visual
Use a BFS só para passear pelo desenho. Arraste os vértices: o grafo continua o mesmo.

{{sim bfs g=A B;A C;B C;B D;C E;D E;D F;E F|s=A|dir=n}}
## exemplo
**No grafo acima, com arestas A-B, A-C, B-C, B-D, C-E, D-E, D-F, E-F:**

**Graus:** A: 2; B: 3; C: 3; D: 3; E: 3; F: 2. A soma é 16 = 2 × 8 arestas. Vale sempre: cada aresta conta duas vezes.

**É euleriano?** Há quatro vértices de grau ímpar. Não tem ciclo nem caminho euleriano.

**É hamiltoniano?** A, B, D, F, E, C, A visita cada vértice uma vez e volta. **Sim**.

**É bipartido?** A, B, C formam um triângulo, um ciclo de tamanho ímpar. **Não**: um grafo é bipartido se e somente se não tem ciclo de tamanho ímpar.
## codigo
```c
struct aresta { int u, v, peso; };

void graus(struct aresta E[], int m, int grau[]) {   // não direcionado
    for (int i = 0; i < m; i++) {
        grau[E[i].u]++;
        grau[E[i].v]++;
    }
}
```
## fixacao
? Quantas arestas tem um grafo completo com 6 vértices?
= 15
> 6 · 5 / 2.
? Qual é o comprimento do caminho A, B, D, F?
= 3
> Conta arestas: A-B, B-D, D-F.
{{gen GR}}
## resumo
- Soma dos graus = 2 × arestas.
- Hamiltoniano: vértices. Euleriano: arestas, com graus pares.
- Fortemente conectado: ida e volta entre todos.
## teste
? Um ciclo que passa por todos os vértices uma única vez é:
- Euleriano
* Hamiltoniano
- Bipartido
- Completo
> Hamiltoniano = vértices.
? Pode existir um grafo não direcionado com exatamente três vértices de grau ímpar?
- Sim
* Não, porque a soma dos graus é par
- Só se for conectado
- Só com laços
> O número de vértices de grau ímpar é sempre par.
? Um dígrafo fortemente conectado tem quantos componentes fortemente conectados?
= 1
> O grafo inteiro é o componente.
? Quais grafos são bipartidos?
- Um triângulo
* Um quadrado (ciclo de 4)
- Um ciclo de 5
- Um grafo completo de 4 vértices
> Ciclos pares podem ser divididos em dois grupos.
## cartoes
Hamiltoniano ou euleriano: qual visita cada aresta uma vez? :: Euleriano. Hamiltoniano visita cada vértice uma vez.
Soma dos graus de um grafo não direcionado? :: 2 × número de arestas.
Arestas de um grafo completo com V vértices? :: V(V − 1)/2
=== gra-representacao | Matriz e lista de adjacências | 25 | 15:39-47 | P3-2015.2-I
## objetivos
- Montar a matriz e a lista de adjacências.
- Comparar memória e tempo.
- Escolher a representação para um problema.
## intuicao
Duas formas de anotar quem é amigo de quem em uma turma:

- uma **planilha** com todos nas linhas e nas colunas, marcando 1 em cada par: responder "fulano e sicrano são amigos?" é imediato, mas a planilha é enorme e quase toda vazia;
- uma **lista de amigos por pessoa**: ocupa pouco, mas é preciso ler a lista para responder.
## formal
| | Matriz | Lista |
| --- | --- | --- |
| Memória | Θ(V²), com qualquer número de arestas | Θ(V + E) |
| Existe a aresta (u, v)? | O(1) | O(grau de u) |
| Percorrer os vizinhos de u | Θ(V) | Θ(grau de u) |
| Melhor para | grafos **densos** | grafos **esparsos** |

- **Não direcionado**: a matriz é simétrica; na lista, cada aresta aparece duas vezes.
- **Ponderado**: guarda-se o peso no lugar do 1. Sem aresta usa-se ∞ ou 0, conforme o algoritmo.

:::slide
O slide 39 diz que um grafo é denso quando |E| está próximo de |V|. O correto é próximo de **|V|²**: com |E| ≈ |V| ele é esparso.
:::
## visual
Grafo direcionado A→B, A→C, B→C, C→D:

| | A | B | C | D |
| --- | --- | --- | --- | --- |
| **A** | 0 | 1 | 1 | 0 |
| **B** | 0 | 0 | 1 | 0 |
| **C** | 0 | 0 | 0 | 1 |
| **D** | 0 | 0 | 0 | 0 |

```
A: B, C
B: C
C: D
D: (vazia)
```

A linha é a origem e a coluna é o destino. O grau de saída é a soma da **linha**; o de entrada, a soma da **coluna**.
## exemplo
**1.000 usuários, cada um com cerca de 10 amigos. Quanto ocupa cada representação?**

- Matriz: 1.000 × 1.000 = **1.000.000** de células.
- Lista: 1.000 cabeças + 1.000 × 10 itens = cerca de **11.000**.

A lista ganha por quase 100 vezes. O grafo é esparso.
## codigo
```c
int M[MAXV][MAXV];                              // matriz

struct viz { int v, peso; struct viz *prox; };  // lista
struct viz *adj[MAXV];

void liga(int u, int v, int p) {
    struct viz *n = malloc(sizeof *n);
    n->v = v; n->peso = p;
    n->prox = adj[u];
    adj[u] = n;            // se não for direcionado, chame também liga(v, u, p)
}
```
## fixacao
? Um grafo tem 50 vértices. Quantas células tem a matriz de adjacências?
= 2500
> 50², qualquer que seja o número de arestas.
? Um grafo **não direcionado** tem 12 arestas. Quantos itens há, no total, nas listas de adjacências?
= 24
> Cada aresta aparece na lista das duas pontas.
{{gen GR}}
## resumo
- Matriz: Θ(V²), consulta imediata. Lista: Θ(V + E), percorre vizinhos rápido.
- Densos pedem matriz; esparsos, lista.
- Quase todos os algoritmos desta unidade usam lista; Floyd-Warshall usa matriz.
## teste
? A memória da matriz de adjacências depende do número de arestas?
- Sim
* Não, só do número de vértices
- Só se for ponderado
- Só se for direcionado
> A afirmativa contrária aparece em três provas e é falsa.
? Em um dígrafo, como obter o grau de entrada de v pela matriz?
- Somar a linha v
* Somar a coluna v
- Ler a diagonal
- Contar os zeros
> A coluna reúne todas as arestas que chegam em v.
? Grafo com 10.000 vértices e 30.000 arestas. Qual representação?
- Matriz
* Lista
- Tanto faz
- Nenhuma
> É esparso: a matriz teria 100 milhões de células.
## cartoes
Memória de matriz e de lista de adjacências? :: Θ(V²) e Θ(V + E).
Quando preferir matriz? :: Em grafos densos ou quando se consulta muito se uma aresta existe.
