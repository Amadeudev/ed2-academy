=== heap-estrutura | Heap e fila de prioridade | 30 | 7:3-16 | P1-2025.1-III
## objetivos
- Ler um vetor como uma árvore.
- Verificar se um vetor é MaxHeap ou MinHeap.
- Executar a descida (Max-Heapify).
## intuicao
Em um pronto-socorro, quem é atendido primeiro não é quem chegou antes, e sim quem está mais grave. Isso é uma **fila de prioridade**. Não é preciso manter todos ordenados: basta saber sempre quem é o **primeiro**.

O heap faz isso: cada chefe é maior que seus subordinados diretos. O maior de todos está no topo, mas primos não têm ordem entre si.
## formal
Um **heap** é uma árvore binária completa, preenchida da esquerda para a direita, guardada em um vetor.

| | Vetor começando em 1 (slides) | Vetor começando em 0 (C, Java) |
| --- | --- | --- |
| Pai de i | ⌊i/2⌋ | ⌊(i − 1)/2⌋ |
| Filho esquerdo | 2i | 2i + 1 |
| Filho direito | 2i + 1 | 2i + 2 |

- **MaxHeap**: cada nó é maior ou igual aos filhos. A raiz é o maior.
- **MinHeap**: cada nó é menor ou igual aos filhos. A raiz é o menor.

A altura é ⌊log₂ n⌋. Inserir, retirar e alterar custam O(log n), porque percorrem um caminho da árvore. Construir custa O(n) (slide 7).

**Descer (Max-Heapify):** compare o nó com os filhos; se o **maior filho** for maior que ele, troque e continue a partir da nova posição.
## visual
{{sim heap v=16, 2, 34, 1, 52, 11, 4}}
## exemplo
**[14, 3, 5, 1, 8, 2] é um MaxHeap?** (P1-2015.2-I)

Com índices a partir de 0, confira cada pai:

- 14 tem filhos 3 e 5: certo.
- 3 (índice 1) tem filhos nos índices 3 e 4: 1 e **8**. 8 > 3: **errado**.

Não é um heap. Uma falha basta para responder.

**Conserte:** desça o 3. Ele troca com o 8 e o vetor vira [14, 8, 5, 1, 3, 2]. Agora sim.
## codigo
```c
void desce(int v[], int i, int n) {           // MaxHeap, índices a partir de 0
    int maior = i, e = 2 * i + 1, d = 2 * i + 2;
    if (e < n && v[e] > v[maior]) maior = e;
    if (d < n && v[d] > v[maior]) maior = d;
    if (maior != i) {
        int t = v[i]; v[i] = v[maior]; v[maior] = t;
        desce(v, maior, n);
    }
}
```
## fixacao
? [20, 15, 18, 7, 9, 10] é um MaxHeap?
* Sim
- Não, por causa do 15
- Não, por causa do 18
- Não, por causa do 10
> 20 ≥ 15, 18; 15 ≥ 7, 9; 18 ≥ 10.
? No MaxHeap [9, 6, 8, 4, 3, 7], qual é o pai do 7?
= 8
> Índice 5: pai no índice 2, que guarda 8.
{{gen HS}}
## resumo
- Heap = árvore completa em vetor + regra entre pai e filhos.
- Só a raiz tem posição garantida.
- Descer troca com o **maior** filho (ou com o menor, no MinHeap).
## teste
? Em um MaxHeap com chaves distintas, onde pode estar a menor chave?
- Na raiz
- Sempre na última posição
* Em alguma folha
- No filho esquerdo da raiz, sempre
> Se tivesse filho, seria maior que ele, o que contradiz ser a menor.
? Índices a partir de 0. Quais são os filhos do nó 4? (dois números)
= 9, 10
> 2 · 4 + 1 e 2 · 4 + 2.
? Desça a raiz de [2, 9, 7, 5, 8] para formar um MaxHeap. Qual é o resultado?
= 9, 8, 7, 5, 2
> 2 troca com 9; depois com 8, o maior filho.
## cartoes
Filhos do índice i em um heap com base 0? :: 2i + 1 e 2i + 2.
Em um MaxHeap, com qual filho o nó troca ao descer? :: Com o maior deles.
=== heap-sort | Construção e HeapSort | 30 | 7:14-22 | P1-2017.1-V, P1-2023.2-IV, P1-2025.2-IV
## objetivos
- Construir o heap de baixo para cima.
- Executar o HeapSort crescente e decrescente.
- Justificar o custo O(n log n).
## intuicao
Com o maior sempre no topo, ordenar é fácil: tire o do topo e guarde no **fim** do vetor. O heap encolhe uma posição, corrige-se, e o novo topo é o segundo maior. Repita.
## formal
**Etapa 1: construir.** Do último pai (índice ⌊n/2⌋ − 1, com base 0) até a raiz, desça cada nó. As folhas já são heaps de um elemento. Custo: O(n).

**Etapa 2: ordenar.** Repita n − 1 vezes: troque a raiz com o último do heap, diminua o heap em 1, desça a nova raiz. Custo: n descidas de O(log n).

Total: **O(n log n)** para qualquer entrada, sem memória extra. **Não é estável**.

| Quero | Uso |
| --- | --- |
| ordem crescente | **MaxHeap** |
| ordem decrescente | **MinHeap** |

Parece invertido, mas faz sentido: quem sai do topo vai para o fim.
## visual
A P1-2017.1-V: MinHeap e ordem decrescente.

{{sim heap v=6, 17, 2, 19, 1, 9, 10|tipo=min}}
## exemplo
**Construa o MaxHeap de [6, 2, 4, 7, 1, 3, 8, 5]** (P1-2015.2-IV).

Último pai: 8/2 − 1 = índice 3.

1. Índice 3 (valor 7), filho 5: certo.
2. Índice 2 (valor 4), filhos 3 e 8: troca com 8 → [6, 2, **8**, 7, 1, 3, **4**, 5].
3. Índice 1 (valor 2), filhos 7 e 1: troca com 7 → [6, **7**, 8, **2**, 1, 3, 4, 5]. No índice 3, o 2 tem filho 5: troca → [6, 7, 8, **5**, 1, 3, 4, **2**].
4. Índice 0 (valor 6), filhos 7 e 8: troca com 8 → [**8**, 7, **6**, 5, 1, 3, 4, 2]. No índice 2, o 6 tem filhos 3 e 4: certo.

**MaxHeap: [8, 7, 6, 5, 1, 3, 4, 2].**

**Primeira retirada:** 8 troca com 2 → [2, 7, 6, 5, 1, 3, 4 | 8]. Desce o 2: troca com 7, depois com 5 → **[7, 5, 6, 2, 1, 3, 4 | 8]**.
## codigo
```c
void heapsort(int v[], int n) {
    for (int i = n / 2 - 1; i >= 0; i--)     // construção
        desce(v, i, n);
    for (int fim = n - 1; fim > 0; fim--) {
        int t = v[0]; v[0] = v[fim]; v[fim] = t;
        desce(v, 0, fim);                    // heap com "fim" elementos
    }
}
```
## fixacao
? Construa o MaxHeap de [3, 9, 2, 1, 4]. Qual é o resultado?
= 9, 4, 2, 1, 3
> Índice 1 (9) está certo. Índice 0: 3 troca com 9, depois com 4.
? Para ordem decrescente, uso qual heap?
- MaxHeap
* MinHeap
- Qualquer um
- Nenhum
> O menor sai primeiro e vai para o fim.
{{gen HS}}
## resumo
- Construção de baixo para cima, começando no último pai: O(n).
- Troca raiz com último, encolhe, desce: n − 1 vezes.
- O(n log n) garantido, in-place, instável.
## teste
? O MaxHeap [9, 6, 8, 4, 3, 7, 2, 2, 1] perde a raiz. Como fica o heap com 8 elementos?
= 8, 6, 7, 4, 3, 1, 2, 2
~ O 1 vai para a raiz e desce.
> 1 troca com 8, depois com 7. É a P1-2025.1-III.
? Por que construir de baixo para cima?
- É mais fácil de programar
* Quando um nó desce, as subárvores dele já são heaps
- Porque o vetor está ordenado
- Para ser estável
> A descida só funciona se os filhos já respeitam a regra.
? Qual ordenação garante O(n log n) no pior caso sem vetor auxiliar?
- MergeSort
- QuickSort
* HeapSort
- Inserção
> O Merge usa auxiliar; o Quick tem pior caso O(n²).
## cartoes
Ordem crescente usa MaxHeap ou MinHeap? :: MaxHeap: o maior sai do topo e vai para o fim.
Por qual índice começa a construção do heap (base 0)? :: Pelo último pai: ⌊n/2⌋ − 1.
Custo de construir um heap? :: O(n).
