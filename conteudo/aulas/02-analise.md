=== ana-custo | O que é o custo de um algoritmo | 25 | 2:3-21 |
## objetivos
- Explicar o que se mede quando se fala em custo.
- Diferenciar melhor caso, pior caso e caso médio.
- Escrever a função de complexidade da busca sequencial.
## intuicao
Medir um algoritmo no relógio é como comparar dois corredores em pistas diferentes: a máquina, a linguagem e o dia interferem. Em vez de segundos, contamos **passos**. A contagem depende só do algoritmo e do tamanho da entrada.

O slide 4 da aula 2 mostra o tamanho da diferença: um programa ruim em um computador 100 vezes mais rápido ainda perde para um bom em uma máquina lenta, quando se ordenam um milhão de números. A **ordem** do algoritmo pesou mais que o hardware.
## formal
O **modelo RAM** (slide 13) é um computador idealizado: cada operação simples (soma, comparação, atribuição, acesso à memória) custa 1 passo. Laços e chamadas de função não são simples: custam a soma do que executam.

A **função de complexidade** f(n) diz quantos passos o algoritmo dá para uma entrada de tamanho n. Em geral contamos só a operação mais importante. Na ordenação, a comparação entre elementos.

Para um mesmo n, o custo pode variar com a entrada:

- **Melhor caso**: o menor custo entre todas as entradas de tamanho n.
- **Pior caso**: o maior custo entre todas as entradas de tamanho n.
- **Caso médio**: a média, supondo uma distribuição das entradas.
## visual
A ordenação por inserção mostra bem a diferença. Com o vetor já ordenado, quase nada se move:

{{sim insercao v=1, 2, 3, 4, 5}}

Agora em ordem inversa, o pior caso. Compare o número de etapas:

{{sim insercao v=5, 4, 3, 2, 1}}
## exemplo
**Busca sequencial** (slides 20 e 21): procurar uma chave olhando os registros um a um, em um arquivo com n registros. Contamos quantos registros são consultados.

- **Melhor caso:** a chave está no primeiro. f(n) = 1.
- **Pior caso:** está no último ou não existe. f(n) = n.
- **Caso médio:** se a chave existe e cada posição é igualmente provável, a média é (1 + 2 + … + n)/n = **(n + 1)/2**.

**Como interpretar o enunciado:** se a prova pede "o custo" sem dizer qual, o pior caso é a resposta usual. Diga isso na solução.
## codigo
```c
int maior(int v[], int n) {
    int max = v[0];
    for (int i = 1; i < n; i++)   // n - 1 voltas
        if (v[i] > max)           // n - 1 comparações, sempre
            max = v[i];
    return max;
}
```

Aqui melhor e pior caso coincidem: são sempre n − 1 comparações, porque é preciso olhar todos.
## fixacao
? Busca sequencial em um vetor de 200 elementos. A chave não está lá. Quantos elementos são consultados?
= 200
> É preciso olhar todos para concluir que não está.
? Busca sequencial com sucesso em 99 elementos, todos igualmente prováveis. Qual é a média de consultas?
= 50
> (99 + 1)/2 = 50.
{{gen AC}}
## resumo
- Contamos passos, não segundos.
- f(n) é o custo em função do tamanho da entrada.
- Melhor, pior e médio são casos de **entrada**, não de sorte da máquina.
## teste
? Por que não usar só o cronômetro para comparar algoritmos?
- Porque cronômetros são imprecisos
* Porque o tempo depende da máquina, da linguagem e da entrada testada
- Porque algoritmos não têm tempo
- Porque o tempo é sempre igual
> A contagem de passos isola o que é próprio do algoritmo.
? Para achar o maior elemento de um vetor de n posições, percorrendo-o uma vez, quantas comparações são feitas?
- n
* n − 1
- n/2
- depende da ordem dos elementos
> O primeiro é o maior provisório; os outros n − 1 são comparados com ele.
? "Pior caso" significa:
- A maior entrada possível
* A entrada de tamanho n que exige mais passos
- O computador mais lento
- Um erro no programa
> O tamanho é fixo; o que muda é a disposição dos dados.
## cartoes
O que é a função de complexidade f(n)? :: O número de passos do algoritmo para uma entrada de tamanho n.
Caso médio da busca sequencial com sucesso? :: (n + 1)/2
=== ana-lacos | Analisar código iterativo | 30 | 3:3-6, 3:28-33 | P1-2020.2-I, P1-2015.1-III, P1-2023.1-II
## objetivos
- Obter o custo de um trecho com laços, de dentro para fora.
- Tratar laços que multiplicam ou dividem o índice.
- Tratar laços de dentro que dependem do de fora.
## intuicao
Para saber quanto custa pintar um prédio, você calcula uma parede, multiplica pelas paredes de um quarto, depois pelos quartos de um andar e pelos andares. Com código é igual: comece pelo laço **mais interno** e vá multiplicando para fora.
## formal
As regras do slide 29 da aula 3:

- Atribuição, leitura ou escrita: O(1).
- **Sequência** de comandos: vale o maior deles.
- **Decisão**: o tempo da condição mais o do bloco executado (no pior caso, o mais caro).
- **Laço**: (corpo + teste) × número de voltas.

O número de voltas depende do passo:

| Laço | Voltas |
| --- | --- |
| `for (i = 0; i < n; i++)` | n |
| `for (i = 0; i < n; i = i + 2)` | n/2 |
| `for (i = 1; i < n; i = i * 2)` | cerca de log₂ n |
| `for (i = n; i > 1; i = i / 3)` | cerca de log₃ n |
| `for (i = n/2; i <= n; i++)` | cerca de n/2 |
## visual
A seleção tem dois laços, e o de dentro encolhe. Conte as comparações de cada volta: 4, 3, 2, 1.

{{sim selecao v=9, 7, 5, 3, 1}}
## exemplo
**Questão no estilo da P1-2020.2** (figura B, já sem erro de digitação):

```c
for (i = n/2; i <= n; i++)
    for (j = 1; j <= n; j = 3 * j)
        for (k = 1; k <= n; k = k * 3)
            soma++;
```

**Passo 1: o mais interno.** k vale 1, 3, 9, … até n: cerca de log₃ n voltas.

**Passo 2: o do meio.** Mesmo padrão: cerca de log₃ n voltas.

**Passo 3: o de fora.** De n/2 até n: cerca de n/2 voltas.

**Passo 4: multiplique.** (n/2) · log₃ n · log₃ n.

**Passo 5: ordem de crescimento.** Descarte a constante 1/2 e a base do logaritmo, que também é uma constante: **Θ(n log² n)**.

**Verificação:** troque n por 9: k e j valem 1, 3, 9 (3 voltas cada) e i vai de 4 a 9 (6 voltas). Total: 54.
## codigo
O padrão mais cobrado, em que o de dentro depende do de fora:

```c
for (int i = 0; i < n; i++)
    for (int j = i; j < n; j++)   // n - i voltas
        x++;
// n + (n-1) + ... + 1 = n(n+1)/2  ->  ordem n²
```

:::slide
Algumas provas antigas trazem `for (k = 0; k < n; k = k * 3)`. Como 0 · 3 = 0, esse laço nunca termina. Se aparecer, diga isso na resposta e resolva também supondo k = 1.
:::
## fixacao
? Qual é a ordem de crescimento?
```c
for (int i = 0; i < n; i++)
    for (int j = 1; j < n; j = j * 2)
        x++;
```
- Θ(n)
- Θ(n²)
* Θ(n log n)
- Θ(log n)
> n voltas fora, log n voltas dentro.
? Qual é a ordem de crescimento?
```c
for (int i = 0; i < n; i++) x++;
for (int i = 0; i < n; i++)
    for (int j = 0; j < n; j++) y++;
```
- Θ(n)
* Θ(n²)
- Θ(n³)
- Θ(2n)
> n + n²: em sequência vale o maior, n².
{{gen AC}}
## resumo
- Analise de dentro para fora e multiplique as voltas de laços aninhados.
- Passo que soma: ordem n. Passo que multiplica ou divide: ordem log n.
- Dentro dependendo de fora: some, não multiplique às cegas.
## teste
? Quantas voltas faz `for (i = n; i > 0; i = i / 2)` quando n = 16? (divisão inteira)
= 5
> i vale 16, 8, 4, 2, 1; depois vira 0 e para.
? Qual é a ordem de crescimento?
```c
for (int i = 0; i < n; i++)
    for (int j = 0; j < i; j++)
        for (int k = 0; k < 10; k++)
            x++;
```
- Θ(n³)
* Θ(n²)
- Θ(10n)
- Θ(n)
> O laço de k faz sempre 10 voltas, uma constante. Sobra a soma 0 + 1 + … + (n − 1), da ordem de n².
? Dois laços aninhados, um que dobra i até n e outro que triplica j até n. Ordem?
- Θ(log n)
* Θ(log² n)
- Θ(n log n)
- Θ(n²)
> log₂ n · log₃ n. Mudar a base só multiplica por uma constante.
? Em uma sequência de dois blocos, um Θ(n log n) e outro Θ(n), o total é:
- Θ(n² log n)
* Θ(n log n)
- Θ(n)
- Θ(2n log n)
> Em sequência vale o maior.
## cartoes
Quantas voltas faz um laço que dobra o índice até n? :: Cerca de log₂ n.
Por onde começar a análise de laços aninhados? :: Pelo mais interno, multiplicando para fora.
