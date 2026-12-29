# Modelo de ameaças — Moretti Ready

- Data: 2026-12-28
- Origem: claude · 2026-12-28
- Trilha e nível ASVS: M · L2
- Fluxo crítico: a pessoa importa o roteiro, que traz dados da carreira dela, o app grava no
  navegador e devolve tudo na exportação.

O app não tem servidor, login nem credencial. O que precisa de proteção são os roteiros e os
debriefings, que podem ter dados pessoais.

## Fluxo de dados

```mermaid
flowchart LR
  pessoa([Pessoa])
  ia["IA escolhida pela pessoa"]
  subgraph navegador["Navegador da pessoa"]
    tela["Telas do Moretti Ready"]
    leitor["Leitura e validação do roteiro"]
    dados[("localStorage")]
  end
  subgraph hospedagem["Cloudflare Pages"]
    site["Arquivos do site e cabeçalhos"]
  end
  repo["GitHub: código e pipeline"]
  ia -- "roteiro em Markdown" --> pessoa
  pessoa -- "arquivo ou texto colado" --> leitor
  leitor -- "roteiro validado" --> tela
  tela -- "gravação" --> dados
  dados -- "validação ao carregar" --> tela
  tela -- "arquivo exportado" --> pessoa
  site -- "HTML, JS e CSS" --> tela
  repo -- "merge na main publica" --> site
```

Travessias de limite: a entrada do roteiro, a leitura do que foi salvo e a chegada do código do
site. Nenhum roteiro vai do navegador para a hospedagem.

## Ameaças

| # | Onde | STRIDE | Cenário | Situação | Controle |
|---|---|---|---|---|---|
| A1 | Importação | T/E | O arquivo traz HTML ou script | mitigada | O React mostra tudo como texto, o lint proíbe `dangerouslySetInnerHTML` e a CSP só aceita script do próprio site |
| A2 | Importação | D | O arquivo é grande demais ou tem listas enormes | mitigada | Limite de 1 MB, só `.md`, `.markdown` e `.txt`, e recusa com aviso acima de 500 itens por lista |
| A3 | Telas | I | O código, ou uma biblioteca, tenta enviar o roteiro para fora | mitigada em parte | `connect-src 'none'`, `form-action 'none'` e `img-src 'self'`; o lint barra as chamadas de rede comuns no código do app, com os limites descritos nas [regras](arquitetura/regras.md). A CSP não impede que um script malicioso troque de página levando dados no endereço |
| A4 | Gravação | T/D | O dado salvo está danificado, ou não há espaço para gravar | mitigada | Validação ao carregar, cópia do original e aviso quando não salva. Sem a cópia, nada é gravado por cima até a pessoa escolher |
| A5 | Gravação | T | Duas abas abertas apagam o trabalho uma da outra | mitigada em parte | A aba acompanha as mudanças da outra. Edições ao mesmo tempo ainda valem pela última gravação |
| A6 | Navegador | I | Outra pessoa usa o mesmo computador ou perfil | aceita | Ver R1. O app oferece "Apagar meus dados" |
| A7 | Publicação | T | Uma dependência ou um PR malicioso chega ao site | mitigada | Versões fixas no lock, `npm ci --ignore-scripts`, `npm audit`, Semgrep, gitleaks, Dependabot com 7 dias de espera e `ci` obrigatória. O merge é do dono |
| A8 | Site | S/T | Outro site abre o app dentro de um quadro para enganar a pessoa | mitigada | `frame-ancestors 'none'` |
| A9 | Repositório | I | Um roteiro real entra no repositório público | mitigada em parte | Exemplos fictícios, `.gitignore` e revisão do PR. O gitleaks acha segredos, não dados pessoais |

## Riscos aceitos

- **R1:** os dados não são cifrados no navegador. Quem usa o mesmo perfil do computador pode lê-los.
- **R2:** extensões do navegador podem ler o conteúdo da página.
- **R3:** a IA usada para gerar o roteiro recebe os dados da pessoa. Valem as regras dela. O README avisa; o app ainda não.

Reveja este documento se o app ganhar servidor, login, chamada externa ou outro lugar de gravação.
Nesses casos a trilha também é revista.
