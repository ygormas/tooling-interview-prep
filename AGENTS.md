# Instruções para agentes

- Rode `npm run check` antes de concluir uma mudança.
- Não adicione login, servidor, rastreamento nem recurso externo sem decisão do dono. A CSP em `public/_headers` bloqueia conexões de propósito.
- Nunca use nomes, empresas ou histórias reais em exemplos, testes ou commits.
- Texto novo de interface entra em `src/i18n.ts` nos quatro idiomas.
- Mudou o formato do roteiro? Atualize `src/roadmap.ts`, o modelo em `src/templates.ts` e os testes.
- Só mostre "salvo" depois que `saveStore` retornar `true`.
