# Regras de arquitetura

Leia antes de mudar `src/`. O motivo está no [ADR 0001](../adr/0001-stack-e-regra-de-dependencia.md).

| Arquivo | Pode importar | Navegador |
|---|---|---|
| `src/roadmap.ts`, `src/templates.ts`, `src/i18n.ts` | nada | não usa |
| `src/storage.ts` | só `src/roadmap.ts` | único que acessa o `localStorage` |
| `src/App.tsx`, `src/Stage.tsx`, `src/Modal.tsx` | tudo acima e o React | telas |

O `npm run lint` verifica, pelo `.oxlintrc.json`:

- os imports das duas primeiras linhas da tabela;
- `window`, `document`, `navigator` e afins nos arquivos da primeira linha;
- `localStorage` fora de `src/storage.ts`;
- `sessionStorage`, `indexedDB`, `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource` e `sendBeacon` em
  qualquer arquivo de `src/`, direto ou por `window`, `globalThis` e `self`;
- `dangerouslySetInnerHTML`.

`tests/architecture.test.ts` insere cada violação e confere que o lint falha.

**Limite:** o lint pega o uso comum, não quem tenta burlar. Um nome montado em tempo de execução, como
`window['fet' + 'ch']`, passa, e bibliotecas de terceiros não são analisadas. Nesses casos, a CSP bloqueia
a conexão, mas não o acesso ao armazenamento, que depende da revisão do PR.

Os testes podem importar qualquer arquivo. Não desligue uma regra com comentário: mude o ADR.
