# PRD — Moretti Ready

- Data: 2026-12-28
- Origem: claude · 2026-12-28
- Revisão: chatgpt · 2026-12-29 · PRO-260
- Trilha: M · ASVS L2
- Versão descrita: 0.2.0. Este PRD foi escrito depois da primeira versão e registra o que o app já faz.

## Problema

Quem vai a uma entrevista costuma ter as respostas espalhadas em anotações e pouco treino em voz
alta. O Moretti Ready reúne o roteiro de cada vaga numa tela e ajuda a treinar com tempo marcado.

## Público

Pessoas em processo seletivo, em português, inglês, espanhol ou francês. Não é preciso ter conta.

## Escopo

| Capacidade | O que faz |
|---|---|
| Guia do processo | Explica as etapas e entrega os modelos de coleta e de roteiro, mais um exemplo fictício em português, disponível no histórico. O exemplo e as cópias dele ficam fora dos indicadores e dos filtros de resultado |
| Importação | Lê o roteiro em Markdown, por arquivo ou texto colado, e avisa o que faltou ou não reconheceu |
| Treino | Cronômetro com meta de tempo, teleprompter, busca, perguntas prioritárias e frases de apoio |
| Edição | Corrige as respostas no próprio app |
| Debriefing | Registra o resultado e o feedback de cada entrevista |
| Várias vagas | Guarda um roteiro e um debriefing por vaga |
| Exportação | Gera o roteiro em Markdown, que volta igual quando importado |
| Controle dos dados | Apaga tudo e baixa a cópia de dados que o app não conseguiu ler |

## Fora de escopo

- Login, servidor, sincronização entre aparelhos e rastreamento de uso.
- Chamar uma IA de dentro do app. A pessoa gera o roteiro na IA que preferir.
- Gravar áudio ou vídeo.
- Servir de cola durante a entrevista. O app é para treino.

## Requisitos de qualidade

| Requisito | Como se confere |
|---|---|
| O app não envia dados pela rede. Eles só saem quando a pessoa exporta ou copia | CSP com `connect-src 'none'` e regra de lint contra as chamadas de rede comuns |
| O roteiro exportado volta igual | Testes de ida e volta em `src/dominio/roadmap.test.ts` |
| "Salvo" só aparece quando salvou | Testes de `src/casos/`, `src/adaptadores/` e `e2e/` |
| Os quatro idiomas têm os mesmos textos | `src/conteudo/i18n.test.ts` |
| Contraste mínimo de 4,5:1 nos textos | Medição nas telas; não há teste automático |
| Funciona no celular e no computador | Conferência manual; não há teste automático |
| Uso com leitor de tela | **Ainda não testado** |

## Métricas

O app não coleta dados de uso, então não há métrica de adoção. A qualidade é acompanhada pelos
testes e pelas falhas relatadas. O dono ainda não definiu metas de produto.
