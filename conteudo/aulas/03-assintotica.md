=== ass-notacao | O, Ω e Θ | 30 | 2:32-51 | P1-2020.2-V, P1-2015.1-I
## objetivos
- Entender O, Ω e Θ como limites por cima, por baixo e pelos dois lados.
- Provar que uma função é O de outra, achando as constantes.
- Usar limites para comparar funções.
## intuicao
"Chego em **no máximo** uma hora" é um limite superior. "Levo **pelo menos** vinte minutos" é um limite inferior. Se você puder dizer "levo entre 40 e 60 minutos", tem um limite dos dois lados, muito mais informativo.

- **O** é o teto: cresce **no máximo** assim.
- **Ω** é o piso: cresce **pelo menos** assim.
- **Θ** é teto e piso ao mesmo tempo: cresce **exatamente** nessa ordem.

As três ignoram constantes e termos pequenos, porque só interessa o que acontece quando n é grande.
## formal
**Dominação assintótica** (slide 33): f(n) domina g(n) se existem constantes positivas c e m tais que, para todo n ≥ m, |g(n)| ≤ c · |f(n)|.

- **g(n) = O(f(n))** se existem c e m com g(n) ≤ c · f(n) para todo n ≥ m.
- **g(n) = Ω(f(n))** se existem c e m com g(n) ≥ c · f(n) para todo n ≥ m.
- **g(n) = Θ(f(n))** se existem c₁, c₂ e m com c₁f(n) ≤ g(n) ≤ c₂f(n) para todo n ≥ m. Equivale a ser O(f(n)) e Ω(f(n)) ao mesmo tempo.

**Usando limites** (slides 49 a 51): calcule o limite de t(n)/g(n) com n indo ao infinito.

| Limite | Conclusão |
| --- | --- |
| 0 | t cresce menos que g |
| constante maior que 0 | mesma ordem: t = Θ(g) |
| ∞ | t cresce mais que g |

:::slide
O slide 45 da aula 2 escreve a definição equivalente como "g(n) = O(n) e g(n) = Ω(f(n))". O primeiro deve ser O(f(n)): os dois lados comparam com a mesma f.
:::
## visual
g(n) = (n + 1)² comparada com 4n² e n². A partir de n = 1, ela fica presa entre as duas:

| n | n² | (n + 1)² | 4n² |
| --- | --- | --- | --- |
| 1 | 1 | 4 | 4 |
| 2 | 4 | 9 | 16 |
| 5 | 25 | 36 | 100 |
| 10 | 100 | 121 | 400 |

Com c₁ = 1, c₂ = 4 e m = 1, está provado que (n + 1)² = Θ(n²).
## exemplo
**Mostre que 3n³ + 2n² + n é O(n³)** (slide 40).

**Passo 1.** Quero c e m com 3n³ + 2n² + n ≤ c · n³.

**Passo 2.** Para n ≥ 1, vale 2n² ≤ 2n³ e n ≤ n³.

**Passo 3.** Então 3n³ + 2n² + n ≤ 3n³ + 2n³ + n³ = 6n³.

**Conclusão:** c = 6 e m = 1. Outras escolhas também servem; basta exibir uma.

**Mostre que (1/2)n(n − 1) = Θ(n²) por limite** (slide 51): dividindo por n², sobra (1/2)(1 − 1/n), que tende a 1/2. Constante positiva: mesma ordem.
## codigo
Não há algoritmo novo. O que se faz na prova é seguir este roteiro:

```
1. Escreva a inequação da definição pedida (O, Ω ou Θ).
2. Troque os termos menores por versões do termo dominante.
3. Leia a constante c que apareceu.
4. Diga a partir de que m a troca vale.
5. Confira com um valor de n.
```
## fixacao
? T(n) = 5n² + 3n + 10 é:
- O(n)
* Θ(n²)
- Ω(n³)
- Θ(n² + n)
> O termo dominante é n². Por convenção não se escrevem termos menores dentro da notação.
? n = O(n²) é verdadeiro?
* Sim: O é só um teto, e pode ser folgado
- Não: teria de ser Θ(n²)
- Não: n é menor que n²
- Só para n par
> n ≤ 1 · n² para n ≥ 1. É verdade, mas pouco informativo.
? 3^(2n) = O(3^n)?
- Sim, porque a base é a mesma
* Não, porque 3^(2n) = 9^n
- Sim, com c = 2
- Só se n for pequeno
> 9^n / 3^n = 3^n, que não é limitado por constante. Já caiu na P1-2015.2.
{{gen AC}}
## resumo
- O: teto. Ω: piso. Θ: os dois.
- Constantes e termos menores somem; o termo dominante fica.
- Para provar, exiba c e m; para comparar, calcule o limite da razão.
## teste
? T(n) = (1/2)n² + 5n. Qual afirmação é **falsa**?
- T(n) = Ω(n)
* T(n) = O(n)
- T(n) = Θ(n²)
- T(n) = O(n³)
> n² não cabe embaixo de c · n quando n cresce. É a P1-2020.2-V.
? O limite de t(n)/g(n) é 0. Então:
* t cresce menos que g
- t cresce mais que g
- têm a mesma ordem
- nada se conclui
> O denominador ficou infinitamente maior.
? Para mostrar que 2n + 7 = O(n), qual par de constantes funciona?
- c = 2, m = 1
* c = 3, m = 7
- c = 1, m = 100
- c = 2, m = 1000
> 2n + 7 ≤ 3n equivale a n ≥ 7. Com c = 2 nunca vale, porque sobra o 7.
? Se g(n) = O(f(n)) e g(n) = Ω(f(n)), então:
- g(n) = f(n)
* g(n) = Θ(f(n))
- f(n) = 0
- g cresce mais que f
> É a definição equivalente de Θ.
## cartoes
O que diz g(n) = O(f(n))? :: Existem c e m com g(n) ≤ c·f(n) para todo n ≥ m. É um teto.
O que diz Θ? :: Teto e piso ao mesmo tempo: c₁f(n) ≤ g(n) ≤ c₂f(n).
O limite de t/g deu uma constante positiva. O que concluir? :: t = Θ(g): mesma ordem.
=== ass-classes | Classes de complexidade | 25 | 3:7-27 | P1-2020.1-I
## objetivos
- Reconhecer as classes de O(1) a O(n!).
- Prever o que acontece com o custo quando n dobra.
- Diferenciar algoritmos polinomiais e exponenciais.
## intuicao
Classes de complexidade são como meios de transporte. A pé e de carro, a diferença em um quarteirão é pequena. Em mil quilômetros, é enorme. O n é a distância: para n pequeno quase tudo serve; para n grande, a classe decide.
## formal
| Classe | Nome | Quando n dobra | Aparece em |
| --- | --- | --- | --- |
| O(1) | constante | nada muda | acesso a `v[i]` |
| O(log n) | logarítmica | soma 1 passo | pesquisa binária |
| O(n) | linear | dobra | busca sequencial |
| O(n log n) | n log n | pouco mais que dobra | MergeSort, HeapSort |
| O(n²) | quadrática | × 4 | seleção, inserção |
| O(n³) | cúbica | × 8 | Floyd-Warshall |
| O(2ⁿ) | exponencial | eleva ao quadrado | força bruta em subconjuntos |
| O(n!) | fatorial | explode | testar todas as ordens |

Um algoritmo é **polinomial** se o custo é O(n^k) para alguma constante k, e **exponencial** se cresce como cⁿ, com c > 1. Os slides 22 a 27 usam o **caixeiro viajante**: visitar n cidades testando todas as rotas exige (n − 1)! caminhos.

:::complementar
Três questões antigas pedem para dizer se um problema é polinomial ou **NP**. O termo não aparece no texto dos slides. A ideia: em **P** estão os problemas resolvidos em tempo polinomial; em **NP**, aqueles cuja solução pode ser *conferida* em tempo polinomial. Todo problema de P está em NP. Se P = NP é uma pergunta em aberto. Confirme com o professor o que ele espera.
:::
## visual
Com um milhão de operações por segundo:

| n | n | n log n | n² | 2ⁿ |
| --- | --- | --- | --- | --- |
| 20 | 0,00002 s | 0,00009 s | 0,0004 s | 1 s |
| 40 | 0,00004 s | 0,0002 s | 0,0016 s | 12,7 dias |
| 60 | 0,00006 s | 0,00035 s | 0,0036 s | cerca de 36.500 anos |
## exemplo
**Um algoritmo Θ(n²) leva 3 segundos para n = 1.000. Quanto leva, aproximadamente, para n = 4.000?**

**Passo 1.** A entrada cresceu 4 vezes.

**Passo 2.** O custo é quadrático: 4² = 16 vezes maior.

**Passo 3.** 3 × 16 = **48 segundos**.

Se fosse Θ(n), seriam 12 segundos. Se fosse Θ(n³), 192.
## codigo
```c
int primeiro(int v[]) { return v[0]; }                 // O(1)

for (i = 1; i < n; i *= 2) x++;                        // O(log n)

for (i = 0; i < n; i++)                                // O(n²)
    for (j = 0; j < n; j++) x++;

int fib(int n) { return n < 3 ? 1 : fib(n-1) + fib(n-2); }  // exponencial
```
## fixacao
? Um algoritmo cúbico leva 1 segundo com n = 100. Quantos segundos leva, aproximadamente, com n = 200?
= 8
> Dobrar n multiplica por 2³ = 8.
? Coloque na ordem crescente de crescimento: qual sequência está correta?
- n, log n, n², 2ⁿ
* log n, n, n log n, n²
- 1, n, log n, n²
- n², n³, n log n, 2ⁿ
> log n < n < n log n < n².
{{gen AC}}
## resumo
- 1 < log n < n < n log n < n² < n³ < 2ⁿ < n!.
- Dobrar n: linear dobra, quadrático × 4, cúbico × 8.
- Exponencial só serve para entradas muito pequenas.
## teste
? Qual destes algoritmos é exponencial?
- O(n^10)
* O(2ⁿ)
- O(n log n)
- O(1000 n³)
> n^10 é enorme, mas é polinomial: o expoente é constante.
? Algoritmos com custos f(n) = 3g(n) estão em classes diferentes?
- Sim, um é três vezes mais lento
* Não, diferem só por uma constante
- Só se n for par
- Depende da linguagem
> O(f) = O(g). É o exemplo do slide 8 da aula 3.
? A pesquisa binária passa de 1 milhão para 2 milhões de elementos. O número de passos:
- Dobra
- Quadruplica
* Aumenta em cerca de 1
- Não muda
> log(2n) = log n + 1.
## cartoes
Θ(n²): n triplicou. O custo multiplica por quanto? :: 9
Ordene: n!, n log n, 2ⁿ, log n, n² :: log n < n log n < n² < 2ⁿ < n!
