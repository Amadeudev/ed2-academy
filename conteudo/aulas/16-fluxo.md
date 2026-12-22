=== flu-aula | Fluxo máximo | 40 | 23:3-38 | P3-2017.1-III, P3-2021.1-4, P3-2024.1-5
@fluxo
## objetivos
- Definir rede de fluxo e suas restrições.
- Montar o grafo residual e achar caminhos aumentantes.
- Executar Ford-Fulkerson e Edmonds-Karp e conferir pelo corte mínimo.
## intuicao
Uma rede de canos liga a caixa d'água (**fonte**) à cidade (**sorvedouro**). Cada cano tem uma capacidade. Quanta água por segundo dá para levar?

Ache um caminho com folga e mande o que o cano **mais estreito** permitir, o **gargalo**. Repita. Às vezes a primeira escolha foi ruim. Por isso existe a "seta de volta": ela permite **desfazer** parte do que foi enviado e mandar por outro lado.
## formal
Uma rede tem fonte s, sorvedouro t e capacidades c(u, v) ≥ 0. Um fluxo f respeita:

- **Capacidade:** 0 ≤ f(u, v) ≤ c(u, v).
- **Conservação:** fora s e t, tudo o que entra em um vértice sai.

**Grafo residual.** Para cada aresta com fluxo f e capacidade c:

- seta de ida u→v com **c − f**: quanto ainda cabe;
- seta de volta v→u com **f**: quanto se pode desfazer.

**Ford-Fulkerson:** enquanto houver caminho de s a t no residual, calcule o gargalo e some. **Edmonds-Karp** é o mesmo, escolhendo o caminho com **BFS**.

| | Custo |
| --- | --- |
| Ford-Fulkerson, capacidades inteiras | O(E · f*), com f* = fluxo máximo |
| Edmonds-Karp | O(V · E²) |

**Teorema:** o fluxo máximo é igual à capacidade do **corte mínimo** (slide 35). Um corte separa os vértices em dois lados, com s em um e t no outro; a capacidade soma só as arestas que vão do lado de s para o de t.

:::complementar
Várias fontes ou destinos: crie uma **superfonte** ligada a todas as fontes e um **supersorvedouro**, com capacidade ∞ nas ligações (slide 10).
:::
## visual
À esquerda, fluxo/capacidade. À direita, o grafo residual:

{{sim fluxo}}
## exemplo
**S→A 9, S→D 10, D→A 2, A→B 6, C→A 3, C→B 5, C→T 4, B→T 8, D→E 8, E→C 9, E→T 3** (P3-2024.1-5), com BFS.

| # | Caminho | Residuais | Gargalo | Total |
| --- | --- | --- | --- | --- |
| 1 | S→A→B→T | 9, 6, 8 | 6 | 6 |
| 2 | S→D→E→T | 10, 8, 3 | 3 | 9 |
| 3 | S→D→E→C→T | 7, 5, 9, 4 | 4 | 13 |
| 4 | S→D→E→C→B→T | 3, 1, 5, 5, 2 | 1 | **14** |

**Por que parou:** D→E está cheia (8/8). De S ainda se chega a A e a D, mas A→B está cheia (6/6) e D→E também.

**Conferindo pelo corte:** de um lado {S, A, D}; do outro {B, C, E, T}. Arestas que atravessam: A→B (6) + D→E (8) = **14**. Bate com o fluxo.

C→A não conta: ela vem do lado de lá para cá.
## codigo
```
EDMONDS-KARP(G, s, t)
  f(u, v) = 0 para toda aresta
  enquanto a BFS achar caminho P de s a t no grafo residual
      b = menor capacidade residual em P           // gargalo
      para cada aresta (u, v) de P
          se (u, v) é aresta do grafo: f(u, v) = f(u, v) + b
          senão:                       f(v, u) = f(v, u) - b    // desfaz
  devolva a soma dos fluxos que saem de s, menos os que entram
```

**O que apresentar na prova:** cada caminho com o gargalo, o grafo com os fluxos finais (o "aumentado"), o residual final e o valor total. O corte serve como prova de que está certo.
## fixacao
? Uma aresta tem fluxo 5 e capacidade 12. Qual é a capacidade residual no sentido de ida?
= 7
> 12 − 5.
? E no sentido de volta?
= 5
> É o que se pode desfazer.
? Um caminho tem capacidades residuais 8, 3, 10. Quanto se pode enviar por ele?
= 3
> O gargalo.
{{gen FX}}
## resumo
- Residual: ida c − f, volta f.
- Aumente pelo gargalo até não haver caminho de s a t no residual.
- Confira: fluxo máximo = corte mínimo.
## teste
? Para que serve a aresta de volta no residual?
- Medir a distância
* Permitir desfazer parte do fluxo já enviado
- Guardar a capacidade original
- Evitar ciclos
> Sem ela, uma escolha ruim travaria o algoritmo antes do máximo.
? O que o Edmonds-Karp muda no Ford-Fulkerson?
- O grafo residual
* Usa BFS para achar o caminho aumentante
- O cálculo do gargalo
- Dispensa a fonte
> Slide 33.
? Um corte tem capacidade 20. O que se pode afirmar sobre o fluxo máximo?
- É 20
* É no máximo 20
- É no mínimo 20
- Nada
> Todo fluxo precisa atravessar o corte.
? s→a 3, s→b 2, a→t 2, b→t 4, a→b 1. Qual é o fluxo máximo?
= 5
> s→a→t: 2; s→b→t: 2; s→a→b→t: 1. Tudo o que sai de s foi usado.
## cartoes
Capacidades do grafo residual para uma aresta f/c? :: Ida: c − f. Volta: f.
Teorema do fluxo máximo? :: O fluxo máximo é igual à capacidade do corte mínimo.
Custo do Edmonds-Karp? :: O(V · E²)
