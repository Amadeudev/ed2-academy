=== ord-selecao | Conceitos, Bubble Sort e seleção | 25 | 5:3-22 | P1-2024.1-II
## objetivos
- Saber o que é ordenação estável e ordenação interna.
- Executar a ordenação por seleção no papel.
- Contar comparações e trocas.
## intuicao
Arrume uma prateleira de livros por altura. Um jeito: procure o **menor** de todos e ponha na primeira posição. Procure o menor dos que sobraram e ponha na segunda. Continue até acabar. Isso é a **seleção**.

Outro jeito: percorra a prateleira comparando vizinhos e trocando quem está fora de ordem. O maior vai "borbulhando" até o fim. Isso é o **Bubble Sort**.
## formal
Conceitos dos slides 5 a 12:

- **Estável**: elementos com chaves iguais mantêm a ordem em que chegaram. Importa quando se ordena por nome um cadastro que já estava por data.
- **Interna**: tudo cabe na memória principal. **Externa**: não cabe.
- **In-place** (no próprio lugar): usa só uma quantidade constante de memória extra.
- Medimos **comparações** e **movimentações**.

**Seleção:** na volta i, escolha o menor de v[i..n−1] e troque com v[i].

- Comparações: (n − 1) + (n − 2) + … + 1 = n(n − 1)/2, **sempre**. Vetor já ordenado não ajuda.
- Trocas: no máximo n − 1. Boa quando mover um registro é caro.
- **Não é estável**: a troca pode pular por cima de um igual.

:::complementar
O Bubble Sort não aparece no texto dos slides, mas é o exemplo clássico para entender laços aninhados. É estável, custa O(n²) e O(n) no melhor caso, se parar quando uma passada não troca nada.
:::
## visual
{{sim selecao v=7, 4, 9, 2, 5}}

Compare com o Bubble Sort no mesmo vetor:

{{sim bolha v=7, 4, 9, 2, 5}}
## exemplo
**Ordene [29, 10, 14, 37, 13] por seleção.**

| Volta | Menor do resto | Troca | Vetor |
| --- | --- | --- | --- |
| 1 | 10 | 10 com 29 | **10**, 29, 14, 37, 13 |
| 2 | 13 | 13 com 29 | **10, 13**, 14, 37, 29 |
| 3 | 14 | nenhuma | **10, 13, 14**, 37, 29 |
| 4 | 29 | 29 com 37 | **10, 13, 14, 29, 37** |

Comparações: 4 + 3 + 2 + 1 = 10. Trocas: 3.

**Por que não é estável:** em [5a, 5b, 2], a primeira volta troca 5a com 2 e resulta em [2, 5b, 5a]. Os dois cincos inverteram a ordem.
## codigo
```c
void selecao(int v[], int n) {
    for (int i = 0; i < n - 1; i++) {
        int min = i;
        for (int j = i + 1; j < n; j++)
            if (v[j] < v[min]) min = j;
        int t = v[i]; v[i] = v[min]; v[min] = t;
    }
}
```
## fixacao
? Seleção em um vetor de 10 elementos já ordenado. Quantas comparações?
= 45
> 10 · 9 / 2 = 45. A ordem inicial não ajuda.
? Seleção crescente em [6, 3, 8, 1]. Como fica após a 1ª volta?
= 1, 3, 8, 6
> O menor é 1; troca com 6.
{{gen OR}}
## resumo
- Seleção: ache o menor, troque com a primeira posição livre.
- n(n−1)/2 comparações sempre; no máximo n−1 trocas; instável.
- Estável = iguais mantêm a ordem de chegada.
## teste
? Quando a seleção é uma boa escolha?
- Vetor enorme de inteiros
* Registros muito grandes, em que trocar é caro
- Vetor quase ordenado
- Quando se precisa de estabilidade
> Ela faz no máximo n − 1 trocas (slide 21).
? Qual é o custo da seleção no melhor caso?
- Θ(n)
- Θ(n log n)
* Θ(n²)
- Θ(1)
> As comparações são sempre as mesmas.
? Seleção crescente em [4, 2, 5, 1, 3]. Como fica após 2 voltas?
= 1, 2, 5, 4, 3
> Volta 1: 1 troca com 4. Volta 2: 2 já está no lugar.
## cartoes
O que é uma ordenação estável? :: Elementos de chaves iguais mantêm a ordem relativa original.
Comparações da seleção com n elementos? :: n(n−1)/2, sempre.
=== ord-insercao | Ordenação por inserção | 25 | 5:24-31 | P1-2015.1-V, P1-2017.1-VI
## objetivos
- Executar a inserção e listar o vetor a cada passo, como a prova pede.
- Explicar por que ela é ótima em vetores quase ordenados.
## intuicao
É como arrumar cartas na mão. As cartas da esquerda já estão em ordem. Você pega a próxima, desliza para a direita as que são maiores e encaixa a carta no buraco que abriu.
## formal
Para i de 1 a n − 1: guarde x = v[i]; enquanto o vizinho da esquerda for maior que x, copie-o uma casa para a direita; ponha x no espaço que sobrou.

- **Invariante:** antes da volta i, v[0..i−1] está ordenado entre si. Isso **não** quer dizer que esses elementos já estão na posição final.
- **Melhor caso** (já ordenado): n − 1 comparações, Θ(n).
- **Pior caso** (ordem inversa): 1 + 2 + … + (n − 1), Θ(n²).
- **Estável**, porque só anda quem é *estritamente* maior que x.
- Recomendada para vetores pequenos ou "quase" ordenados (slide 31).
## visual
O vetor dos slides 25 a 30:

{{sim insercao v=3, 8, 5, 4, 1}}
## exemplo
**Ordene [9, 2, 3, 6] por inserção, listando o vetor a cada elemento incluído.** É o formato da P1-2017.1-VI.

| i | x | Quem anda | Vetor |
| --- | --- | --- | --- |
| 1 | 2 | 9 | **2, 9**, 3, 6 |
| 2 | 3 | 9 | **2, 3, 9**, 6 |
| 3 | 6 | 9 | **2, 3, 6, 9** |

**Contando comparações:** em i = 1, 1 (com 9). Em i = 2, 2 (com 9 e com 2). Em i = 3, 2 (com 9 e com 3). Total: 5.

**Dica de prova:** marque a barreira entre a parte ordenada e o resto. É o erro mais comum misturar as duas.
## codigo
```c
void insercao(int v[], int n) {
    for (int i = 1; i < n; i++) {
        int x = v[i], j = i - 1;
        while (j >= 0 && v[j] > x) {
            v[j + 1] = v[j];
            j--;
        }
        v[j + 1] = x;
    }
}
```

O teste `j >= 0` vem primeiro. Se viesse depois, o programa leria `v[-1]`.
## fixacao
? Inserção crescente em [5, 1, 4, 2]. Como fica depois de i = 2?
= 1, 4, 5, 2
> i = 1: [1, 5, 4, 2]. i = 2: 4 passa o 5: [1, 4, 5, 2].
? Quantos elementos se movem ao inserir em um vetor já ordenado?
= 0
> Nenhum: cada x já é maior que o vizinho.
{{gen OR}}
## resumo
- Trecho da esquerda sempre ordenado; encaixe o próximo nele.
- Θ(n) se já ordenado, Θ(n²) na ordem inversa.
- Estável e boa para entradas pequenas.
## teste
? Comparações entre elementos no pior caso com n = 6?
= 15
> 1 + 2 + 3 + 4 + 5 = 15.
? Depois da volta i = 3, o que se pode garantir?
- Os 4 menores do vetor estão no começo
* Os 4 primeiros estão ordenados entre si
- O maior está no fim
- O vetor está ordenado
> Um elemento menor ainda pode vir da direita. Na seleção, sim, a posição seria definitiva.
? Qual vetor é o melhor caso da inserção crescente?
* [1, 2, 3, 4]
- [4, 3, 2, 1]
- [2, 1, 4, 3]
- Todos custam igual
> Uma comparação por elemento.
## cartoes
Invariante da inserção? :: Antes da volta i, v[0..i−1] está ordenado entre si.
Melhor caso da inserção? :: Vetor já ordenado: Θ(n).
=== ord-shell | Shellsort | 25 | 5:32-40 | P1-2015.1-V, P1-2024.2-IV
## objetivos
- Entender o que é um vetor h-ordenado.
- Executar o Shellsort com uma sequência de saltos dada.
## intuicao
A inserção move cada carta uma casa por vez. Se a menor carta está no fim, ela atravessa a mão inteira passo a passo. O Shellsort deixa os elementos **saltarem**: primeiro compara quem está longe, com h posições de distância. Quando h chega a 1, o vetor já está quase ordenado, e a inserção é rápida nesse caso.
## formal
Proposto por Shell em 1959. Escolha uma sequência decrescente de saltos que **termine em 1**. Para cada h, faça uma inserção comparando v[j] com v[j − h].

- Depois da passada h, o vetor está **h-ordenado**: quem está a h posições de distância está em ordem.
- **Sequência de Knuth** (slide 36): h(1) = 1 e h(i + 1) = 3·h(i) + 1, ou seja, 1, 4, 13, 40, 121…
- Qualquer sequência terminada em 1 ordena corretamente. A escolha muda só a velocidade.
- **Não é estável**. A análise exata é um problema difícil: não há uma fórmula simples para o custo.
## visual
O exemplo do slide 34, com h = 3, 2, 1:

{{sim shell v=34, 8, 64, 51, 32, 21|h=3, 2, 1}}
## exemplo
**[5, 16, 20, 12, 3, 8, 9, 17, 19, 7] com h = 3** (exercício do slide 40).

**Passo 1: separe os grupos**, pulando de 3 em 3:

- posições 0, 3, 6, 9: 5, 12, 9, 7
- posições 1, 4, 7: 16, 3, 17
- posições 2, 5, 8: 20, 8, 19

**Passo 2: ordene cada grupo.** 5, 7, 9, 12 — 3, 16, 17 — 8, 19, 20.

**Passo 3: devolva às mesmas posições:** [5, 3, 8, 7, 16, 19, 9, 17, 20, 12].

O algoritmo percorre o vetor uma vez alternando os grupos, mas o resultado é o mesmo que ordenar um grupo de cada vez.
## codigo
```c
void shell(int v[], int n) {
    int h = 1;
    while (h < n) h = 3 * h + 1;        // sequência de Knuth
    while ((h = (h - 1) / 3) > 0) {
        for (int i = h; i < n; i++) {
            int x = v[i], j = i;
            while (j >= h && v[j - h] > x) {
                v[j] = v[j - h];
                j = j - h;
            }
            v[j] = x;
        }
    }
}
```

É a inserção com `1` trocado por `h`.
## fixacao
? [9, 5, 7, 1, 3, 2] com h = 3. Como fica o vetor?
= 1, 3, 2, 9, 5, 7
~ Grupos: posições 0 e 3; 1 e 4; 2 e 5.
> (9,1) vira (1,9); (5,3) vira (3,5); (7,2) vira (2,7).
? Qual sequência de saltos **não** garante a ordenação?
- 5, 3, 1
- 1
* 4, 2
- 13, 4, 1
> Precisa terminar em 1.
{{gen OR}}
## resumo
- Inserção com saltos h decrescentes; o último é 1.
- Resolva por grupos: posições com o mesmo resto na divisão por h.
- Instável; custo depende da sequência.
## teste
? Por que o Shellsort costuma ser mais rápido que a inserção?
- Faz menos passadas
* Leva elementos distantes para perto do lugar em poucos movimentos
- Usa recursão
- Não compara elementos
> Quando h = 1, resta pouco a corrigir.
? Pela sequência de Knuth, qual é o próximo salto depois de 13?
= 40
> 3 · 13 + 1 = 40.
? [4, 3, 2, 1] com h = 2. Como fica?
= 2, 1, 4, 3
> Grupos (4, 2) e (3, 1) viram (2, 4) e (1, 3).
## cartoes
O que é um vetor h-ordenado? :: Elementos a h posições de distância estão em ordem.
Regra obrigatória da sequência de saltos? :: O último salto precisa ser 1.
=== ord-merge | MergeSort | 30 | 6:7-21 | P1-2024.1-V, P1-2022.2-V
## objetivos
- Entender dividir para conquistar.
- Intercalar dois vetores ordenados.
- Justificar o custo Θ(n log n).
## intuicao
Juntar duas filas já ordenadas por altura é fácil: olhe só para os dois da frente e chame o menor. Repita. Cada pessoa é chamada uma vez.

E como conseguir duas filas ordenadas? Divida a turma ao meio e peça que cada metade faça o mesmo. Quando sobra uma pessoa, a fila já está ordenada.
## formal
**Divisão e conquista** (slides 7 a 10): *dividir* em subproblemas, *conquistar* cada um recursivamente e *combinar* as respostas.

No MergeSort, dividir é calcular o meio, conquistar é ordenar as metades e combinar é **intercalar**, onde o trabalho acontece.

- T(n) = 2T(n/2) + n. Método mestre, caso 2: **Θ(n log n)**.
- Vale para o melhor, o médio e o pior caso. A ordem inicial não muda a divisão.
- **Estável**, se em empate o da esquerda vai primeiro.
- Usa um **vetor auxiliar** do tamanho do original: não é in-place.
## visual
{{sim merge v=34, 8, 64, 51, 32, 21}}
## exemplo
**Intercale [8, 34, 64] e [21, 32, 51].**

| Pontas | Copia | Auxiliar |
| --- | --- | --- |
| 8 e 21 | 8 | 8 |
| 34 e 21 | 21 | 8, 21 |
| 34 e 32 | 32 | 8, 21, 32 |
| 34 e 51 | 34 | 8, 21, 32, 34 |
| 64 e 51 | 51 | 8, 21, 32, 34, 51 |
| 64 e — | 64 | 8, 21, 32, 34, 51, 64 |

Foram 5 comparações. Para juntar n elementos são no máximo n − 1.

**Ordem das chamadas:** a recursão termina **toda** a metade esquerda antes de começar a direita. Em prova, desenhe a árvore e numere as intercalações nessa ordem.
## codigo
```c
void merge_sort(int v[], int ini, int fim, int aux[]) {
    if (ini >= fim) return;
    int meio = (ini + fim) / 2;
    merge_sort(v, ini, meio, aux);
    merge_sort(v, meio + 1, fim, aux);

    int i = ini, j = meio + 1, k = ini;
    while (i <= meio && j <= fim)
        aux[k++] = (v[i] <= v[j]) ? v[i++] : v[j++];
    while (i <= meio) aux[k++] = v[i++];
    while (j <= fim)  aux[k++] = v[j++];
    for (k = ini; k <= fim; k++) v[k] = aux[k];
}
```

O `<=` na comparação é o que garante a estabilidade.
## fixacao
? Intercale [2, 9] e [3, 5, 7].
= 2, 3, 5, 7, 9
> Compare sempre as duas pontas.
? Em [21, 1, 26, 45, 29, 28, 2, 9], quais são as duas primeiras listas a serem intercaladas?
- [21, 1] e [26, 45]
* [21] e [1]
- [29] e [28]
- [1, 21, 26, 45] e [2, 9, 28, 29]
> A recursão desce pela esquerda até listas de um elemento. É a ideia do exercício do slide 21.
## resumo
- Divida ao meio, ordene as metades, intercale.
- Θ(n log n) em todos os casos; estável; memória extra Θ(n).
## teste
? Qual é a desvantagem do MergeSort em relação ao HeapSort?
- É instável
* Usa memória auxiliar proporcional a n
- Tem pior caso O(n²)
- Só ordena números
> O HeapSort trabalha no próprio vetor.
? Máximo de comparações para intercalar duas listas de 4 elementos?
= 7
> n − 1 = 8 − 1.
? O vetor já está ordenado. O MergeSort custa:
- Θ(n)
* Θ(n log n)
- Θ(n²)
- Θ(1)
> Ele divide e intercala do mesmo jeito.
? Qual passo do MergeSort faz as comparações?
- Dividir
- Calcular o meio
* Intercalar
- O caso base
> Dividir só calcula um índice.
## cartoes
Recorrência do MergeSort? :: T(n) = 2T(n/2) + n, que dá Θ(n log n).
O MergeSort é estável? É in-place? :: Estável, sim. In-place, não: usa vetor auxiliar.
=== ord-quick | QuickSort | 35 | 6:22-38 | P1-2014.2-1, P1-2019.1-VI, P1-2025.1-V
## objetivos
- Executar a partição do slide e a de Lomuto.
- Entender como o pivô decide o custo.
- Responder "como fica após a k-ésima partição".
## intuicao
Escolha uma pessoa da turma como referência, o **pivô**. Quem é mais baixo vai para a esquerda dela, quem é mais alto vai para a direita. O pivô já está no lugar certo para sempre. Repita dentro de cada lado.

No MergeSort o esforço está em juntar. No QuickSort está em **separar**; depois não há nada para juntar.
## formal
**Partição do slide 32 da aula 6**, com o pivô no primeiro elemento:

1. pivô = v[ini], i = ini + 1, f = fim.
2. Enquanto i ≤ f: se v[i] ≤ pivô, i avança; senão, se pivô < v[f], f recua; senão, troque v[i] e v[f] e mova os dois.
3. Troque o pivô com v[f]. O pivô fica na posição f.

**Partição de Lomuto** (a mais comum quando a prova diz "pivô à direita"): pivô = v[fim]; percorra da esquerda para a direita, juntando no começo quem não passa do pivô; no fim, ponha o pivô logo depois desse grupo.

| | Custo | Quando |
| --- | --- | --- |
| Melhor | Θ(n log n) | partições equilibradas |
| Médio | Θ(n log n) | entradas aleatórias |
| Pior | Θ(n²) | pivô sempre no extremo, como em vetor já ordenado com pivô na ponta |

Para fugir do pior caso: pivô **aleatório** ou **mediana de três** (slides 33 a 37). Não é estável.
## visual
O exemplo do slide 28:

{{sim quick v=23, 4, 67, -8, 90, 54, 21}}

O mesmo vetor com pivô à direita. O resultado intermediário é diferente, e os dois estão corretos:

{{sim quick v=23, 4, 67, -8, 90, 54, 21|pivo=ultimo}}
## exemplo
**[9, 2, 5, 4, 1, 3, 8], pivô à direita. Como fica após a primeira partição?** (P1-2023.1-IV)

Pivô = 8. Percorra comparando com 8:

- 9 > 8: fica onde está.
- 2 ≤ 8: troca com o 9: [2, 9, 5, 4, 1, 3, 8].
- 5 ≤ 8: [2, 5, 9, 4, 1, 3, 8].
- 4 ≤ 8: [2, 5, 4, 9, 1, 3, 8].
- 1 ≤ 8: [2, 5, 4, 1, 9, 3, 8].
- 3 ≤ 8: [2, 5, 4, 1, 3, 9, 8].
- Fim: o pivô troca com o 9: **[2, 5, 4, 1, 3, 8, 9]**.

A segunda partição trabalha no lado esquerdo, [2, 5, 4, 1, 3], com pivô 3.

**Cuidado:** escreva na prova qual partição você usou. Versões diferentes dão estados intermediários diferentes.
## codigo
```c
int particao(int v[], int ini, int fim) {      // versão do slide
    int pivo = v[ini], i = ini + 1, f = fim;
    while (i <= f) {
        if (v[i] <= pivo) i++;
        else if (pivo < v[f]) f--;
        else { int t = v[i]; v[i] = v[f]; v[f] = t; i++; f--; }
    }
    v[ini] = v[f];
    v[f] = pivo;
    return f;
}

void quick(int v[], int ini, int fim) {
    if (ini < fim) {
        int p = particao(v, ini, fim);
        quick(v, ini, p - 1);
        quick(v, p + 1, fim);
    }
}
```
## fixacao
? Pivô à direita em [3, 7, 1, 5]. Como fica após a primeira partição (Lomuto)?
= 3, 1, 5, 7
> 3 fica; 7 fica; 1 troca com 7: [3, 1, 7, 5]; o pivô 5 troca com 7.
? QuickSort com pivô no primeiro elemento, vetor já ordenado de n elementos. Custo?
- Θ(n)
- Θ(n log n)
* Θ(n²)
- Θ(log n)
> Cada partição elimina só o pivô: n + (n − 1) + … + 1.
{{gen OR}}
## resumo
- Partição: menores à esquerda, maiores à direita, pivô no lugar definitivo.
- Θ(n log n) em média; Θ(n²) quando o pivô é sempre extremo.
- Sempre declare qual pivô e qual partição usou.
## teste
? Depois de uma partição, o que é garantido?
- O vetor está ordenado
* O pivô está na posição final
- As duas partes têm o mesmo tamanho
- Os lados estão ordenados
> Os lados ainda serão tratados.
? Partição do slide (pivô no primeiro) em [4, 6, 2, 8, 1]. Como fica?
= 2, 1, 4, 8, 6
~ i para no 6; f para no 1.
> 6 e 1 trocam: [4, 1, 2, 8, 6]. i passa pelo 2 e para no 8; f passa pelo 8 e para no 2. O pivô troca com v[f] = 2: [2, 1, 4, 8, 6].
? O que a mediana de três evita?
- O uso de recursão
* Que o vetor já ordenado cause o pior caso
- Comparações
- A instabilidade
> O pivô passa a ser um valor intermediário.
? O QuickSort é estável?
- Sim
* Não
- Só com pivô central
- Só com números
> As trocas à distância podem inverter iguais.
## cartoes
Pior caso do QuickSort? :: Θ(n²), quando o pivô é sempre o menor ou o maior do trecho.
O que a partição garante sobre o pivô? :: Que ele está na posição definitiva.
