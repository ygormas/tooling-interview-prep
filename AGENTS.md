# Instruções para agentes

## Contexto

| | |
|---|---|
| O que é | Moretti Ready: treino de entrevistas a partir de um roteiro em Markdown |
| Bucket | `tooling-` |
| Tipo | `type-app` |
| Visibilidade | **público** |
| Trilha | **M · Padrão** (decisão do dono, 28/12/2026): o app recebe dados pessoais, que ficam só no navegador de cada pessoa |
| Nível ASVS | **L2** |
| Licença | sem licença: todos os direitos reservados |
| Publicação | Cloudflare Pages, em https://entrevista.morettilabs.com.br. Cada merge na `main` publica |
| Padrão vigente | `STANDARDS.md` do repositório `index` |

## Regras

- Antes de mudar `src/`, leia `docs/arquitetura/regras.md`. O lint confere os imports, o acesso ao `localStorage` e as chamadas de rede comuns.
- Escopo em `docs/prd.md`, ameaças em `docs/threat-model.md` e decisões em `docs/adr/`. Mudou uma decisão? Escreva um ADR novo.
- Rode `npm run check` (lint, tipos, testes e build) antes de concluir uma mudança.
- Mudou uma tela ou um fluxo? Rode também `npm run test:e2e`, que testa o site gerado no Chromium. Fluxo novo ganha teste em `e2e/`.
- Não adicione login, servidor, rastreamento nem recurso externo sem decisão do dono. A CSP em `public/_headers` bloqueia conexões de propósito.
- Nunca use nomes, empresas ou histórias reais em exemplos, testes ou commits.
- Texto novo de interface entra em `src/conteudo/i18n.ts` nos quatro idiomas.
- Mudou o formato do roteiro? Atualize `src/dominio/roadmap.ts`, o modelo e os termos em `src/conteudo/templates.ts` e os testes.
- O que é exportado precisa voltar igual na importação. O que foi salvo nunca volta cortado.
- Só mostre "salvo" depois que `save`, da porta de armazenamento, retornar `true`, e só fale em cópia quando `backedUp` for `true`.
- Tema claro em tons pastel, sem branco puro, com contraste mínimo de 4,5:1.

## Branches, commits e PRs

- Branch `<tipo>/<descricao-curta>` em inglês, com o ID do card quando entregar um slice. Squash merge.
- Conventional Commits: tipo em inglês, descrição em português, imperativo. Descrição de até 60 caracteres e título de até 72. O Dependabot só segue o formato, porque o título dele não pode ser encurtado (decisão do dono, 28/12/2026).
- Commit de IA termina com `Origem: <ia>`. A IA que revisa não é a que executa.
- Tag, Release, exclusão de branch e configuração são do dono.
