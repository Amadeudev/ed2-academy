=== rec-arvore | Recorrência e árvore de recursão | 35 | 4:3-38 | P1-2015.2-III, P1-2016.1-III
## objetivos
- Escrever a recorrência de uma função recursiva.
- Resolver uma recorrência por expansão.
- Somar os níveis da árvore de recursão.
## intuicao
Uma tarefa chega à chefe. Ela gasta um tempo organizando e passa **metade** para cada um de dois assistentes. Cada um faz o mesmo com os seus. O tempo total é o que cada nível gasta, somado por todos os níveis.

Uma **recorrência** é essa descrição em matemática: o custo de um problema grande, escrito em função do custo dos menores.
## formal
"Relação de recorrência é uma equação que descreve uma função em termos dela própria" (paráfrase do slide 9). Para um algoritmo recursivo:

T(n) = (número de chamadas) · T(tamanho de cada uma) + (trabalho feito fora das chamadas)

mais o **caso base**, em geral T(1) = constante.

| Algoritmo | Recorrência | Solução |
| --- | --- | --- |
| Pesquisa binária | T(n) = T(n/2) + 1 | Θ(log n) |
| MergeSort | T(n) = 2T(n/2) + n | Θ(n log n) |
| Fatorial | T(n) = T(n − 1) + 1 | Θ(n) |

**Expansão (história completa):** substitua T pela própria definição até enxergar o padrão e descubra em quantos passos chega ao caso base.

**Árvore de recursão:** cada nó guarda o trabalho feito fora das chamadas. Some cada nível e depois some os níveis. Dividindo por 2, são cerca de log₂ n níveis (slide 36).
## visual
Árvore de T(n) = 2T(n/2) + n, com n = 8:

```
nível 0:             8                 soma 8
nível 1:        4         4            soma 8
nível 2:      2   2     2   2          soma 8
nível 3:     1 1 1 1   1 1 1 1         soma 8 (casos base)
```

São log₂ 8 + 1 = 4 níveis de custo 8: 32 = 8 · 3 + 8. Em geral, n log₂ n + n. O MergeSort divide exatamente assim:

{{sim merge v=8, 3, 5, 1}}
## exemplo
**Resolva T(n) = T(n − 1) + n, com T(1) = 1.**

**Passo 1: expanda.**
- T(n) = T(n − 1) + n
- T(n) = T(n − 2) + (n − 1) + n
- T(n) = T(n − 3) + (n − 2) + (n − 1) + n

**Passo 2: padrão.** Depois de k passos: T(n − k) mais a soma dos k últimos números.

**Passo 3: parada.** T(1) aparece quando k = n − 1. Sobra 1 + 2 + 3 + … + n.

**Passo 4: some.** n(n + 1)/2 = **Θ(n²)**.

**Verificação:** T(3) = T(2) + 3 = (1 + 2) + 3 = 6, e 3 · 4 / 2 = 6.

---

**Resolva T(n) = 2T(n/2) + n por expansão** (é o slide 18 da aula 6).

- T(n) = 2T(n/2) + n
- = 2[2T(n/4) + n/2] + n = 4T(n/4) + 2n
- = 8T(n/8) + 3n
- Padrão: 2^k T(n/2^k) + k · n

A parada é n/2^k = 1, ou seja, k = log₂ n. Substituindo: n · T(1) + n log₂ n = **Θ(n log n)**.
## codigo
Como tirar a recorrência de um código:

```c
int busca(int v[], int ini, int fim, int x) {
    if (ini > fim) return -1;              // caso base: constante
    int meio = (ini + fim) / 2;            // constante
    if (v[meio] == x) return meio;
    if (x < v[meio]) return busca(v, ini, meio - 1, x);
    return busca(v, meio + 1, fim, x);
}
```

Há duas chamadas **escritas**, mas só **uma é executada** por vez. Por isso é T(n) = T(n/2) + c, e não 2T(n/2) + c.
## fixacao
? Qual recorrência descreve a função?
```c
void f(int n) {
    if (n <= 1) return;
    f(n / 2);
    f(n / 2);
    x++;
}
```
- T(n) = T(n/2) + 1
* T(n) = 2T(n/2) + 1
- T(n) = 2T(n/2) + n
- T(n) = T(n − 1) + 1
> Duas chamadas com n/2 e trabalho constante fora delas.
? T(1) = 1 e T(n) = T(n/2) + 1. Quanto vale T(16)?
= 5
~ 16, 8, 4, 2, 1.
> Quatro divisões mais o caso base: log₂ 16 + 1 = 5.
{{gen RE}}
## resumo
- Recorrência = chamadas × T(tamanho) + trabalho fora.
- Expansão: substitua, ache o padrão, ache a parada, some.
- Árvore: some o nível e multiplique (ou some) pelos níveis.
## teste
? T(n) = T(n − 1) + 1, T(0) = 0. Solução?
- Θ(log n)
* Θ(n)
- Θ(n²)
- Θ(2ⁿ)
> São n parcelas iguais a 1.
? Na árvore de T(n) = 2T(n/2) + n, qual é a soma de cada nível?
- n/2
* n
- 2n
- log n
> No nível i há 2^i nós de custo n/2^i.
? Quantos níveis tem, aproximadamente, a árvore quando cada chamada divide n por 3?
- n/3
- 3n
* log₃ n
- log₂ n
> É quantas vezes se divide por 3 até chegar a 1.
? T(1) = 1 e T(n) = 2T(n/2) + n. Quanto vale T(4)?
= 12
> T(2) = 2 + 2 = 4; T(4) = 8 + 4 = 12. Pela fórmula: 4 · 2 + 4 = 12.
## cartoes
Como montar a recorrência de um código recursivo? :: Número de chamadas executadas × T(tamanho de cada uma) + trabalho fora das chamadas, mais o caso base.
Solução de T(n) = 2T(n/2) + n? :: Θ(n log n)
Solução de T(n) = T(n−1) + n? :: Θ(n²)
=== rec-mestre | Método mestre | 30 | 4:39-48 | P1-2021.2-III, P1-2024.2-II, P1-2026.1-I
## objetivos
- Identificar a, b e f(n) em uma recorrência.
- Decidir em qual dos três casos ela cai.
- Reconhecer quando o método não se aplica.
## intuicao
Na árvore de recursão há uma disputa entre a **base** (as folhas, que são muitas) e o **topo** (o trabalho fora das chamadas).

- Se as folhas ganham, o custo é o número de folhas.
- Se há empate em todos os níveis, multiplica-se pelo número de níveis, log n.
- Se o topo ganha, o custo é o trabalho da primeira chamada.

O número de folhas é n^(log_b a). O método mestre só compara f(n) com esse valor.
## formal
Vale para T(n) = a·T(n/b) + f(n), com a ≥ 1 e b > 1. Calcule **n^(log_b a)** e compare com f(n):

| Caso | Condição | Resultado |
| --- | --- | --- |
| 1 | f(n) é polinomialmente **menor** | Θ(n^(log_b a)) |
| 2 | f(n) tem a **mesma** ordem | Θ(n^(log_b a) · log n) |
| 3 | f(n) é polinomialmente **maior** e a·f(n/b) ≤ c·f(n), com c < 1 | Θ(f(n)) |

**Forma prática** (slide 42, Levitin), quando f(n) = Θ(n^d):

- a > b^d: Θ(n^(log_b a))
- a = b^d: Θ(n^d log n)
- a < b^d: Θ(n^d)

**Polinomialmente** menor ou maior significa que a diferença é de pelo menos n^ε, para algum ε > 0. Um fator log n não basta. Daí as **lacunas** dos slides 46 a 48: em T(n) = 2T(n/2) + n log n, f é maior que n, mas só por um log. Os três casos não cobrem essa recorrência.
## visual
| Recorrência | a | b | n^(log_b a) | f(n) | Quem ganha | Resultado |
| --- | --- | --- | --- | --- | --- | --- |
| 4T(n/2) + n | 4 | 2 | n² | n | folhas | Θ(n²) |
| T(2n/3) + 1 | 1 | 3/2 | n⁰ = 1 | 1 | empate | Θ(log n) |
| 9T(n/3) + n³ | 9 | 3 | n² | n³ | topo | Θ(n³) |

São os três exemplos dos slides 43 a 45.
## exemplo
**T(n) = 9T(n/3) + n³**

**Passo 1.** a = 9, b = 3, f(n) = n³.

**Passo 2.** log₃ 9 = 2, então as folhas custam n².

**Passo 3.** n³ é polinomialmente maior que n² (ε = 1): candidato ao caso 3.

**Passo 4: condição de regularidade.** a·f(n/b) = 9 · (n/3)³ = 9n³/27 = n³/3. É ≤ c·n³ com c = 1/3 < 1. Vale.

**Resposta:** Θ(n³).

---

**T(n) = 2T(n/4) + √n**

a = 2, b = 4: log₄ 2 = 1/2, então n^(1/2) = √n. Empate com f(n): caso 2. **Θ(√n log n)**.
## codigo
Roteiro para a prova:

```
1. A recorrência tem a forma aT(n/b) + f(n)?  Se for T(n-1), pare: use expansão.
2. Calcule log_b(a).
3. Compare f(n) com n^(log_b a).
4. Caso 3: verifique a regularidade.
5. A diferença é só um fator log?  Então o método não se aplica (lacuna).
```
## fixacao
? T(n) = 8T(n/2) + n². Resultado?
* Θ(n³)
- Θ(n² log n)
- Θ(n²)
- Θ(n log n)
~ Quanto é log₂ 8?
> log₂ 8 = 3: folhas n³ contra n². Caso 1.
? T(n) = 3T(n/3) + n. Resultado?
- Θ(n)
* Θ(n log n)
- Θ(n²)
- Θ(log n)
> log₃ 3 = 1: empate com n. Caso 2.
{{gen RE}}
## resumo
- Compare f(n) com n^(log_b a): menor, igual ou maior.
- Empate acrescenta um log n.
- T(n − 1) e diferenças de um fator log ficam fora do método.
## teste
? Em T(n) = 7T(n/2) + n², quem domina?
* As folhas, porque log₂ 7 ≈ 2,81
- O topo, porque n² é grande
- Empate
- O método não se aplica
> n^2,81 é polinomialmente maior que n²: caso 1.
? T(n) = T(n/2) + n. Resultado?
- Θ(log n)
* Θ(n)
- Θ(n log n)
- Θ(1)
> Folhas: n⁰ = 1. f(n) = n é maior, e a regularidade vale (n/2 ≤ c·n). Caso 3.
? O método mestre resolve T(n) = 2T(n/2) + n log n?
- Sim, caso 2
- Sim, caso 3
* Não com os três casos da aula
- Sim, caso 1
> n log n é maior que n só por um fator log: lacuna entre os casos 2 e 3. É o exemplo do slide 48.
? O método mestre se aplica a T(n) = T(n − 1) + n?
- Sim, com b = 1
* Não: o problema é reduzido por subtração, não por divisão
- Sim, caso 3
- Sim, caso 2
> É preciso b > 1. Use expansão.
## cartoes
Com que valor se compara f(n) no método mestre? :: n^(log_b a), o custo das folhas.
Caso 2 do método mestre? :: Empate: Θ(n^(log_b a) · log n).
Quando o método mestre não serve? :: Quando não tem a forma aT(n/b) + f(n), quando a diferença é só um fator log, ou quando a regularidade falha no caso 3.
