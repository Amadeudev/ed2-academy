=== bfs-aula | Busca em largura | 30 | 16:3-13 | P3-2018.1-3, P3-2021.1-1, P3-2024.2-1, P3-2026.1-2
@bfs
## objetivos
- Executar a BFS mostrando a fila a cada passo.
- Obter distâncias e a árvore de busca.
- Explicar por que ela dá o caminho com menos arestas.
## intuicao
Jogue uma pedra em um lago. A onda chega primeiro a quem está perto, depois a quem está um pouco mais longe. A BFS anda como a onda: visita todos a 1 aresta, depois todos a 2, depois todos a 3.

Para manter a ordem, usa uma **fila**: quem foi descoberto antes é atendido antes.
## formal
Cada vértice tem uma cor (slide 8):

- **branco**: não descoberto;
- **cinza**: descoberto, esperando na fila ou sendo examinado;
- **preto**: já examinou todos os vizinhos.

O algoritmo calcula d[v], a distância em **número de arestas**, e π[v], o pai na árvore.

Custo: cada vértice entra na fila uma vez e cada lista é lida uma vez. **O(V + E)** com listas; O(V²) com matriz.

Em grafo **sem pesos**, d[v] é a menor distância. Com pesos, não: para isso existe o Dijkstra.
## visual
{{sim bfs}}
## exemplo
**BFS a partir de E, com arestas A-B, A-F, A-I, B-C, B-E, C-D, C-E, D-G, D-H, E-G, F-G** (P3-2018.2-4). Vizinhos em ordem alfabética.

| Sai da fila | Descobre | Fila depois |
| --- | --- | --- |
| E (0) | B, C, G | B, C, G |
| B (1) | A | C, G, A |
| C (1) | D | G, A, D |
| G (1) | F | A, D, F |
| A (2) | I | D, F, I |
| D (2) | H | F, I, H |
| F, I, H | — | vazia |

**Ordem:** E, B, C, G, A, D, F, I, H.

**Árvore:** E→B, E→C, E→G, B→A, C→D, G→F, A→I, D→H.

**Erro comum:** marcar o vértice como visitado só quando ele **sai** da fila. Ele deve ser marcado ao **entrar**, senão entra duas vezes.
## codigo
```c
void bfs(int s, int n) {
    for (int v = 0; v < n; v++) { cor[v] = BRANCO; d[v] = INF; pai[v] = -1; }
    cor[s] = CINZA; d[s] = 0;
    enfileira(s);
    while (!vazia()) {
        int u = desenfileira();
        for (struct viz *a = adj[u]; a; a = a->prox)
            if (cor[a->v] == BRANCO) {
                cor[a->v] = CINZA;
                d[a->v] = d[u] + 1;
                pai[a->v] = u;
                enfileira(a->v);
            }
        cor[u] = PRETO;
    }
}
```

Para recuperar o caminho até v, siga `pai` de v até s e escreva de trás para a frente.
## fixacao
? Arestas A-B, A-C, B-D, C-D, D-E. BFS a partir de A. Qual é a ordem?
= A, B, C, D, E
> A; depois B e C; B descobre D; D descobre E.
? No mesmo grafo, qual é d[E]?
= 3
> A → B → D → E.
{{gen BF}}
## resumo
- Fila; camadas; O(V + E).
- Dá a menor distância em número de arestas.
- Marque ao entrar na fila.
## teste
? Que estrutura a BFS usa?
- Pilha
* Fila
- Heap
- Tabela hash
> "Implementada com pilha" é a afirmativa falsa mais repetida das provas.
? Para achar o menor caminho em um grafo sem pesos, o mais eficiente é:
- Dijkstra
- Floyd-Warshall
* BFS
- DFS
> O(V + E), sem precisar de heap. É a P3-2016.1-III.
? O que significa um vértice cinza?
- Nunca foi visto
* Foi descoberto, mas ainda não terminou
- Está fora do grafo
- Já terminou
> São a fronteira da busca.
## cartoes
Custo da BFS com listas de adjacências? :: O(V + E)
A BFS usa qual estrutura? :: Fila (FIFO)
=== dfs-aula | Busca em profundidade | 35 | 17:3-26 | P3-2017.2-6, P3-2024.1-4, P3-2023.2-4
@dfs
## objetivos
- Executar a DFS com tempos de descoberta e término.
- Classificar arestas: árvore, retorno, avanço, cruzamento.
- Detectar ciclos.
## intuicao
Em um labirinto, siga sempre em frente, marcando o chão com giz. Ao chegar a um beco, volte até a última encruzilhada com corredor ainda não explorado. Isso é a DFS: **vai fundo e só volta quando não tem saída**.

A BFS espalha; a DFS mergulha.
## formal
Cada vértice recebe dois carimbos de um relógio que começa em 0 e avança 1 a cada evento:

- **d[v]**: descoberta (fica cinza);
- **f[v]**: término (fica preto).

São números de 1 a 2V. Pelo **teorema do parêntese**, os intervalos [d, f] de dois vértices ou estão um dentro do outro (ancestral e descendente) ou são separados.

**Classificação da aresta (u, v)**, pela cor de v no momento em que ela é examinada (slide 24):

| Cor de v | Tipo | Significado |
| --- | --- | --- |
| branco | **árvore** | v é descoberto por ela |
| cinza | **retorno** | v é ancestral de u: **há ciclo** |
| preto, d[u] < d[v] | **avanço** | v é descendente já terminado |
| preto, d[u] > d[v] | **cruzamento** | v está em outro ramo ou outra árvore |

**Um grafo direcionado é acíclico se e somente se a DFS não encontra aresta de retorno.** Em grafo não direcionado só existem arestas de árvore e de retorno.

Custo: **O(V + E)**.
## visual
O exemplo dos slides 8 a 20 (o grafo clássico do Cormen):

{{sim dfs}}
## exemplo
**Arestas A→B, A→C, B→D, C→D, D→E. DFS a partir de A, em ordem alfabética.**

| Evento | Tempo |
| --- | --- |
| descobre A | 1 |
| descobre B | 2 |
| descobre D | 3 |
| descobre E | 4 |
| termina E | 5 |
| termina D | 6 |
| termina B | 7 |
| descobre C | 8 |
| C→D: D está preto e d[C] = 8 > d[D] = 3 → **cruzamento** | |
| termina C | 9 |
| termina A | 10 |

A: 1/10, B: 2/7, C: 8/9, D: 3/6, E: 4/5. Sem retorno: **acíclico**.

**Na prova:** escreva d/f ao lado de cada vértice, no desenho. Os tempos precisam usar todos os números de 1 a 2V, sem repetir.
## codigo
```c
int tempo = 0;

void visita(int u) {
    cor[u] = CINZA;
    d[u] = ++tempo;
    for (struct viz *a = adj[u]; a; a = a->prox)
        if (cor[a->v] == BRANCO) { pai[a->v] = u; visita(a->v); }
        // CINZA aqui significa aresta de retorno: ciclo
    cor[u] = PRETO;
    f[u] = ++tempo;
}

void dfs(int n) {
    for (int u = 0; u < n; u++) cor[u] = BRANCO;
    for (int u = 0; u < n; u++)
        if (cor[u] == BRANCO) visita(u);
}
```

A recursão usa a pilha de chamadas. O slide 6 mostra a versão com pilha explícita.
## fixacao
? Um dígrafo tem 6 vértices. Qual é o maior tempo da DFS?
= 12
> 2V = 12.
? v tem 3/8 e u tem 4/5. Qual é a relação?
* u é descendente de v
- v é descendente de u
- São de ramos diferentes
- Impossível
> O intervalo de u está dentro do de v.
{{gen DF}}
## resumo
- Vai fundo, volta quando não há saída; pilha ou recursão.
- d/f formam parênteses.
- Aresta para cinza = retorno = ciclo.
## teste
? Durante a DFS, uma aresta chega a um vértice cinza. Conclusão?
- O grafo é bipartido
* O grafo tem ciclo
- A busca terminou
- É aresta de avanço
> Cinza é ancestral ainda aberto.
? (u, v) leva a um vértice preto, com d[u] = 9 e d[v] = 2. Tipo?
- Árvore
- Retorno
- Avanço
* Cruzamento
> v foi descoberto e terminado antes de u.
? Qual par de intervalos é impossível em uma DFS?
- 1/8 e 2/5
- 1/4 e 5/6
* 2/5 e 4/7
- 3/4 e 1/8
> Eles se cruzam sem um conter o outro.
## cartoes
Aresta para vértice cinza na DFS? :: Aresta de retorno: existe ciclo.
Aresta de avanço e de cruzamento: como diferenciar? :: As duas chegam a vértice preto. Avanço: d[u] < d[v]. Cruzamento: d[u] > d[v].
=== topo-aula | Ordenação topológica | 25 | 17:27-39 | P3-2015.1-III, P3-2016.1-VI, P3-2021.1-3
@topologica
## objetivos
- Entender para que serve a ordenação topológica.
- Obtê-la com a DFS.
- Conferir se uma sequência é válida.
## intuicao
Para se vestir, a meia vem antes do sapato, mas tanto faz se a camisa vem antes ou depois da meia. A ordenação topológica alinha todas as tarefas de modo que **nenhuma aparece antes do que ela exige**. É também o que esta plataforma faz com os módulos: cada um depois dos pré-requisitos.
## formal
Dado um grafo **direcionado e acíclico** (DAG), é uma ordem linear em que, para toda aresta (u, v), u vem antes de v. Se houver ciclo, ela não existe.

**Algoritmo** (slide 32):
1. Rode a DFS.
2. Quando um vértice **termina**, coloque-o no **início** da lista.
3. A lista é a resposta.

Equivale a ordenar pelos tempos de término, do **maior para o menor**. Custo O(V + E).

**Por que funciona:** se existe (u, v), v sempre termina antes de u. Então v entra na lista primeiro e u fica à frente dele.

Pode haver **várias** respostas. A do gabarito depende da ordem em que os vértices são visitados.

:::complementar
Outro método, o de **Kahn**: retire repetidamente um vértice sem arestas de entrada. Dá uma resposta também válida e, se em algum momento não houver vértice assim, há ciclo.
:::
## visual
O exemplo de se vestir, do slide 28 e da P3-2015.1-III:

{{sim topo}}
## exemplo
**F→B, H→A, H→B, D→A, D→E, A→G, B→C, B→E, B→G, em ordem alfabética** (P3-2021.1-3).

1. Começa em A: A → G. Termina **G**, depois **A**. Lista: A, G.
2. B: → C, termina **C**; → E, termina **E**; G já está preto. Termina **B**. Lista: B, E, C, A, G.
3. D: A e E pretos. Termina **D**. Lista: D, B, E, C, A, G.
4. F: termina. Lista: F, D, B, E, C, A, G.
5. H: termina. Lista: **H, F, D, B, E, C, A, G**.

**Conferindo:** passe por cada aresta e veja se aponta para a frente. F→B sim; H→A sim; D→E sim; B→G sim; e as demais também.
## codigo
```c
void visita(int u) {
    cor[u] = CINZA;
    for (struct viz *a = adj[u]; a; a = a->prox) {
        if (cor[a->v] == CINZA) erro("há ciclo");
        if (cor[a->v] == BRANCO) visita(a->v);
    }
    cor[u] = PRETO;
    insere_no_inicio(lista, u);      // esta linha é a ordenação topológica
}
```
## fixacao
? Arestas: 1→2, 1→3, 2→4, 3→4. Qual sequência **não** é topológica?
- 1, 2, 3, 4
- 1, 3, 2, 4
* 1, 2, 4, 3
- Todas são
> A aresta 3→4 aponta para trás.
? Em que momento o vértice entra na lista?
- Quando é descoberto
* Quando termina
- Quando fica cinza
- No fim de toda a busca
> E entra no início.
{{gen OT}}
## resumo
- Só em DAG. DFS + inserir no início ao terminar.
- Várias respostas possíveis.
- Confira: toda aresta aponta para a frente.
## teste
? A ordenação topológica existe para:
- Qualquer grafo
* Grafos direcionados acíclicos
- Grafos não direcionados
- Grafos ponderados
> Um ciclo exigiria u antes de v e v antes de u.
? Os términos são A: 10, B: 7, C: 9, D: 6. Qual é a ordenação?
= A, C, B, D
> Do maior término para o menor.
? Se u → v é aresta de um DAG, então:
- f[u] < f[v]
* f[u] > f[v]
- d[u] > f[v]
- Nada se conclui
> v sempre termina antes de u.
## cartoes
Como obter a ordenação topológica com a DFS? :: Ao terminar cada vértice, inserir no início da lista (ordem decrescente de término).
Quando não existe ordenação topológica? :: Quando o grafo tem ciclo.
=== scc-aula | Componentes fortemente conectados | 30 | 18:3-12, 15:28-30 | P3-2018.1-6, P3-2021.2-4, P3-2026.1-3
@componentes
## objetivos
- Diferenciar componentes conectados e fortemente conectados.
- Executar o algoritmo das duas DFS.
- Apresentar os componentes e a ordem de término.
## intuicao
Em uma cidade cheia de ruas de mão única, dois pontos são do mesmo "bairro forte" se dá para ir de um ao outro **e voltar**. Um componente fortemente conectado é um grupo máximo assim.

Truque: inverta todas as mãos. Dentro do bairro forte, nada muda: ainda se vai e volta. Mas as ruas que **saíam** do bairro agora **entram**, e a busca não consegue mais escapar por elas.
## formal
**Grafo não direcionado:** cada BFS ou DFS iniciada em um vértice não visitado encontra um **componente conectado**. Custo Θ(V + E).

**Grafo direcionado (CFC):** conjunto **máximo** em que todo par é mutuamente alcançável. Um vértice sozinho também é componente.

**Algoritmo** (slide 6):
1. DFS em G, anotando os **términos**.
2. Monte o **transposto** Gᵀ: as mesmas arestas, invertidas.
3. DFS em Gᵀ, escolhendo os pontos de partida em ordem **decrescente de término**.
4. Cada árvore da segunda DFS é um componente.

Custo: duas DFS, **O(V + E)**. G e Gᵀ têm os mesmos componentes.
## visual
{{sim scc}}
## exemplo
**A→E, E→A, B→F, C→B, C→D, D→G, D→H, F→E, F→G, G→C** (P3-2024.2-4), começando em A.

**Primeira DFS:** A(1) → E(2), termina E(3), A(4). B(5) → F(6): E já está preto; → G(7) → C(8): B está cinza; → D(9): G está cinza; → H(10). Termina H(11), D(12), C(13), G(14), F(15), B(16).

**Ordem decrescente de término:** B, F, G, C, D, H, A, E.

**Transposto:** F→B, B→C, D→C, G→D, H→D, E→F, G→F, C→G, A↔E.

**Segunda DFS:**
- De **B**: B → C → G → D, F. Componente **{B, C, D, F, G}**.
- De **H**: H → D, já visitado. Componente **{H}**.
- De **A**: A → E. E → F já foi visitado. Componente **{A, E}**.

São **3** componentes. Repare: E→F existe no transposto, mas F já tinha sido levado. A ordem de partida é o que garante isso.
## codigo
```
COMPONENTES-FORTEMENTE-CONECTADOS(G)
  DFS(G), guardando os vértices em uma pilha ao terminar
  Gt = transposto de G
  marque todos como não visitados
  enquanto a pilha não estiver vazia
      v = desempilha
      se v não foi visitado
          DFS em Gt a partir de v
          os vértices alcançados formam um componente
```
## fixacao
? Um DAG com 7 vértices tem quantos componentes fortemente conectados?
= 7
> Sem ciclos ninguém volta: cada vértice é um componente.
? No transposto, a aresta (u, v) vira:
* (v, u)
- (u, v)
- Desaparece
- Duas arestas
> Só o sentido muda.
{{gen CC}}
## resumo
- CFC: ida e volta entre todos do grupo; grupo máximo.
- DFS em G, inverte, DFS em Gᵀ pela ordem decrescente de término.
- O(V + E).
## teste
? Em que ordem se escolhem os inícios da segunda DFS?
- Alfabética
- Crescente de término
* Decrescente de término
- Qualquer uma
> É o que impede uma árvore de invadir outro componente.
? Um grafo com ciclo A→B→C→A e a aresta C→D. Quantos CFCs?
= 2
> {A, B, C} e {D}.
? Para contar componentes de um grafo **não** direcionado, basta:
- Duas DFS e o transposto
* Uma busca (BFS ou DFS), contando os inícios
- Dijkstra
- Ordenação topológica
> Θ(V + E), como na P3-2016.1-II.
## cartoes
Passos do algoritmo de CFC? :: DFS em G com términos; transposto; DFS em Gᵀ em ordem decrescente de término; cada árvore é um componente.
O que é o grafo transposto? :: O mesmo grafo com todas as arestas invertidas.
