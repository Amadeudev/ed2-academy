=== hash-ideia | Pesquisa e a ideia do hash | 30 | 9:4-31 | P1-2015.1-I
## objetivos
- Comparar pesquisa sequencial, binária e hash.
- Calcular h(k) = k mod m.
- Entender o que é uma colisão.
## intuicao
Imagine o guarda-volumes de um evento com 100 ganchos. Procurar sua mochila uma a uma é a pesquisa **sequencial**. Se estivessem em ordem de número, daria para dividir ao meio: pesquisa **binária**. Mas se a regra for "guarde no gancho dado pelos dois últimos dígitos do seu telefone", você vai **direto** ao gancho. Isso é hash.

O problema: duas pessoas podem ter os mesmos dois últimos dígitos. É a **colisão**.
## formal
| Método | Exige ordem? | Busca |
| --- | --- | --- |
| Sequencial | não | n no pior caso; (n + 1)/2 em média, com sucesso |
| Binária | sim | cerca de log₂ n |
| Hash | não | O(1) em média |

A pesquisa binária compara com o elemento do **meio** e descarta metade. Manter o vetor ordenado custa caro: inserir pode empurrar todos os seguintes. Por isso ela não serve para dados que mudam muito (slide 18).

**Endereçamento direto**: usar a própria chave como índice. Com CPF, seria preciso 1 bilhão de posições para guardar 500 empregados (slides 28 e 29).

**Função hash**: leva uma chave a uma posição de 0 a m − 1. A mais usada é **h(k) = k mod m**, em que *mod* é o resto da divisão inteira.
## visual
Insira sem colisão e veja o cálculo do endereço:

{{sim hash ops=+15 +22 +8 +31|m=10|met=linear}}
## exemplo
**Com m = 7, em que posição caem 26, 33 e 13?**

- 26 = 3 · 7 + **5** → posição 5.
- 33 = 4 · 7 + **5** → posição 5: **colisão** com 26.
- 13 = 1 · 7 + **6** → posição 6.

**Truque para o resto:** subtraia de m em m até ficar menor que m. 33 − 28 = 5.

**Pesquisa binária de 23 em [3, 8, 12, 17, 23, 31, 40]:** meio = 17 (23 é maior, vai à direita); meio de [23, 31, 40] = 31 (menor, vai à esquerda); 23. **Três comparações** com elementos do vetor.
## codigo
```c
int binaria(int v[], int n, int x) {
    int ini = 0, fim = n - 1;
    while (ini <= fim) {
        int meio = (ini + fim) / 2;
        if (v[meio] == x) return meio;
        if (x < v[meio]) fim = meio - 1;
        else             ini = meio + 1;
    }
    return -1;
}

int h(int k, int m) { return k % m; }
```
## fixacao
? Quanto é 58 mod 11?
= 3
> 58 − 55 = 3.
? Em uma tabela com m = 8, quais chaves colidem?
- 9 e 10
* 12 e 20
- 8 e 15
- 7 e 16
> 12 mod 8 = 4 e 20 mod 8 = 4.
{{gen PM}}
## resumo
- Sequencial: Θ(n). Binária: Θ(log n), exige ordem. Hash: O(1) em média.
- h(k) = k mod m dá um endereço de 0 a m − 1.
- Colisão: duas chaves com o mesmo endereço.
## teste
? No máximo quantas comparações com elementos a pesquisa binária faz em um vetor de 15?
= 4
> 15, 7, 3, 1: quatro tamanhos até acabar.
? Por que não usar o CPF como índice direto?
- Porque CPF tem pontos
* Porque a tabela seria enorme e quase toda vazia
- Porque CPF se repete
- Porque seria lento de calcular
> É o exemplo do slide 29.
? Quanto é h(45), com m = 11?
= 1
> 45 − 44 = 1.
## cartoes
O que é uma colisão? :: Duas chaves diferentes com o mesmo valor de hash.
A pesquisa binária exige o quê? :: Que o vetor esteja ordenado.
=== hash-aberto | Endereçamento aberto | 35 | 9:32-38, 10:3-10 | P2-2016.1-I, P2-2024.2-III, P2-2025.2-I
## objetivos
- Resolver colisões com tentativa linear, quadrática e hash duplo.
- Montar a tabela final, como todas as provas da Unidade 2 pedem.
- Entender a marca de "removido".
## intuicao
Seu gancho está ocupado. O que fazer? No **endereçamento aberto**, você pendura em outro gancho da mesma parede, seguindo uma regra combinada, para conseguir achar depois:

- **Linear**: tente o próximo, e o próximo…
- **Quadrática**: dê passos cada vez maiores.
- **Hash duplo**: o tamanho do passo depende da própria chave.
## formal
Na tentativa i (i = 0, 1, 2, …), a posição testada é:

| Método | Posição |
| --- | --- |
| Linear | (h(k) + i) mod m |
| Quadrática **do slide 7** | posição anterior + i, mod m |
| Hash duplo | (h₁(k) + i · h₂(k)) mod m |

A quadrática do slide soma 1, depois 2, depois 3. Os deslocamentos a partir de h(k) ficam 1, 3, 6, 10… Outros livros usam h(k) + i², com deslocamentos 1, 4, 9. **Os resultados podem ser diferentes**: escreva a fórmula que você usou.

**Fator de carga**: α = n/m. Quanto maior, mais colisões. Baixo não significa zero: com 23 pessoas já há mais de 50% de chance de duas fazerem aniversário no mesmo dia (slide 4).

**Remoção**: não se pode simplesmente esvaziar a posição, porque uma busca pararia ali cedo demais. Marca-se como **removida**: a busca continua, e uma inserção pode reaproveitar.

**Agrupamento primário**: na linear, as ocupadas formam blocos que crescem, e quem cai no bloco anda até o fim dele.
## visual
O exemplo do slide 8, com m = 8 e tentativa quadrática. Depois, remove 12:

{{sim hash ops=+12 +20 +28 +36 -12|m=8|met=quadratica}}
## exemplo
**26, 33, 13, 48, 16, 50 com m = 7** (P2-2015.2-VI).

**Tentativa linear:**

| Chave | h(k) | Caminho | Fica em |
| --- | --- | --- | --- |
| 26 | 5 | | 5 |
| 33 | 5 | 5 | 6 |
| 13 | 6 | 6 | 0 |
| 48 | 6 | 6, 0 | 1 |
| 16 | 2 | | 2 |
| 50 | 1 | 1, 2 | 3 |

Tabela: 0: 13, 1: 48, 2: 16, 3: 50, 4: vazia, 5: 26, 6: 33.

**Hash duplo com h₂(k) = 5 − (k mod 5):**

- 26 → 5. 
- 33 → 5, ocupada. h₂ = 5 − 3 = 2 → (5 + 2) mod 7 = 0.
- 13 → 6.
- 48 → 6, ocupada. h₂ = 5 − 3 = 2 → (6 + 2) mod 7 = 1.
- 16 → 2.
- 50 → 1, ocupada. h₂ = 5 − 0 = 5 → 6, ocupada → (1 + 10) mod 7 = 4.

Tabela: 0: 33, 1: 48, 2: 16, 3: vazia, 4: 50, 5: 26, 6: 13.

**Verificação:** conte as chaves na tabela final. Devem ser 6.
## codigo
```c
int inserir(int T[], int m, int k) {          // tentativa linear
    for (int i = 0; i < m; i++) {
        int p = (k % m + i) % m;
        if (T[p] == VAZIO || T[p] == REMOVIDO) { T[p] = k; return p; }
    }
    return -1;                                // tabela cheia
}

int buscar(int T[], int m, int k) {
    for (int i = 0; i < m; i++) {
        int p = (k % m + i) % m;
        if (T[p] == VAZIO) return -1;         // REMOVIDO não interrompe
        if (T[p] == k) return p;
    }
    return -1;
}
```
## fixacao
? m = 7, tentativa linear. Insira 10, 17, 24. Em que posição fica 24?
= 5
> Todas têm h = 3: 10 → 3, 17 → 4, 24 → 5.
? m = 8, h₁ = k mod 8 e h₂ = 7 − (k mod 3). A posição 5 está ocupada. Onde 13 tenta em seguida?
= 3
~ 13 mod 3 = 1.
> h₂ = 6; (5 + 6) mod 8 = 3.
{{gen HA}}
## resumo
- Linear anda de 1 em 1; quadrática com passos crescentes; duplo com passo que depende da chave.
- Conte o fator de carga α = n/m.
- Remova com marca, não com vazio.
## teste
? Fator de carga baixo garante ausência de colisões?
- Sim
* Não
- Só com m primo
- Só na tentativa linear
> É a pegadinha da P2-2017.1-I. Basta duas chaves de mesmo endereço.
? Por que a busca não pode parar em uma posição REMOVIDA?
- Porque ela é inválida
* Porque a chave procurada pode ter passado por ali quando a posição estava ocupada
- Porque ali há outra chave
- Ela pode parar
> A inserção pulou aquela posição e gravou mais adiante.
? m = 7, quadrática do slide. Insira 10, 17, 24. Em que posição fica 24?
= 6
> h = 3 ocupada; 3 + 1 = 4 ocupada; 4 + 2 = 6 livre.
? O que acontece no hash duplo se h₂(k) der 0?
- Vira tentativa linear
* As tentativas repetem a mesma posição
- A chave é removida
- Nada, funciona normalmente
> O passo zero não sai do lugar. Por isso as fórmulas somam ou subtraem para nunca dar 0.
## cartoes
Fórmula do hash duplo? :: (h₁(k) + i · h₂(k)) mod m
Tentativa quadrática do slide? :: h(x, i) = (h(x, i−1) + i) mod m: deslocamentos 1, 3, 6, 10…
Como remover em endereçamento aberto? :: Marcar a posição como removida; a busca passa por ela.
=== hash-encadeado | Encadeamento e função hash | 25 | 10:11-28 | P2-2017.2-V, P2-2022.1-I
## objetivos
- Montar tabelas com encadeamento separado e interior.
- Relacionar custo e fator de carga.
- Escolher uma boa função hash.
## intuicao
Em vez de procurar outro gancho, pendure sua mochila **na mochila que já está lá**. Cada gancho vira uma corrente. É o encadeamento **separado** (ou exterior).

No encadeamento **interior**, a parede tem uma área extra de ganchos só para quem colidiu, e um bilhete no gancho original diz onde continuar.
## formal
**Encadeamento separado** (slides 11 a 17): cada posição aponta para uma lista ligada.

- Inserir no início da lista: O(1).
- Buscar: percorrer a lista. Em média O(1 + α), com α = n/m. Aqui α pode passar de 1.
- Pior caso: todas na mesma lista, Θ(n).

**Encadeamento interior** (slide 18): a tabela tem m = p + s posições, com p **endereços-base** e s para **sinônimos**. O endereço é k mod **p**. Quem colide vai para a zona de sinônimos e é ligado por ponteiro.

**Função hash.** Uma boa função espalha as chaves como se cada posição fosse igualmente provável.

- **Divisão**: h(k) = k mod m. Evite m potência de 2; prefira um primo distante de potências de 2. O slide 22 usa m = 701 para 2.000 chaves e média de 3 por lista.
- **Multiplicação**: h(k) = ⌊m · (k·A mod 1)⌋, com 0 < A < 1. O valor de m não é crítico. Sugestão: A ≈ 0,6180339887.
- **Chaves de texto**: some os códigos dos caracteres, de preferência com pesos por posição.
## visual
O exemplo do slide 18: p = 4 e s = 3.

{{sim hash ops=+48 +3 +80 +31 +20|m=7|met=interior|zona=4}}

Encadeamento separado:

{{sim hash ops=+26 +33 +13 +48 +16 +50|m=7|met=separado}}
## exemplo
**Método da multiplicação, m = 100, chave 25** (slide 25).

1. 25 × 0,6180339887 = 15,4508…
2. Parte fracionária: 0,4508…
3. × 100 = 45,08… → ⌊45,08⌋ = **45**.

**Quantas posições usar para 2.000 textos, com cerca de 3 por lista?** 2.000/3 ≈ 667. O primo 701 está perto e longe de 512 e 1.024.
## codigo
```c
struct item { int chave; struct item *prox; };

void inserir(struct item *T[], int m, int k) {
    struct item *novo = malloc(sizeof *novo);
    novo->chave = k;
    novo->prox = T[k % m];     // entra no início
    T[k % m] = novo;
}
```
## fixacao
? Encadeamento separado, m = 5. Insira 3, 8, 13, 6. Quantas chaves há na lista da posição 3?
= 3
> 3, 8 e 13 têm resto 3.
? Com 30 chaves em 10 listas, qual é o fator de carga?
= 3
> 30/10. No encadeamento separado α pode ser maior que 1.
{{gen HA}}
## resumo
- Separado: listas ligadas; custo médio 1 + α.
- Interior: zona de base e zona de sinônimos na mesma tabela.
- Divisão pede m primo; multiplicação aceita qualquer m.
## teste
? Qual método permite fator de carga maior que 1?
- Tentativa linear
- Hash duplo
* Encadeamento separado
- Tentativa quadrática
> No endereçamento aberto cabe no máximo uma chave por posição.
? No método da multiplicação, o valor de m:
- Precisa ser primo
* Não é crítico
- Precisa ser ímpar
- Precisa ser maior que n
> É a vantagem citada no slide 24.
? Todas as n chaves caem na mesma lista. A busca custa:
- O(1)
- O(log n)
* Θ(n)
- Θ(n²)
> Vira uma lista ligada comum.
## cartoes
Custo médio da busca com encadeamento separado? :: O(1 + α), com α = n/m.
Que valor de m evitar no método da divisão? :: Potências de 2; prefira um primo distante delas.
