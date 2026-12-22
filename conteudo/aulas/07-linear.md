=== lin-counting | Counting Sort | 25 | 8:3-18 | P1-2018.2-IV, P1-2025.2-V
## objetivos
- Entender como ordenar sem comparar.
- Montar os vetores C e B no papel.
- Explicar a estabilidade.
## intuicao
Uma professora quer pôr 40 provas em ordem de nota, de 0 a 10. Ela conta: 2 notas zero, 3 notas um, 5 notas dois… Com isso já sabe que as notas dois ocupam as posições 6 a 10. Não foi preciso comparar uma prova com outra.
## formal
Pressupõe inteiros de 0 a k. Usa C, com uma casa por valor, e B, a saída.

1. C[i] = 0 para todo i.
2. Para cada elemento x: C[x]++. Agora C[i] é a **quantidade** de iguais a i.
3. Para i de 1 a k: C[i] = C[i] + C[i − 1]. Agora C[i] é a quantidade de elementos **menores ou iguais** a i.
4. Do último ao primeiro elemento x: B[C[x]] = x; C[x]−−.

Custo: **O(n + k)**. Se k = O(n), é linear. **Estável**, porque o passo 4 vai de trás para a frente.

:::aprofundamento
Toda ordenação que só compara elementos precisa de Ω(n log n) comparações no pior caso. O Counting Sort não contradiz isso: ele não compara, usa o valor como índice.
:::
## visual
O exemplo dos slides 12 a 16:

{{sim counting v=2, 5, 3, 0, 2, 3, 0, 3}}
## exemplo
**Ordene [6, 0, 2, 2, 4, 1]** (P1-2018.2-IV). k = 6.

| i | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Contagem | 1 | 1 | 2 | 0 | 1 | 0 | 1 |
| Acumulado | 1 | 2 | 4 | 4 | 5 | 5 | 6 |

De trás para a frente: 1 → B[2]; 4 → B[5]; 2 → B[4] (C[2] cai para 3); 2 → B[3]; 0 → B[1]; 6 → B[6].

**B = [0, 1, 2, 2, 4, 6].** O segundo 2 do vetor original ficou depois do primeiro: estável.
## codigo
```c
void counting(int A[], int B[], int n, int k) {   // B e as posições vão de 1 a n
    int C[k + 1];
    for (int i = 0; i <= k; i++) C[i] = 0;
    for (int j = 1; j <= n; j++) C[A[j]]++;
    for (int i = 1; i <= k; i++) C[i] += C[i - 1];
    for (int j = n; j >= 1; j--) {
        B[C[A[j]]] = A[j];
        C[A[j]]--;
    }
}
```

:::slide
No slide 12, o laço da soma acumulada aparece como "for i ← 2 to k". Com valores a partir de 0, ele precisa começar em **1**, ou a contagem do zero não entra.
:::
## fixacao
? [3, 1, 3, 0]. Qual é C depois de acumular? (valores de 0 a 3)
= 1, 2, 2, 4
> Contagem 1, 1, 0, 2; acumulado 1, 2, 2, 4.
? Quando o Counting Sort é uma má escolha?
- Quando há repetidos
* Quando k é muito maior que n
- Quando n é grande
- Quando o vetor está ordenado
> Ordenar 10 números que vão até 1 bilhão exigiria um vetor C gigante.
{{gen OL}}
## resumo
- Conte, acumule, distribua de trás para a frente.
- O(n + k), estável, não compara elementos.
- Precisa de inteiros em faixa limitada e de memória para B e C.
## teste
? Depois do acumulado, C[5] = 7. O que significa?
- Há 7 elementos iguais a 5
* Há 7 elementos menores ou iguais a 5
- O 5 aparece na posição 7 do vetor original
- Faltam 7 elementos
> E o último 5 vai para a posição 7 de B.
? O Counting Sort faz quantas comparações entre elementos do vetor?
= 0
> Várias provas têm a afirmativa falsa "realiza n comparações".
? Se o passo final percorrer do primeiro ao último, o que se perde?
- A ordenação
* A estabilidade
- Um elemento
- Nada
> Os iguais saem em ordem invertida.
## cartoes
Custo do Counting Sort? :: O(n + k), com k = maior valor.
O que C[i] guarda depois de acumular? :: Quantos elementos são menores ou iguais a i.
=== lin-radix | Radix Sort e Bucket Sort | 25 | 8:19-38 | P1-2016.1-V, P1-2017.2-VII
## objetivos
- Executar o Radix Sort dígito a dígito.
- Explicar por que o método interno precisa ser estável.
- Entender a ideia do Bucket Sort.
## intuicao
Para organizar cartões com códigos de três dígitos, faça dez montes pelo **último** dígito e recolha em ordem. Depois, dez montes pelo do meio. Depois pelo primeiro. No fim está tudo ordenado, desde que ninguém embaralhe os cartões dentro de um monte.
## formal
**Radix Sort:** para cada posição, do dígito **menos** significativo ao mais significativo, ordene por aquele dígito com um método **estável**.

- d dígitos, valores de 0 a k em cada um, Counting Sort por dentro: **Θ(d(n + k))**. Com d constante e k = O(n), é O(n).
- Se o método interno não for estável, a passada das dezenas destrói o que a das unidades arrumou.

**Bucket Sort:** supõe valores **uniformemente** distribuídos em [0, 1). Crie n baldes, ponha A[i] no balde ⌊n · A[i]⌋, ordene cada balde e concatene. Esperado O(n); se tudo cair em um balde, O(n²).
## visual
{{sim radix v=329, 457, 657, 839, 436, 720, 355}}

{{sim bucket}}
## exemplo
**[355, 292, 245, 134, 127, 713, 543]** (P1-2016.1-V).

| Passada | Vetor |
| --- | --- |
| unidades | 292, 713, 543, 134, 355, 245, 127 |
| dezenas | 713, 127, 134, 543, 245, 355, 292 |
| centenas | 127, 134, 245, 292, 355, 543, 713 |

Repare em 543 e 245 na segunda linha: os dois têm dezena 4. Eles mantêm a ordem da linha de cima (543 antes de 245). É a estabilidade trabalhando.

A questão pede um método diferente para cada dígito. O estado depois de cada passada é o mesmo com qualquer método **estável**. QuickSort e Shellsort não são estáveis: ao usá-los no último dígito, aponte o risco.
## codigo
```
RADIX-SORT(A, d)
  para i de 1 até d                      // 1 = menos significativo
      ordene A pelo dígito i com um método ESTÁVEL

BUCKET-SORT(A)
  n = tamanho de A
  para i de 1 até n
      insira A[i] na lista B[⌊n * A[i]⌋]
  para i de 0 até n-1
      ordene a lista B[i] por inserção
  concatene B[0], B[1], ..., B[n-1]
```
## fixacao
? Radix em [42, 31, 12, 21]. Como fica após a passada das unidades?
= 31, 21, 42, 12
> Dígito 1: 31, 21. Dígito 2: 42, 12. A ordem de chegada se mantém.
? Bucket Sort com n = 10. Em qual balde fica 0,37?
= 3
> ⌊10 × 0,37⌋ = 3.
{{gen OL}}
## resumo
- Radix: do dígito menos para o mais significativo, com método estável.
- Bucket: distribua em baldes, ordene cada um, concatene.
- "Tempo linear" sempre depende de uma hipótese sobre os dados.
## teste
? O Radix Sort funciona se a seleção ordenar cada dígito?
- Sim, sempre
* Não há garantia, porque a seleção é instável
- Só com dois dígitos
- Só em ordem decrescente
> A passada seguinte pode desfazer a anterior.
? Quantas passadas o Radix faz para [7, 1203, 45]?
= 4
> O maior número tem 4 dígitos.
? O pior caso do Bucket Sort acontece quando:
- Os valores são uniformes
* Todos caem no mesmo balde
- n é par
- Há baldes vazios
> Sobra uma inserção em n elementos: O(n²).
## cartoes
Por qual dígito o Radix Sort começa? :: Pelo menos significativo (unidades).
Que propriedade o método interno do Radix precisa ter? :: Estabilidade.
Hipótese do Bucket Sort? :: Valores uniformemente distribuídos em [0, 1).
