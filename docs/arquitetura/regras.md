# Regras de arquitetura

Leia antes de mudar `src/`. O motivo está no
[ADR 0004](../adr/0004-camadas-portas-e-casos-de-uso.md).

| Pasta | O que tem | Pode importar | Navegador |
|---|---|---|---|
| `src/dominio/` | roteiro, vagas e a validação deles | nada | não usa |
| `src/conteudo/` | textos nos quatro idiomas, modelos e exemplo | nada | não usa |
| `src/portas/` | o que o app precisa de fora: guardar e entregar texto | `dominio` | não usa |
| `src/casos/` | um arquivo por caso de uso, em funções puras | `dominio`, `conteudo`, `portas` | não usa |
| `src/adaptadores/` | as portas feitas com o navegador | `dominio`, `portas` | `browserStorage.ts` é o único que acessa o `localStorage` |
| `src/tela/` | React: uma pasta por tela, `comum/` e `estado/` | tudo acima, menos `adaptadores` | eventos e foco |
| `src/main.tsx` | liga os adaptadores à tela | tudo | monta a página |

Cada pasta também importa os próprios arquivos.

O `npm run lint` verifica, pelo `.oxlintrc.json`:

- os imports da tabela, inclusive o desvio por `../`;
- `window`, `document`, `navigator` e afins em `dominio`, `conteudo`, `portas` e `casos`;
- `localStorage` fora de `browserStorage.ts`;
- `sessionStorage`, `indexedDB`, `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource` e `sendBeacon` em
  qualquer arquivo de `src/`, direto ou por `window`, `globalThis` e `self`;
- `dangerouslySetInnerHTML`;
- tamanho: até 40 linhas em `App.tsx`, que só escolhe a tela, e até 400 nos demais arquivos de `src/tela/`.

`tests/architecture.test.ts` insere cada violação e confere que o lint falha.

**Limite:** o lint pega o uso comum, não quem tenta burlar. Um nome montado em tempo de execução, como
`window['fet' + 'ch']`, passa, e bibliotecas de terceiros não são analisadas. Nesses casos, a CSP bloqueia
a conexão, mas não o acesso ao armazenamento, que depende da revisão do PR.

Os testes podem importar qualquer arquivo. Não desligue uma regra com comentário: mude o ADR.

## Onde pôr uma mudança

- **Regra nova sobre o roteiro ou o treino:** função em `src/casos/`, com teste sem navegador.
- **Tela ou janela nova:** componente na pasta da tela. O estado vem de `useStudioContext()`.
- **Outro lugar para guardar os dados:** novo adaptador de `StoragePort`, ligado em `src/main.tsx`.
