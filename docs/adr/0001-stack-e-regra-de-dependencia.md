# 0001 — React e TypeScript, com a regra de dependência no lint

- Data: 2026-12-28
- Origem: claude · 2026-12-28
- Status: substituída pela [0004](0004-camadas-portas-e-casos-de-uso.md)

## Contexto

O app roda inteiro no navegador. A única fronteira externa é o `localStorage`. A trilha M pede
portas e adaptadores nas fronteiras externas, casos de uso em fatias verticais e a regra de
dependência verificada no pipeline.

## Decisão

TypeScript, React e Vite, com Vitest e oxlint. A leitura do roteiro fica separada das telas, e o
acesso ao `localStorage` fica só em `src/storage.ts`.

As regras estão em [docs/arquitetura/regras.md](../arquitetura/regras.md). O `npm run lint` as
verifica, e a `ci` falha quando uma é quebrada.

**Desvio do padrão:** não há interface de porta nem fatias verticais. Com uma só fronteira e uma só
implementação, a interface não protegeria nada. As telas estão quase todas em `src/App.tsx`, com
cerca de 2.900 linhas. Dividir esse arquivo é uma melhoria separada.

## Alternativas consideradas

- **`dependency-cruiser`:** faz o mesmo e desenha o grafo, mas traz mais uma dependência. O oxlint,
  que já estava no projeto, basta para sete arquivos.
- **Portas e adaptadores completos:** mais arquivos e nenhum ganho enquanto houver um só armazenamento.

## Consequências

- A leitura do roteiro continua testável sem navegador.
- Uma segunda fronteira, como servidor ou sincronização, pede a interface de porta e um novo ADR.
- Arquivo novo em `src/` só herda as regras gerais. Se for de domínio, entra na lista do
  `.oxlintrc.json`.
