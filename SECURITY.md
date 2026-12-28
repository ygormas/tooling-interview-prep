# Segurança

## Como relatar

Use **Security > Report a vulnerability** neste repositório. Não abra uma issue pública e não inclua dados pessoais.

## Modelo de ameaças

O app não tem servidor. O que precisa de proteção são os roteiros e debriefings guardados no navegador.

| Ameaça | Controle |
|---|---|
| Arquivo importado com HTML ou script | O React escapa o texto, e a CSP só permite scripts do próprio site |
| Envio de dados para fora | `connect-src 'none'` e nenhum serviço de terceiros |
| Arquivo grande demais | Limite de 1 MB e extensões `.md`, `.markdown` e `.txt` |
| Dados salvos alterados ou danificados | Validação ao carregar, com cópia do conteúdo original. Sem espaço para a cópia, nada é gravado por cima até a pessoa escolher |
| Dados pessoais no repositório | Exemplo fictício, `.gitignore` e revisão antes do commit |

## Riscos aceitos

- Os dados não são cifrados no navegador. Quem usa o mesmo perfil do computador pode lê-los.
- Extensões do navegador podem ler o conteúdo da página.
