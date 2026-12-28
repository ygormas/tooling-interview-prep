# Regras de arquitetura

Leia antes de mudar `src/`. O motivo está no [ADR 0001](../adr/0001-stack-e-regra-de-dependencia.md).

| Arquivo | Pode importar | Navegador |
|---|---|---|
| `src/roadmap.ts`, `src/templates.ts`, `src/i18n.ts` | nada | não usa |
| `src/storage.ts` | só `src/roadmap.ts` | único que acessa o `localStorage` |
| `src/App.tsx`, `src/Stage.tsx`, `src/Modal.tsx` | tudo acima e o React | telas |

O `npm run lint` verifica, pelo `.oxlintrc.json`:

- os imports das duas primeiras linhas da tabela;
- `localStorage` e `sessionStorage` fora de `src/storage.ts`;
- `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource` e `sendBeacon` em qualquer arquivo de `src/`;
- `dangerouslySetInnerHTML`.

Os testes podem importar qualquer arquivo. Não desligue uma regra com comentário: mude o ADR.
