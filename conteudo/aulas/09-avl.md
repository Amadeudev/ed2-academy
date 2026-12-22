=== avl-balanco | Balanceamento e fator de balanceamento | 30 | 11:7-18 | P2-2022.2-V
## objetivos
- Calcular alturas e fatores de balanceamento.
- Dizer se uma árvore é AVL.
- Obter o número mínimo de nós para uma altura.
## intuicao
Uma árvore de busca torta é uma fila disfarçada: procurar o último obriga a passar por todos. Pense em um móbile pendurado no teto. Se um braço fica muito mais comprido que o outro, ele tomba. A **AVL** é a árvore que confere cada braço depois de mexer e se ajeita na hora.
## formal
Criada em 1962 por Adelson-Velsky e Landis. É uma árvore binária de busca em que, **em todo nó**, as alturas das duas subárvores diferem em no máximo 1.

**Altura** (slide 11): vazia = −1; folha = 0; senão, 1 + a maior altura entre os filhos.

**Fator de balanceamento.** O slide 14 aceita as duas convenções. A tabela de rotações do slide 22 usa:

**FB = altura(direita) − altura(esquerda)**

- FB −1, 0 ou +1: tudo certo.
- FB +2: pesado à **direita**. FB −2: pesado à **esquerda**.

Escreva na prova qual convenção usou. Com a outra, todos os sinais se invertem.

**Número mínimo de nós** com altura h: m(0) = 1, m(1) = 2, **m(h) = m(h − 1) + m(h − 2) + 1**. Dá 1, 2, 4, 7, 12, 20… Cresce exponencialmente, então a altura é O(log n).

:::slide
O slide 9 diz que uma árvore desbalanceada de 10.000 nós exige 5.000 comparações e a AVL, 14. O 5.000 é a **média** quando a árvore virou uma lista; no pior caso seriam 10.000.
:::
## visual
{{sim avl ops=+30 +20 +45 +10 +37}}

O número pequeno ao lado de cada nó é o FB.
## exemplo
**Calcule os FBs:** raiz 30; filhos 20 e 45; 20 tem filho esquerdo 10; 45 tem filho esquerdo 37.

**Comece pelas folhas e suba:**

| Nó | Altura esq. | Altura dir. | FB | Altura do nó |
| --- | --- | --- | --- | --- |
| 10 | −1 | −1 | 0 | 0 |
| 37 | −1 | −1 | 0 | 0 |
| 20 | 0 | −1 | **−1** | 1 |
| 45 | 0 | −1 | **−1** | 1 |
| 30 | 1 | 1 | **0** | 2 |

É AVL. Esta é a árvore da P2-2021.1-IV.
## codigo
```c
int altura(struct no *n) {
    if (n == NULL) return -1;
    int e = altura(n->esq), d = altura(n->dir);
    return 1 + (e > d ? e : d);
}
int fb(struct no *n) { return altura(n->dir) - altura(n->esq); }
```

Na implementação real, cada nó **guarda** sua altura. Recalcular tudo a cada operação custaria O(n).
## fixacao
? Um nó tem só o filho direito, que é folha. Qual é o FB?
= 1
> 0 − (−1) = +1.
? Mínimo de nós em uma AVL de altura 4?
= 12
> m(4) = m(3) + m(2) + 1 = 7 + 4 + 1.
{{gen AV}}
## resumo
- AVL: em todo nó, |FB| ≤ 1.
- FB = altura(direita) − altura(esquerda), com vazia = −1.
- A altura é sempre O(log n).
## teste
? Em uma AVL, as alturas das subárvores de cada nó são exatamente iguais?
- Sim
* Não: podem diferir em 1
- Só na raiz
- Só nas folhas
> É a última afirmativa da P2-2017.1-I.
? Um nó tem subárvore esquerda de altura 3 e direita de altura 1. Qual é o FB?
= -2
> 1 − 3 = −2: desbalanceado à esquerda.
? Uma AVL tem altura 3. Qual é o menor número de nós possível?
= 7
> 1, 2, 4, 7.
## cartoes
Convenção de FB usada na tabela de rotações da aula? :: altura(direita) − altura(esquerda).
Altura de uma árvore vazia e de uma folha? :: −1 e 0.
m(h), mínimo de nós de uma AVL? :: m(h−1) + m(h−2) + 1
=== avl-insercao | Rotações e inserção | 35 | 11:19-36 | P2-2015.1-VI, P2-2021.1-IV, P2-2024.1-IV
## objetivos
- Escolher a rotação certa pelos sinais dos FBs.
- Executar rotações simples e duplas.
- Inserir uma sequência em uma AVL vazia.
## intuicao
Três irmãos em fila indiana, 10, 20 e 30, cada um pendurado no anterior. Para equilibrar, o **do meio** vira o chefe e os outros ficam um de cada lado. Toda rotação da AVL termina assim: o valor do meio sobe.

- Se a fila está **reta** (10-20-30), basta uma rotação.
- Se está em **joelho** (10-30-20), primeiro se endireita, depois se gira. São duas rotações.
## formal
Depois de inserir, suba do novo nó até a raiz recalculando os FBs. No **primeiro** nó com FB = ±2:

| FB do nó | FB do filho (lado alto) | Rotação |
| --- | --- | --- |
| +2 | 0 ou +1 | simples à **esquerda** |
| +2 | −1 | **dupla à esquerda**: filho à direita, nó à esquerda |
| −2 | 0 ou −1 | simples à **direita** |
| −2 | +1 | **dupla à direita**: filho à esquerda, nó à direita |

Regra curta: **sinais iguais, simples; sinais contrários, dupla**.

**Rotação à esquerda em x** (com filho direito y): y sobe, x vira filho esquerdo de y, e a subárvore esquerda de y passa a ser a direita de x. A ordem da busca se mantém.

Em uma **inserção**, corrigir o primeiro nó desbalanceado resolve a árvore toda. Na remoção, não.
## visual
Sequência com rotação simples e dupla:

{{sim avl ops=+50 +20 +60 +10 +15}}

A P2-2015.1-VI completa, com a remoção do 2 no final:

{{sim avl ops=+9 +4 +8 +3 +2 +5 +6 +7 -2}}
## exemplo
**Na árvore 30 (20 (10), 45 (37)), insira 39 e depois 50** (P2-2021.1-IV).

**Inserir 39.** 39 > 30, < 45, > 37: vira filho direito de 37.

Subindo: 37 tem FB +1. 45 tem altura esquerda 1 e direita −1: FB = **−2**. O filho 37 tem FB **+1**. Sinais contrários: **dupla à direita**.

1. Rotação à esquerda em 37: 39 sobe, com 37 à esquerda.
2. Rotação à direita em 45: 39 sobe, com 37 à esquerda e 45 à direita.

Fica 30 (20 (10), 39 (37, 45)).

**Inserir 50.** Vai à direita de 45. FBs: 45: +1; 39: +1; 30: altura direita 2, esquerda 1: +1. Tudo certo, sem rotação.
## codigo
```c
struct no *rot_esq(struct no *x) {
    struct no *y = x->dir;
    x->dir = y->esq;       // a subárvore do meio troca de pai
    y->esq = x;
    atualiza(x);           // x primeiro: agora está embaixo
    atualiza(y);
    return y;              // nova raiz do trecho
}

struct no *balancear(struct no *n) {
    if (fb(n) == 2) {
        if (fb(n->dir) < 0) n->dir = rot_dir(n->dir);   // dupla
        return rot_esq(n);
    }
    if (fb(n) == -2) {
        if (fb(n->esq) > 0) n->esq = rot_esq(n->esq);   // dupla
        return rot_dir(n);
    }
    return n;
}
```
## fixacao
? Insira 30, 10, 20 em uma AVL vazia. Quem fica na raiz?
= 20
> Joelho: rotação dupla à direita. O do meio sobe.
? Nó com FB −2 e filho esquerdo com FB −1. O que fazer?
- Simples à esquerda
* Simples à direita
- Dupla à direita
- Dupla à esquerda
> Sinais iguais: simples. Pesado à esquerda: gira para a direita.
? Insira 10, 20, 30, 40, 50, 25. Quem é a raiz no fim?
= 30
~ Antes do 25, a raiz é 20, com filhos 10 e 40.
> O 25 deixa o 20 com FB +2 e o 40 com FB −1: dupla à esquerda. O 30 sobe.
{{gen AV}}
## resumo
- Suba do nó inserido; aja no primeiro FB ±2.
- Sinais iguais: rotação simples. Contrários: dupla.
- O valor do meio dos três sempre sobe.
## teste
? Insira 1, 2, 3, 4, 5, 6, 7 em uma AVL vazia. Quem é a raiz?
= 4
> A AVL evita a lista: a árvore fica completa.
? FB do nó +2 e FB do filho direito −1. Qual é a primeira rotação?
- À esquerda no nó
* À direita no filho
- À esquerda no filho
- À direita no nó
> Endireita o joelho; depois vem a esquerda no nó.
? Na inserção, quantos nós, no máximo, precisam ser corrigidos com rotação (simples ou dupla)?
= 1
> Depois da correção, o trecho volta à altura que tinha antes da inserção.
## cartoes
FB +2 com filho −1? :: Rotação dupla à esquerda: direita no filho, esquerda no nó.
Na rotação à esquerda em x, para onde vai a subárvore esquerda de y? :: Vira a subárvore direita de x.
=== avl-remocao | Remoção na AVL | 30 | 11:37-40 | P2-2015.2-II, P2-2017.2-I, P2-2022.1-V
## objetivos
- Remover folha, nó com um filho e nó com dois filhos.
- Rebalancear subindo até a raiz.
- Lembrar que a remoção pode exigir várias rotações.
## intuicao
Quando alguém sai de uma equipe:

- se não tinha subordinados, basta sair;
- se tinha um, esse assume;
- se tinha dois, chama-se o substituto mais próximo em valor: o **sucessor** (o menor entre os maiores) ou o **antecessor** (o maior entre os menores).

Depois é preciso conferir o móbile inteiro, do buraco até o teto.
## formal
1. **Folha**: retire.
2. **Um filho**: o filho ocupa o lugar.
3. **Dois filhos**: troque a chave pelo sucessor e remova o nó de onde o sucessor saiu, que tem no máximo um filho. O slide 38 usa o sucessor.
4. A partir do **pai do nó que saiu de fato**, suba até a raiz recalculando FBs e rotacionando onde for ±2.

Diferenças em relação à inserção:

- Pode haver **várias** rotações, uma por nível: até O(log n) (slide 40).
- O filho do lado alto pode ter **FB 0**. Nesse caso a rotação é **simples**.

Sucessor e antecessor levam a árvores diferentes, ambas corretas. Diga qual usou.
## visual
{{sim avl ops=-5|ini=5(3(2(1,),4),10(7(6,9(8,)),11(,12)))}}

É a P2-2017.2-I. Troque "sucessor" por "antecessor" no laboratório e compare.
## exemplo
**Na árvore 30 (20 (10), 45 (37)), remova 20 e depois 10** (P2-2022.1-V).

**Remover 20.** Tem um filho, 10, que assume o lugar: 30 (10, 45 (37)). FB de 30: 1 − 0 = +1. Certo.

**Remover 10.** É folha. Sobra 30 (—, 45 (37)). FB de 30: 1 − (−1) = **+2**. O filho 45 tem FB **−1**. Sinais contrários: **dupla à esquerda**.

1. Rotação à direita em 45: 37 sobe, com 45 à direita.
2. Rotação à esquerda em 30: 37 sobe.

Resultado: **37 (30, 45)**, todos com FB 0.
## codigo
```c
struct no *remover(struct no *n, int k) {
    if (n == NULL) return NULL;
    if (k < n->chave)      n->esq = remover(n->esq, k);
    else if (k > n->chave) n->dir = remover(n->dir, k);
    else if (n->esq == NULL || n->dir == NULL) {
        struct no *f = n->esq ? n->esq : n->dir;
        free(n);
        return f;
    } else {
        struct no *s = n->dir;
        while (s->esq) s = s->esq;          // sucessor
        n->chave = s->chave;
        n->dir = remover(n->dir, s->chave);
    }
    atualiza(n);
    return balancear(n);                    // em todos os níveis da volta
}
```
## fixacao
? Na árvore 40 (20 (10, 30), 60), remova 60. Quem fica na raiz?
= 20
~ FB de 40 = −2; FB de 20 = 0.
> Filho com FB 0: rotação simples à direita. Fica 20 (10, 40 (30)).
? Quem é o sucessor de 5 em 5 (3 (2, 4), 10 (7, 11))?
= 7
> O menor da subárvore direita.
## resumo
- Dois filhos: troque pelo sucessor e remova lá embaixo.
- Rebalanceie subindo até a raiz, sem parar na primeira correção.
- Filho com FB 0: rotação simples.
## teste
? Quantas rotações uma remoção pode exigir?
- No máximo uma
- No máximo duas
* Até O(log n)
- Nenhuma
> Uma correção pode diminuir a altura e desbalancear o nível de cima.
? De onde começa a verificação depois de remover um nó com dois filhos?
- Da raiz
- Do nó cuja chave foi trocada
* Do pai da posição de onde o sucessor saiu
- Das folhas
> É ali que a altura mudou.
? FB −2 com filho esquerdo de FB 0:
* Simples à direita
- Dupla à direita
- Simples à esquerda
- Nenhuma
> Só sinais contrários pedem dupla.
## cartoes
Sucessor de um nó com filho direito? :: O menor da subárvore direita (desça sempre à esquerda).
Diferença entre inserção e remoção na AVL quanto a rotações? :: Inserção: uma correção basta. Remoção: pode precisar de uma por nível.
