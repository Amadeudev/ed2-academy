=== pre-codigo | Ler código e contar passos | 20 | 1:13-17 |
## objetivos
- Entender o que é um algoritmo e por que se estuda o custo dele.
- Ler laços `for` e `while` escritos em C e dizer quantas vezes cada linha executa.
- Reconhecer a diferença entre laços em sequência e laços um dentro do outro.
## intuicao
Um **algoritmo** é uma receita: uma sequência de passos sem ambiguidade que leva de uma entrada a uma saída. Duas receitas podem fazer o mesmo bolo, uma em vinte minutos e outra em três horas. ED2 estuda como comparar receitas **antes** de cozinhar.

Imagine entregar um panfleto em cada apartamento de um prédio com 4 andares e 3 apartamentos por andar. Para cada andar você bate em 3 portas. São 4 vezes 3, ou seja, 12 portas. Um laço dentro do outro funciona assim: o de dentro recomeça a cada volta do de fora.
## formal
Nos slides, um algoritmo é descrito em linguagem natural, em pseudocódigo ou em uma linguagem de programação. As provas misturam pseudocódigo, C e Java. Você precisa ler estas três formas:

- **`for (início; condição; passo)`**: o início roda uma vez; a condição é testada antes de cada volta; o passo roda no fim de cada volta.
- **Vetor `v[i]`**: o elemento guardado na posição `i`. Em C e Java, a primeira posição é 0. Em muitos pseudocódigos do livro, a primeira é 1.
- **Função**: um bloco com nome, que recebe valores e pode devolver um resultado.
## visual
Acompanhe uma ordenação simples. Não tente decorar o algoritmo: só observe o laço de fora (cada passada) e o de dentro (cada comparação).

{{sim bolha v=5, 1, 4, 2}}
## exemplo
Quantas vezes `cont++` executa?

```c
int cont = 0;
for (int i = 0; i < 4; i++)
    for (int j = 0; j < 3; j++)
        cont++;
```

**Passo 1.** O laço de fora: `i` vale 0, 1, 2, 3. São 4 voltas.

**Passo 2.** Em uma volta de fora, `j` vale 0, 1, 2. São 3 execuções.

**Passo 3.** O de dentro recomeça a cada volta: 4 × 3 = **12**.

**Como conferir:** faça uma tabela com `i` nas linhas e `j` nas colunas. Cada célula é uma execução.
## codigo
Compare os dois trechos. O primeiro soma; o segundo multiplica.

```c
// Em sequência: n + n voltas
for (int i = 0; i < n; i++) a++;
for (int j = 0; j < n; j++) b++;

// Aninhados: n * n voltas
for (int i = 0; i < n; i++)
    for (int j = 0; j < n; j++)
        c++;
```
## fixacao
? Quantas vezes `x++` executa?
```c
for (int i = 2; i < 10; i++)
    x++;
```
= 8
~ Liste os valores de i. O 10 entra?
> i vale 2, 3, …, 9. Em geral, de a até b−1 são b − a voltas: 10 − 2 = 8.
? Quantas vezes `x++` executa?
```c
for (int i = 1; i <= 16; i = i * 2)
    x++;
```
= 5
~ Escreva os valores de i, um por um.
> i vale 1, 2, 4, 8, 16. São 5 voltas. Quando o passo multiplica, o número de voltas cresce muito devagar.
{{gen AC}}
## resumo
- Laços **em sequência** somam; laços **aninhados** multiplicam.
- De `a` até `b − 1`, com passo 1, são `b − a` voltas.
- Passo que multiplica ou divide faz poucas voltas, mesmo com n grande.
## teste
? Quantas vezes `x++` executa?
```c
for (int i = 0; i < 5; i++) x++;
for (int j = 0; j < 7; j++) x++;
```
= 12
> Estão em sequência: 5 + 7 = 12.
? E neste caso, com um laço dentro do outro?
```c
for (int i = 0; i < 5; i++)
    for (int j = 0; j < 7; j++)
        x++;
```
= 35
> Aninhados: 5 × 7 = 35.
? Em C, qual é o índice do último elemento de um vetor com n elementos?
- n
* n − 1
- 1
- n + 1
> A contagem começa em 0, então o último é n − 1.
? O que acontece com `for (int i = 0; i < 10; i = i * 2)`?
- Executa 4 voltas
- Executa 10 voltas
* Nunca termina
- Não executa nenhuma vez
> 0 × 2 = 0: i nunca sai do zero. Algumas provas antigas têm esse defeito de digitação.
## cartoes
Laços em sequência: somo ou multiplico as voltas? :: Somo. Só multiplico quando um está dentro do outro.
Quantas voltas faz `for (i = a; i < b; i++)`? :: b − a voltas (se b > a).
=== pre-log | Potências, logaritmos e crescimento | 25 | outros/fundamentos_matematicos |
## objetivos
- Entender o logaritmo como uma pergunta, não como uma fórmula.
- Usar as propriedades de potência e logaritmo que aparecem nas provas.
- Comparar o crescimento de n, n² e 2ⁿ.
## intuicao
Procurar um nome em uma lista telefônica de 1.000 páginas abrindo sempre no meio e descartando metade leva cerca de 10 aberturas: 1000, 500, 250, 125, 63, 32, 16, 8, 4, 2, 1. O **logaritmo na base 2** é essa contagem: *quantas vezes posso dividir por 2 até chegar a 1?*

A potência faz o caminho contrário: *se eu dobrar 10 vezes, aonde chego?* A 1.024.
## formal
O material do professor define logaritmo assim: log_b(n) = x quando b^x = n. As propriedades que ele lista:

| Propriedade | Exemplo com base 2 |
| --- | --- |
| log(n · m) = log n + log m | log(8 · 4) = 3 + 2 = 5 |
| log(n / m) = log n − log m | log(32 / 4) = 5 − 2 = 3 |
| log(n^x) = x · log n | log(8²) = 2 · 3 = 6 |
| log_b n = log_a n / log_a b | troca de base |
| a^(log_b n) = n^(log_b a) | 4^(log_2 n) = n² |

A última é a que transforma "número de folhas da árvore de recursão" em uma potência de n. Ela volta na aula de método mestre.

:::complementar
Potências de mesma base: b^x · b^y = b^(x+y) e (b^x)^y = b^(x·y). Cuidado: 2^(2n) **não** é 2 · 2^n. É (2^n)², que cresce muito mais.
:::
## visual
Quantas voltas ou passos cada função pede:

| n | log₂ n | n | n log₂ n | n² | 2ⁿ |
| --- | --- | --- | --- | --- | --- |
| 8 | 3 | 8 | 24 | 64 | 256 |
| 16 | 4 | 16 | 64 | 256 | 65.536 |
| 32 | 5 | 32 | 160 | 1.024 | cerca de 4,3 bilhões |
| 1.024 | 10 | 1.024 | 10.240 | cerca de 1 milhão | número com 309 dígitos |

Quando n dobra, log n só aumenta 1; n² quadruplica; 2ⁿ é elevado ao quadrado.
## exemplo
**Simplifique log₂(4ⁿ).**

**Passo 1.** Escreva 4 como potência de 2: 4 = 2².

**Passo 2.** 4ⁿ = (2²)ⁿ = 2^(2n).

**Passo 3.** A pergunta "2 elevado a quanto dá 2^(2n)?" responde sozinha: **2n**.

**Conferindo com n = 3:** 4³ = 64 = 2⁶, e 2 · 3 = 6.
## codigo
O laço que divide por 2 calcula o logaritmo inteiro:

```c
int log2inteiro(int n) {
    int voltas = 0;
    while (n > 1) {
        n = n / 2;   // descarta metade
        voltas++;
    }
    return voltas;
}
```
## fixacao
? Quanto é log₂ 32?
= 5
~ 2 elevado a quanto dá 32?
> 2⁵ = 32.
? 2³ · 2⁴ é 2 elevado a quanto?
= 7
> Mesma base, expoentes somados: 3 + 4 = 7.
? Quanto é log₃ 81?
= 4
> 3 · 3 · 3 · 3 = 81.
{{gen FU}}
## resumo
- Logaritmo responde: *a base elevada a quanto dá este número?*
- Dividir ao meio repetidamente dá cerca de log₂ n passos.
- Ordem de crescimento: log n < n < n log n < n² < n³ < 2ⁿ < n!.
## teste
? Se n passa de 1.000 para 1.000.000, log₂ n passa de cerca de 10 para cerca de…
- 100
* 20
- 10.000
- 1.000
> 1.000.000 = 1.000², e log(n²) = 2 log n. É o exemplo do slide 12 da aula 3.
? Quanto é log₂(8 · 16)?
= 7
> log 8 + log 16 = 3 + 4 = 7.
? Quais das opções cresce mais rápido quando n é grande?
- n³
- n² log n
* 2ⁿ
- 1000 n²
> Toda exponencial de base maior que 1 acaba passando qualquer potência de n.
? 4^(log₂ n) é igual a:
- n
- 2n
* n²
- 2ⁿ
> a^(log_b n) = n^(log_b a). Aqui, n^(log₂ 4) = n².
## cartoes
O que log₂ n pergunta? :: 2 elevado a quanto dá n? Ou: quantas vezes divido n por 2 até chegar a 1?
log(n^x) = ? :: x · log n
a^(log_b n) = ? :: n^(log_b a)
=== pre-somas | Somatórios | 20 | outros/fundamentos_matematicos |
## objetivos
- Ler a notação Σ.
- Somar progressões aritméticas e geométricas sem fazer conta termo a termo.
- Ligar cada soma ao laço que a produz.
## intuicao
Conta-se que Gauss, ainda criança, somou 1 + 2 + … + 100 em segundos. Ele juntou o primeiro com o último: 1 + 100 = 101, 2 + 99 = 101, e assim por diante. São 50 pares de 101: **5.050**.

Isso importa aqui porque muitos laços fazem 1 passo, depois 2, depois 3… O total é essa soma.
## formal
Σ é só um laço escrito em matemática: Σ de i = 1 até n de i significa "some i, com i indo de 1 a n". As fórmulas do material do professor:

| Soma | Resultado |
| --- | --- |
| 1 + 2 + 3 + … + n | n(n + 1) / 2 |
| a₁ + a₂ + … + aₙ (diferença constante) | n(a₁ + aₙ) / 2 |
| c⁰ + c¹ + … + cⁿ, com c ≠ 1 | (c^(n+1) − 1) / (c − 1) |
| 2⁰ + 2¹ + … + 2ⁿ | 2^(n+1) − 1 |
| 1² + 2² + … + n² | n(n + 1)(2n + 1) / 6 |

Repare na soma de potências de 2: ela é quase o dobro do **último** termo. O último nível domina o total. A mesma ideia reaparece nas árvores de recursão.
## visual
Na ordenação por seleção, o trecho examinado encolhe a cada volta. O número de comparações é (n−1) + (n−2) + … + 1.

{{sim selecao v=4, 3, 2, 1}}
## exemplo
**Quantas vezes `cont++` executa, em função de n?**

```c
for (int i = 1; i <= n; i++)
    for (int j = 1; j <= i; j++)
        cont++;
```

**Passo 1.** Fixe i. O laço de dentro vai de 1 até i: roda i vezes.

**Passo 2.** Some para todos os valores de i: 1 + 2 + … + n.

**Passo 3.** Use a fórmula: **n(n + 1)/2**.

**Conferindo com n = 4:** 1 + 2 + 3 + 4 = 10, e 4 · 5 / 2 = 10.
## codigo
```c
// O mesmo valor de três formas
int soma1(int n) { int s = 0; for (int i = 1; i <= n; i++) s += i; return s; }
int soma2(int n) { return n * (n + 1) / 2; }
int soma3(int n) { return n == 0 ? 0 : n + soma3(n - 1); }
```

`soma1` e `soma3` fazem n passos. `soma2` faz sempre a mesma quantidade, qualquer que seja n.
## fixacao
? Quanto é 1 + 2 + … + 20?
= 210
> 20 · 21 / 2 = 210.
? Quanto é 1 + 2 + 4 + 8 + 16 + 32?
= 63
~ É a soma de 2⁰ até 2⁵.
> 2⁶ − 1 = 63.
{{gen FU}}
## resumo
- 1 + 2 + … + n = n(n + 1)/2, que é da ordem de n².
- 1 + 2 + 4 + … + 2ⁿ = 2^(n+1) − 1, quase o dobro do último termo.
- Laço de dentro que depende do índice de fora vira somatório.
## teste
? Em um laço, a volta i executa n − i passos, com i de 0 a n − 1. Qual é o total?
- n²
* n(n + 1)/2
- 2n
- n log n
> A soma é n + (n−1) + … + 1.
? Quanto é 1 + 2 + … + 9?
= 45
> 9 · 10 / 2.
? Na soma 1 + 2 + 4 + … + 2ⁿ, o total é aproximadamente:
- n vezes o último termo
* O dobro do último termo
- O quadrado do último termo
- Metade do último termo
> 2^(n+1) − 1 = 2 · 2ⁿ − 1.
## cartoes
1 + 2 + … + n = ? :: n(n + 1)/2
2⁰ + 2¹ + … + 2ⁿ = ? :: 2^(n+1) − 1
=== pre-recursao | Recursão | 25 | 4:4-13 |
## objetivos
- Entender uma função que chama a si mesma.
- Identificar o caso base e o passo recursivo.
- Acompanhar a pilha de chamadas no papel.
## intuicao
Você está em uma fila e quer saber sua posição, mas não enxerga o começo. Pergunta à pessoa da frente: "qual é a sua posição?". Ela faz a mesma pergunta a quem está na frente dela. A primeira da fila responde "1", sem perguntar a ninguém. Aí as respostas voltam: 2, 3, 4… até você.

- A pergunta repetida, em um problema menor, é o **passo recursivo**.
- A primeira pessoa, que responde sem perguntar, é o **caso base**.

Sem caso base, a pergunta nunca pararia.
## formal
Uma função recursiva tem duas partes: um **caso base**, que devolve a resposta direto, e um **passo recursivo**, que chama a própria função com uma entrada menor. O fatorial, exemplo do slide 12 da aula 4:

- 0! = 1 (caso base)
- n! = n · (n − 1)! (passo recursivo)

Cada chamada fica esperando a de dentro terminar. As que estão em espera ficam na **pilha de chamadas**: a última a entrar é a primeira a sair.
## visual
A chamada `fat(4)` desce até o caso base e depois volta multiplicando:

```
fat(4)
  4 * fat(3)
      3 * fat(2)
          2 * fat(1)
              1 * fat(0)
                  devolve 1        <- caso base
              devolve 1 * 1 = 1
          devolve 2 * 1 = 2
      devolve 3 * 2 = 6
  devolve 4 * 6 = 24
```
## exemplo
**Quanto vale `f(3)`?**

```c
int f(int n) {
    if (n == 0) return 0;
    return n + f(n - 1);
}
```

**Descendo:** f(3) = 3 + f(2); f(2) = 2 + f(1); f(1) = 1 + f(0); f(0) = 0.

**Voltando:** f(1) = 1; f(2) = 3; f(3) = **6**.

**Interpretação:** a função soma 1 + 2 + … + n.
## codigo
```c
int fibonacci(int n) {
    if (n <= 2) return 1;                         // caso base
    return fibonacci(n - 1) + fibonacci(n - 2);   // duas chamadas
}
```

Aqui cada chamada abre duas outras. A figura deixa de ser uma fila e vira uma **árvore** de chamadas, que cresce muito rápido.
## fixacao
? Quanto vale g(4)?
```c
int g(int n) {
    if (n == 1) return 1;
    return 2 * g(n - 1);
}
```
= 8
~ Desça até g(1) e volte dobrando.
> g(1) = 1, g(2) = 2, g(3) = 4, g(4) = 8.
? O que falta nesta função para ela terminar?
```c
int h(int n) { return n + h(n - 1); }
```
- Um laço
* Um caso base
- Mais uma chamada recursiva
- Um vetor
> Sem caso base, ela chama h(−1), h(−2), … até estourar a pilha.
{{gen FU}}
## resumo
- Recursão = caso base + passo com entrada menor.
- As chamadas se acumulam na pilha e se resolvem de dentro para fora.
- Uma chamada por passo forma uma fila; duas ou mais formam uma árvore.
## teste
? Quantas chamadas de `fat` acontecem ao calcular fat(4), contando a primeira e o caso base fat(0)?
= 5
> fat(4), fat(3), fat(2), fat(1), fat(0).
? Quanto vale f(5), com f(0) = 0 e f(n) = n + f(n − 1)?
= 15
> 5 + 4 + 3 + 2 + 1 = 15.
? Qual é o papel do caso base?
- Deixar a função mais rápida
* Parar a recursão com uma resposta direta
- Repetir o cálculo
- Guardar o resultado
> É a pessoa da frente da fila: responde sem perguntar a ninguém.
## cartoes
Quais são as duas partes de uma função recursiva? :: Caso base (resposta direta) e passo recursivo (mesma função, entrada menor).
=== pre-arvores | Árvores: vocabulário e busca | 25 | 11:3-7 |
## objetivos
- Usar os termos raiz, pai, filho, folha, altura e nível.
- Entender a regra da árvore binária de busca.
- Ver por que uma árvore torta perde a vantagem.
## intuicao
Pense em um torneio de "adivinhe o número" em que cada resposta é *maior* ou *menor*. O primeiro palpite é a **raiz**. Se a resposta é menor, você vai para a esquerda; se é maior, para a direita. Cada resposta elimina um lado inteiro.

O organograma de uma empresa também é uma árvore: um chefe no topo, cada pessoa com um único chefe, e gente sem subordinados embaixo, as **folhas**.
## formal complementar
Este conteúdo é de Estrutura de Dados I. O slide 4 da aula 12 pressupõe que você já o conhece.

- **Raiz**: o nó do topo, sem pai. **Folha**: nó sem filhos.
- **Árvore binária**: cada nó tem no máximo dois filhos, esquerdo e direito.
- **Altura** de um nó: número de arestas até a folha mais distante abaixo dele. Uma folha tem altura 0 e uma árvore vazia tem altura −1. É a convenção do slide 11 da aula 11.
- **Árvore binária de busca (ABB)**: para todo nó, as chaves da esquerda são menores e as da direita são maiores.

Buscar, inserir e remover percorrem um caminho a partir da raiz. O custo é proporcional à **altura**, não ao número de nós.
## visual
Insira chaves e veja o caminho de cada comparação. Esta árvore se corrige sozinha (é uma AVL, assunto da Unidade 2). Por enquanto, observe apenas a regra: menor à esquerda, maior à direita.

{{sim avl ops=+50 +30 +70 +20 +40 +60}}
## exemplo
**Insira 8, 3, 10, 1, 6 em uma ABB vazia.**

1. 8 vira a raiz.
2. 3 < 8: vai para a esquerda de 8.
3. 10 > 8: vai para a direita de 8.
4. 1 < 8 e 1 < 3: esquerda de 3.
5. 6 < 8 e 6 > 3: direita de 3.

A altura é 2: o caminho 8 → 3 → 1 tem duas arestas.

**E se a ordem fosse 1, 3, 6, 8, 10?** Cada chave é maior que a anterior e vai sempre para a direita. A "árvore" vira uma lista com altura 4. Procurar o 10 exige visitar todos os nós.
## codigo
```c
struct no { int chave; struct no *esq, *dir; };

struct no *buscar(struct no *n, int k) {
    if (n == NULL || n->chave == k) return n;   // achou ou acabou
    if (k < n->chave) return buscar(n->esq, k);
    return buscar(n->dir, k);
}
```

Os três percursos visitam todos os nós em ordens diferentes:

- **Pré-ordem**: nó, esquerda, direita.
- **Em ordem**: esquerda, nó, direita. Em uma ABB, devolve as chaves ordenadas.
- **Pós-ordem**: esquerda, direita, nó.
## fixacao
? Insira 5, 2, 9, 7 em uma ABB vazia. Quem é o pai do 7?
= 9
> 7 > 5: direita, encontra 9. 7 < 9: esquerda de 9.
? Qual é a pré-ordem da árvore com raiz 8, filhos 3 e 10, e 1 e 6 como filhos do 3?
= 8, 3, 1, 6, 10
~ Primeiro o nó, depois tudo da esquerda, depois tudo da direita.
> 8, depois a subárvore do 3 (3, 1, 6), depois 10.
## resumo
- Em uma ABB, menor vai para a esquerda e maior para a direita, em todos os nós.
- O custo das operações é a altura.
- Inserir em ordem crescente cria uma lista. As árvores da Unidade 2 existem para evitar isso.
## teste
? Qual percurso devolve as chaves de uma ABB em ordem crescente?
- Pré-ordem
* Em ordem
- Pós-ordem
- Por nível
> Em ordem visita os menores (esquerda), o nó e os maiores (direita).
? Uma ABB recebeu 1, 2, 3, 4, 5, 6, 7 nesta ordem. Qual é a altura?
= 6
> Virou uma lista: 6 arestas até o último nó.
? Com a convenção da disciplina, qual é a altura de uma árvore com um único nó?
= 0
> Não há arestas abaixo dela. A árvore vazia tem altura −1.
## cartoes
Regra da árvore binária de busca? :: Em todo nó, chaves menores à esquerda e maiores à direita.
Pré-ordem visita em que sequência? :: Nó, esquerda, direita.
