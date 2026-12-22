=== b-definicao | O que é uma árvore B | 30 | 14:3-27 | P2-2022.2-VI, P2-2015.2-I
## objetivos
- Explicar por que existem nós com muitas chaves.
- Usar grau mínimo t e ordem m sem confundir.
- Verificar se uma árvore é uma B válida.
## intuicao
Uma biblioteca gigante guarda o catálogo em um depósito a dez minutos de caminhada. Você pode trazer uma ficha por viagem ou uma **gaveta inteira**. Andar é caro; ler as fichas da gaveta é barato. Melhor trazer gavetas cheias.

O disco é o depósito. Cada acesso é milhares de vezes mais lento que a memória. A árvore B faz de cada nó uma gaveta: larga, para a árvore ficar **baixa** e exigir poucas viagens.
## formal
Criada por Bayer e McCreight e publicada em 1972.

- As chaves de um nó ficam em ordem crescente. Um nó interno com n chaves tem **n + 1 filhos**, e cada filho guarda as chaves de um intervalo.
- **Todas as folhas estão no mesmo nível.**

Há duas formas de dar o tamanho do nó:

| | Grau mínimo **t** (slide 16, Cormen) | Ordem ou grau máximo **m** |
| --- | --- | --- |
| Máximo de chaves | 2t − 1 | m − 1 |
| Máximo de filhos | 2t | m |
| Mínimo de chaves (fora a raiz) | t − 1 | ⌈m/2⌉ − 1 |
| Mínimo de filhos (nó interno, fora a raiz) | t | ⌈m/2⌉ |

A raiz pode ter uma só chave. t = 2 corresponde a m = 4.

**Leia o enunciado:** "grau máximo igual a 3", "ordem 4" e "t = 2" são coisas diferentes, e as provas usam as três.

**Altura:** no máximo log_t((n + 1)/2). Com t = 1.000 e um bilhão de chaves, altura no máximo 2.

:::slide
O slide 19 avisa que autores diferentes usam "grau" com sentidos diferentes. Por isso, escreva na resposta: "considerei no máximo __ chaves por nó".
:::
## visual
Ordem 4: no máximo 3 chaves por nó. Observe que as folhas nunca saem do mesmo nível:

{{sim b ops=+10 +20 +5 +6 +12 +30 +7 +17|modo=m|g=4}}
## exemplo
**Quais são árvores B com t = 3?** (P2-2022.2-VI). Fora a raiz, cada nó deve ter de 2 a 5 chaves.

- **Raiz CF; filhos AB, D, GHIJ:** o nó D tem 1 chave. Inválida.
- **Raiz CFV; filhos AB, DE, GHIJKL, WXYZ:** GHIJKL tem 6. Inválida.
- **Raiz D; filhos ABC, FGH:** 3 e 3 chaves, folhas no mesmo nível, raiz com 1 chave e 2 filhos. **Válida.**
- **Raiz DGLT; filhos AB, EF, MOP, UVW:** 4 chaves exigem 5 filhos. Inválida.
- **Raiz FV; filhos BD, KS, WXY, só KS com filhos:** folhas em níveis diferentes. Inválida.

**Roteiro:** (1) chaves por nó; (2) filhos = chaves + 1; (3) folhas no mesmo nível; (4) intervalos.
## codigo
```
B-TREE-SEARCH(x, k)
  i = 1
  enquanto i ≤ n[x] e k > chave_i[x]
      i = i + 1
  se i ≤ n[x] e k = chave_i[x]
      devolva (x, i)
  se x é folha
      devolva NIL
  DISK-READ(c_i[x])
  devolva B-TREE-SEARCH(c_i[x], k)
```

A cada nível, um acesso ao disco. O custo é medido em **leituras**, não em comparações.
## fixacao
? t = 3. Qual é o máximo de chaves em um nó?
= 5
> 2 · 3 − 1.
? Ordem m = 5. Qual é o mínimo de chaves em um nó que não é a raiz?
= 2
> ⌈5/2⌉ − 1 = 2. É o exemplo do slide 20.
? Um nó interno tem 4 chaves. Quantos filhos ele tem?
= 5
> Sempre chaves + 1.
{{gen AB}}
## resumo
- Nós largos, árvore baixa, poucos acessos ao disco.
- t: de t − 1 a 2t − 1 chaves. m: de ⌈m/2⌉ − 1 a m − 1.
- Folhas sempre no mesmo nível; filhos = chaves + 1.
## teste
? Aumentar o número de chaves por nó faz a altura:
- Aumentar
* Diminuir
- Ficar igual
- Dobrar
> P2-2015.2-I: a afirmativa contrária é a incorreta.
? Qual é o menor grau mínimo possível?
= 2
> t ≥ 2. Com t = 1 seriam permitidos nós sem chaves.
? "Grau máximo 3" permite quantas chaves por nó, no máximo?
= 2
> Se são no máximo 3 filhos, são no máximo 2 chaves.
? O que se quer minimizar com árvores B?
- Comparações
- Memória
* Acessos ao disco
- Rotações
> A leitura do disco domina o custo.
## cartoes
Grau mínimo t: limites de chaves por nó? :: De t − 1 (fora a raiz) a 2t − 1.
Ordem m: limites de chaves por nó? :: De ⌈m/2⌉ − 1 (fora a raiz) a m − 1.
Um nó com n chaves tem quantos filhos? :: n + 1, se não for folha.
=== b-insercao | Inserção e divisão | 35 | 14:28-34 | P2-2015.2-VII, P2-2016.2-II, P2-2019.1-V
## objetivos
- Inserir na folha e dividir nós cheios.
- Diferenciar divisão ao estourar e divisão ao descer.
- Contar divisões.
## intuicao
Uma gaveta com lugar para 3 fichas recebe a quarta. Solução: abra uma segunda gaveta, deixe metade em cada uma e mande a ficha **do meio** para o armário de cima, como etiqueta que separa as duas. Se a gaveta de cima também estourar, repita lá.

A árvore B cresce **para cima**: um nível novo só nasce quando a raiz se divide. Por isso as folhas ficam sempre niveladas.
## formal
Toda inserção acontece em uma **folha**.

**Versão 1: dividir quando estoura** (usual quando a prova dá a ordem m).
1. Desça até a folha e insira.
2. Se passou de m − 1 chaves, a **mediana** sobe e o nó vira dois.
3. Se o pai estourou, repita nele.

**Versão 2: dividir ao descer** (slides 29 a 33, Cormen, grau mínimo t).
1. Ao descer, se o próximo nó tem 2t − 1 chaves, divida **antes** de entrar: sobe a chave de ordem t; sobram t − 1 de cada lado.
2. Quando chegar à folha, haverá lugar com certeza.

As duas podem dar **árvores diferentes** para a mesma sequência. Se o enunciado fala em grau **mínimo** ou t, use a versão 2.

Com número par de chaves no nó que estourou, há duas medianas. Escolha uma, avise qual e mantenha a escolha.
## visual
A P2-2015.2-VII: grau máximo 3 (até 2 chaves).

{{sim b ops=+1 +3 +5 +7 +9 +11 +6 +4|modo=m|g=3}}

A mesma ideia com divisão ao descer, t = 2:

{{sim b ops=+1 +3 +5 +7 +9 +11 +6 +4|modo=t|g=2}}
## exemplo
**Insira 10, 20, 30, 40, 50 com ordem 3** (no máximo 2 chaves).

- 10, 20: [10 | 20].
- 30: [10 | 20 | 30] estoura. 20 sobe: [20] com filhos [10] e [30].
- 40: vai para [30 | 40].
- 50: [30 | 40 | 50] estoura. 40 sobe: raiz [20 | 40], folhas [10], [30], [50].

Foram **2 divisões**.

**P2-2019.1-V: ordem 4, 12 chaves. Máximo de divisões?** O raciocínio: cada divisão cria um nó, e a divisão da raiz cria dois (o irmão e a nova raiz). Então divisões = nós − altura − 1, com altura 0 para um só nó. Quanto menos chaves por nó, mais nós. Experimente no laboratório a ordem crescente, que deixa os nós no mínimo, e conte.
## codigo
```
B-TREE-INSERT(T, k)                       // versão 2
  r = raiz[T]
  se n[r] = 2t - 1
      s = novo nó, com r como filho
      raiz[T] = s
      B-TREE-SPLIT-CHILD(s, 1)
      INSERT-NONFULL(s, k)
  senão INSERT-NONFULL(r, k)

INSERT-NONFULL(x, k)
  se x é folha: coloque k em ordem
  senão
      i = filho onde k deve entrar
      se n[c_i] = 2t - 1
          B-TREE-SPLIT-CHILD(x, i)
          se k > chave_i[x]: i = i + 1
      INSERT-NONFULL(c_i, k)
```
## fixacao
? Ordem 5. Um nó com 5 chaves [3, 8, 12, 20, 25] estoura. Qual chave sobe?
= 12
> A do meio.
? Ordem 3. Insira 1, 2, 3, 4, 5, 6, 7. Quem fica na raiz?
= 4
> A raiz se divide quando [2 | 4 | 6] estoura.
? A altura de uma árvore B só aumenta quando:
- Uma folha se divide
* A raiz se divide
- Há remoção
- Uma chave repetida entra
> As outras divisões só alargam o nível.
{{gen AB}}
## resumo
- Insira na folha; se estourar, a mediana sobe.
- Versão 1: divide depois. Versão 2 (slide): divide antes de descer.
- A árvore cresce pela raiz.
## teste
? Com t = 2, a raiz [10 | 20 | 30] está cheia e vai entrar o 40 (versão 2). O que acontece primeiro?
- 40 entra na raiz
* A raiz se divide e o 20 vira a nova raiz
- O 30 sobe
- O 40 vira raiz
> Divide antes de descer; depois 40 entra ao lado do 30.
? Com t = 3, quantas chaves ficam em cada metade depois de dividir um nó cheio?
= 2
> 5 chaves: 2, uma sobe, 2.
? Insira 10, 20, 30, 40, 50 com ordem 3. Quantas chaves tem a raiz no fim?
= 2
> [20 | 40].
## cartoes
Qual chave sobe na divisão de um nó? :: A mediana.
Diferença entre dividir ao estourar e ao descer? :: Ao estourar: insere e corrige subindo. Ao descer (Cormen, t): divide todo nó cheio no caminho antes de entrar nele.
=== b-remocao | Remoção na árvore B | 40 | 14:35-48 | P2-2022.1-VI, P2-2023.1-VI, P2-2026.1-VI
## objetivos
- Remover de folha e de nó interno.
- Decidir entre empréstimo e junção.
- Aplicar os casos 1, 2a, 2b, 2c, 3a e 3b.
## intuicao
Se tirar uma ficha deixa a gaveta vazia demais, há dois jeitos:

- **pedir emprestado** a uma gaveta vizinha que tenha sobra, passando pela etiqueta de cima;
- **juntar** com a vizinha, se ela também está no mínimo, trazendo a etiqueta que as separava.

Nunca se passa uma chave direto entre irmãos. Ela **sobe** para o pai, e a do pai **desce**: só assim a ordem se mantém.
## formal
**Versão do Cormen** (slides 35 a 45): garante que cada nó em que se entra tenha pelo menos **t** chaves, para nunca precisar voltar.

- **Caso 1:** k está em uma folha: retire.
- **Caso 2:** k está em um nó interno.
  - **2a:** o filho **antes** de k tem ≥ t chaves: troque k pelo **antecessor** e remova-o lá.
  - **2b:** senão, o filho **depois** tem ≥ t: use o **sucessor**.
  - **2c:** os dois têm t − 1: **junte** os dois com k no meio e remova k do nó juntado.
- **Caso 3:** k não está no nó, e o filho por onde se vai descer tem só t − 1 chaves.
  - **3a:** um irmão imediato tem ≥ t: **empréstimo** pelo pai.
  - **3b:** nenhum tem: **junção** com um irmão e a chave do pai.

Se a raiz ficar sem chaves, o único filho vira raiz: a árvore **perde um nível**.

**Versão por ordem m:** troque pela vizinha da folha, remova na folha e corrija **de baixo para cima**: empréstimo, se um irmão tem mais que o mínimo; junção, se não.
## visual
A P2-2026.1-VI, com t = 2: remover 9 e depois 3.

{{sim b ops=-9 -3|modo=t|g=2|ini=8,12(3,6(1,2;5;7);10(9;11);15(13;16))}}
## exemplo
**t = 2. Raiz [16 | 42 | 68]; folhas [4 | 8], [20], [55], [77]. Remova 42 e depois 77** (P2-2025.2-V).

**Remover 42.** Está na raiz, interno. Filho antes: [20], com 1 = t − 1 chave. Filho depois: [55], com 1. **Caso 2c**: junte [20], 42 e [55] em [20 | 42 | 55] e retire 42.

Fica raiz [16 | 68]; folhas [4 | 8], [20 | 55], [77].

**Remover 77.** Desço pelo terceiro filho, [77], que tem só 1 chave. O irmão da esquerda, [20 | 55], tem 2 ≥ t. **Caso 3a**: 55 sobe para a raiz e 68 desce: [68 | 77]. Agora retire 77.

**Resultado:** raiz **[16 | 55]**; folhas **[4 | 8], [20], [68]**.

**Verificação:** 2 chaves na raiz, 3 filhos, folhas no mesmo nível, ordem preservada.
## codigo
```
REMOVER(x, k)                     // x tem pelo menos t chaves, ou é a raiz
  se k está em x
      se x é folha: retire k                                   // 1
      senão, com y = filho antes de k e z = filho depois
          se n[y] ≥ t: troque k pelo antecessor k'; REMOVER(y, k')   // 2a
          senão se n[z] ≥ t: troque k pelo sucessor k'; REMOVER(z, k')  // 2b
          senão junte y, k, z em y; REMOVER(y, k)              // 2c
  senão
      c = filho que deve conter k
      se n[c] = t - 1
          se um irmão imediato tem ≥ t: empréstimo             // 3a
          senão junte c com um irmão                           // 3b
      REMOVER(c, k)
```
## fixacao
? Ordem 4 (mínimo 1 chave). Raiz [16 | 42 | 68]; folhas [4 | 8], [20 | 28], [55 | 60], [77 | 80]. Remova 55. Alguma correção é necessária?
* Não: a folha fica com [60], que respeita o mínimo
- Sim, empréstimo
- Sim, junção
- Sim, a raiz se divide
> ⌈4/2⌉ − 1 = 1 chave no mínimo.
? No empréstimo, para onde vai a chave do irmão?
- Direto para o nó
* Para o pai, e a do pai desce
- Para a raiz
- É removida
> É o único caminho que mantém a ordem.
? t = 2. Junção de [20] e [55] com a chave 42 do pai. Qual é o nó resultante?
= 20, 42, 55
> A chave do pai desce para o meio.
## resumo
- Folha: retire. Interno: troque pelo antecessor ou sucessor.
- Falta chave: empréstimo se o irmão tem sobra; junção se não tem.
- A árvore encolhe pela raiz.
## teste
? Quando a altura da árvore B diminui?
- Quando uma folha esvazia
* Quando os filhos da raiz se juntam e ela fica sem chaves
- Em toda junção
- Nunca
> O nó juntado vira a nova raiz.
? No caso 2, os dois filhos vizinhos de k têm t − 1 chaves. O que fazer?
- Empréstimo
* Juntar os dois filhos com k e remover k do resultado
- Usar o sucessor
- Dividir o nó
> Caso 2c. Resultam 2t − 1 chaves, exatamente o máximo.
? t = 2. Raiz [16 | 68]; folhas [4 | 8], [20 | 55], [77]. Remova 77 pelo método da aula. Quais chaves ficam na raiz?
= 16, 55
> Empréstimo da esquerda: 55 sobe, 68 desce, sai o 77.
## cartoes
Remoção na B: quando usar empréstimo e quando usar junção? :: Empréstimo se um irmão imediato tem mais que o mínimo; junção se todos estão no mínimo.
Caso 2c da remoção (Cormen)? :: Os dois filhos em volta de k têm t − 1 chaves: junte-os com k e remova k do nó juntado.
