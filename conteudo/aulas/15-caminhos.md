=== dij-aula | Dijkstra | 35 | 21:3-30 | P3-2018.1-1, P3-2019.2-4, P3-2024.1-1
@dijkstra
## objetivos
- Entender o relaxamento de arestas.
- Executar o Dijkstra com a tabela de distâncias e a fila.
- Saber por que ele falha com pesos negativos.
## intuicao
Você está em uma cidade e quer saber o menor tempo até todas as outras. Mantém uma lista de **estimativas**. A cada rodada, olha a cidade ainda aberta com a **menor** estimativa. Ninguém consegue melhorar esse valor: qualquer outro caminho passaria por uma cidade que já está mais longe. Então fecha essa cidade e vê se passar por ela melhora as vizinhas.
## formal
**Relaxar (u, v):** se d[u] + w(u, v) < d[v], então d[v] = d[u] + w(u, v) e π[v] = u.

1. d[origem] = 0; os demais, ∞.
2. Enquanto houver vértice aberto: retire o de menor d; feche-o; relaxe as arestas que saem dele.

**Exige pesos não negativos.** O argumento "ninguém melhora esse valor" só vale se nenhum trecho puder *diminuir* o total.

| Fila de prioridade | Custo |
| --- | --- |
| vetor | O(V²) |
| heap binário | O(E log V), se o grafo é conexo |

**Prim ou Dijkstra?** O código é quase igual. No Prim, chave[v] = **w(u, v)**. No Dijkstra, d[v] = **d[u] + w(u, v)**.
## visual
O exemplo dos slides 22 a 28:

{{sim dijkstra}}
## exemplo
**A-B 4, A-C 3, A-F 6, B-C 1, B-D 4, C-D 2, C-E 9, C-F 3, D-F 5, a partir de A** (P3-2024.1-1).

| Fecha | A | B | C | D | E | F |
| --- | --- | --- | --- | --- | --- | --- |
| — | **0** | ∞ | ∞ | ∞ | ∞ | ∞ |
| A (0) | | 4 (A) | 3 (A) | ∞ | ∞ | 6 (A) |
| C (3) | | 4 (A) | | 5 (C) | 12 (C) | 6 (A) |
| B (4) | | | | 5 (C) | 12 (C) | 6 (A) |
| D (5) | | | | | 12 (C) | 6 (A) |
| F (6) | | | | | 12 (C) | |
| E (12) | | | | | | |

Repare: por C, B custaria 3 + 1 = 4, **igual** ao que já tinha. Não atualiza, porque a regra é "menor", e não "menor ou igual".

**Fila depois de fechar C:** B (4), D (5), F (6), E (12).

**Caminho até E:** siga os pais: E ← C ← A. **A → C → E, custo 12.**
## codigo
```
DIJKSTRA(G, w, s)
  para cada v: d[v] = ∞;  pai[v] = NIL
  d[s] = 0
  Q = todos os vértices
  enquanto Q ≠ vazio
      u = EXTRAI-MINIMO(Q)
      para cada aresta (u, v)
          se d[u] + w(u, v) < d[v]
              d[v] = d[u] + w(u, v)
              pai[v] = u
```
## fixacao
? d[u] = 7, d[v] = 12 e w(u, v) = 4. Quanto vale d[v] depois de relaxar?
= 11
> 7 + 4 = 11 < 12.
? S-A 1, S-B 5, A-B 2, B-C 1. Qual é a distância de S a C?
= 4
> S → A → B → C = 1 + 2 + 1.
{{gen DJ}}
## resumo
- Feche o aberto de menor d e relaxe as saídas dele.
- Só com pesos não negativos.
- Resultado: distâncias e árvore de caminhos mínimos.
## teste
? Por que o Dijkstra falha com pesos negativos?
- Porque o heap não aceita negativos
* Porque um vértice já fechado poderia ser melhorado depois
- Porque a soma transborda
- Ele não falha
> Ele nunca reabre um vértice.
? Em que ordem o Dijkstra fecha os vértices?
- Alfabética
* Crescente de distância à origem
- Decrescente de grau
- Ordem da BFS
> É a base do algoritmo.
? O caminho mínimo de s a v e o caminho entre eles na AGM são sempre iguais?
- Sim
* Não
- Se o grafo for conectado
- Se os pesos forem distintos
> São problemas diferentes.
## cartoes
O que é relaxar a aresta (u, v)? :: Se d[u] + w(u,v) < d[v], atualizar d[v] e o pai de v.
Condição para usar o Dijkstra? :: Nenhum peso negativo.
Diferença entre a chave do Prim e o d do Dijkstra? :: Prim: peso de uma aresta. Dijkstra: soma do caminho desde a origem.
=== bel-aula | Bellman-Ford | 30 | 21:7-9, 21:31-34 | P3-2017.1-VI, P3-2019.2-3, P3-2015.2-IV
@bellman
## objetivos
- Executar o Bellman-Ford volta a volta.
- Explicar por que são V − 1 voltas.
- Detectar ciclo negativo.
## intuicao
Se há pesos negativos (um trecho que devolve dinheiro, por exemplo), não dá para fechar ninguém cedo. O Bellman-Ford é paciente: **relaxa todas as arestas, várias vezes**. Na primeira volta, acerta os caminhos de uma aresta; na segunda, os de duas; e assim por diante.

Um caminho sem repetir vértice tem no máximo V − 1 arestas. Então V − 1 voltas bastam. Se na volta seguinte algo **ainda** melhora, é porque existe um ciclo que diminui o custo a cada passagem.
## formal
1. d[origem] = 0; os demais, ∞.
2. Repita **V − 1** vezes: relaxe **todas** as arestas.
3. Verificação: se alguma ainda puder ser relaxada, há **ciclo de peso negativo** alcançável; devolva FALSO.

- Custo **O(V · E)**, maior que o do Dijkstra.
- Aceita arestas negativas. Só não há solução se houver ciclo negativo alcançável a partir da origem.
- O estado **intermediário** depende da ordem em que as arestas são examinadas; o final, não. Escreva a ordem usada.
- Se uma volta inteira não muda nada, pode parar.
## visual
{{sim bellman}}
## exemplo
**A→B −1, A→C 4, B→C 3, B→D 2, B→E 2, D→B 1, D→C 5, E→D −3, a partir de A** (P3-2019.2-3). Relaxando nesta ordem:

| Volta | A | B | C | D | E |
| --- | --- | --- | --- | --- | --- |
| 0 | 0 | ∞ | ∞ | ∞ | ∞ |
| 1 | 0 | −1 (A) | 2 (B) | **−2** (E) | 1 (B) |
| 2 | 0 | −1 | 2 | −2 | 1 |

**Detalhando a volta 1:** A→B: −1. A→C: 4. B→C: −1 + 3 = 2. B→D: 1. B→E: 1. D→B: 2, não melhora. D→C: 6, não melhora. E→D: 1 − 3 = **−2**.

A volta 2 não muda nada: pode parar. Não há ciclo negativo.
## codigo
```c
int bellman_ford(struct aresta E[], int m, int n, int s) {
    for (int v = 0; v < n; v++) { d[v] = INF; pai[v] = -1; }
    d[s] = 0;
    for (int k = 1; k < n; k++)
        for (int i = 0; i < m; i++)
            if (d[E[i].u] != INF && d[E[i].u] + E[i].peso < d[E[i].v]) {
                d[E[i].v] = d[E[i].u] + E[i].peso;
                pai[E[i].v] = E[i].u;
            }
    for (int i = 0; i < m; i++)
        if (d[E[i].u] != INF && d[E[i].u] + E[i].peso < d[E[i].v])
            return 0;      // ciclo negativo
    return 1;
}
```
## fixacao
? Um grafo tem 6 vértices. Quantas voltas, no máximo, o Bellman-Ford faz antes da verificação?
= 5
> V − 1.
? O ciclo A→B 2, B→C −4, C→A 1 é negativo?
* Sim, soma −1
- Não, só há uma aresta negativa
- Não, soma 7
- Depende da origem
> 2 − 4 + 1 = −1.
{{gen BE}}
## resumo
- V − 1 voltas relaxando todas as arestas, mais uma para verificar.
- Aceita negativos e detecta ciclo negativo.
- O(V · E).
## teste
? O Bellman-Ford serve para detectar ciclos negativos?
* Sim
- Não
- Só em grafos não direcionados
- Só com pesos inteiros
> A P3-2015.2-I traz a versão falsa; a P3-2022.2-2, a verdadeira.
? Grafo com uma aresta de peso −3 e sem ciclo negativo. Qual algoritmo usar para uma origem?
- Dijkstra
* Bellman-Ford
- BFS
- Prim
> Dijkstra não aceita negativos.
? Por que V − 1 voltas bastam?
- Porque há V − 1 arestas
* Porque um caminho simples tem no máximo V − 1 arestas
- Por causa do heap
- Porque o grafo é conectado
> A volta k garante os caminhos de até k arestas.
## cartoes
Quantas voltas faz o Bellman-Ford? :: V − 1, mais uma verificação para ciclo negativo.
Custo do Bellman-Ford? :: O(V · E)
=== flo-aula | Floyd-Warshall | 35 | 22:3-29 | P3-2015.1-II, P3-2021.1-5, P3-2020.2-5
@floyd
## objetivos
- Entender a ideia do vértice intermediário.
- Preencher D e Pred para cada k.
- Recuperar um caminho pela matriz de predecessores.
## intuicao
Imagine uma tabela de preços de voos diretos entre cidades. Agora **libere conexões** em uma cidade de cada vez. Primeiro, só se pode fazer escala na cidade 1: algum par ficou mais barato? Atualize. Depois libere também a cidade 2, e assim até liberar todas. No fim, a tabela tem o menor preço entre qualquer par.
## formal
D^(k)[i][j] = menor distância de i a j usando só {1, …, k} como intermediários.

- k = 0: peso da aresta; 0 na diagonal; ∞ se não há aresta.
- **D^(k)[i][j] = min(D^(k−1)[i][j], D^(k−1)[i][k] + D^(k−1)[k][j])**

**Predecessor:** Pred[i][j] = i se há aresta direta. Quando o caminho por k vence, Pred[i][j] = **Pred[k][j]**.

- É **programação dinâmica**. Custo **Θ(V³)**, memória Θ(V²).
- Aceita pesos negativos. Se algum **D[i][i] < 0** no fim, há ciclo negativo.
- Resolve **todos os pares**. Para uma única origem, Dijkstra ou Bellman-Ford são mais baratos.

**Fecho transitivo** (slides 24 a 28): para saber só se **existe** caminho, troque min por OU e + por E.

:::prova
As provas costumam trazer matrizes em branco para k = 0, 1, 2, … Na etapa k, a **linha k** e a **coluna k** não mudam: copie-as primeiro.
:::
## visual
A P3-2015.1-II:

{{sim floyd g=1 2 3;1 3 8;2 4 1;3 2 4;4 1 2;4 3 -5|dir=s}}
## exemplo
**1→2 = 4, 2→1 = 4, 1→3 = −1, 3→1 = 4, 3→2 = −1, 2→3 = 3** (P3-2020.2-5).

**k = 0**

| | 1 | 2 | 3 |
| --- | --- | --- | --- |
| 1 | 0 | 4 | −1 |
| 2 | 4 | 0 | 3 |
| 3 | 4 | −1 | 0 |

**k = 1.** Linha 1 e coluna 1 fixas. 2→3 por 1: 4 + (−1) = 3, igual. 3→2 por 1: 4 + 4 = 8, pior. Nada muda.

**k = 2.** 1→3 por 2: 4 + 3 = 7, pior. 3→1 por 2: −1 + 4 = **3** < 4. Muda.

**k = 3.** 1→2 por 3: −1 + (−1) = **−2** < 4. Muda. 2→1 por 3: 3 + 3 = 6, pior.

**Final**

| | 1 | 2 | 3 |
| --- | --- | --- | --- |
| 1 | 0 | **−2** | −1 |
| 2 | 4 | 0 | 3 |
| 3 | **3** | −1 | 0 |
## codigo
```c
for (int k = 0; k < n; k++)              // k é o laço de FORA
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++)
            if (D[i][k] + D[k][j] < D[i][j]) {
                D[i][j] = D[i][k] + D[k][j];
                P[i][j] = P[k][j];
            }

void caminho(int i, int j) {
    if (i != j) caminho(i, P[i][j]);
    printf("%d ", j);
}
```

Se k não for o laço de fora, o resultado sai errado.
## fixacao
? D[1][3] = 10, D[1][2] = 4, D[2][3] = 5. Na etapa k = 2, quanto fica D[1][3]?
= 9
> 4 + 5 = 9 < 10.
? Qual é o custo do Floyd-Warshall?
- Θ(V²)
* Θ(V³)
- Θ(V + E)
- Θ(E log V)
> Três laços de V.
{{gen FW}}
## resumo
- Libere um intermediário por vez: D[i][j] = min(D[i][j], D[i][k] + D[k][j]).
- Todos os pares, Θ(V³), aceita negativos.
- Na etapa k, linha k e coluna k não mudam.
## teste
? O que D^(0) representa?
- Zeros
* Só as arestas diretas
- As distâncias finais
- Os predecessores
> Nenhum intermediário permitido.
? Quando o caminho por k melhora i→j, Pred[i][j] recebe:
- k
- i
* Pred[k][j]
- Pred[i][k]
> O último trecho é o do caminho de k até j. Só é igual a k se houver aresta direta k→j no caminho.
? No fim, D[2][2] = −3. O que isso indica?
- Erro de conta
* Um ciclo de peso negativo passando pelo vértice 2
- Um laço de peso 3
- Nada
> Sair de 2 e voltar a 2 com custo negativo.
? Para uma única origem com pesos negativos, o mais adequado é:
- Floyd-Warshall
* Bellman-Ford
- Dijkstra
- BFS
> P3-2026.1-1, item a.
## cartoes
Fórmula do Floyd-Warshall? :: D[i][j] = min(D[i][j], D[i][k] + D[k][j]), com k no laço de fora.
Custo do Floyd-Warshall? :: Θ(V³)
Como o Floyd-Warshall revela ciclo negativo? :: Algum valor negativo na diagonal de D.
