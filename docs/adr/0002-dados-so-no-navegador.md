# 0002 — Dados só no navegador, sem login nem servidor

- Data: 2026-12-28
- Origem: claude · 2026-12-28
- Status: aceita, com o merge do PR que traz este arquivo

## Contexto

O roteiro e o debriefing têm dados da carreira da pessoa. O site é aberto a qualquer um, e guardar
esses dados num servidor traria conta, retenção, atendimento a pedidos da LGPD e custo.

## Decisão

Tudo fica no `localStorage` do navegador de cada pessoa. Não há login, banco, rastreamento nem
chamada externa. A CSP bloqueia conexões, e o lint barra as chamadas de rede comuns no código.

Por isso o dono classificou o app na trilha M em 28/12/2026, mesmo com usuários externos.

## Alternativas consideradas

- **Servidor com conta:** daria sincronização e recuperação, mas levaria à trilha G.
- **IndexedDB:** guarda mais, com código mais complexo. O roteiro é texto e o limite de importação é 1 MB.
- **Cifrar com frase-senha:** protegeria num computador compartilhado, mas quem esquecesse a frase
  perderia tudo. O risco foi aceito no [modelo de ameaças](../threat-model.md).

## Consequências

- Limpar o navegador apaga tudo. A exportação em Markdown é a única cópia fora dele.
- Não há como recuperar os dados de alguém nem medir o uso.
- O formato salvo tem versão na chave (`interview-prep:v1`). Mudança incompatível pede migração.
