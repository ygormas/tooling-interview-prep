# 0004 — Camadas, portas e um arquivo por caso de uso

- Data: 2026-12-28
- Origem: claude · 2026-12-28
- Status: aceita, com o merge do PR que traz este arquivo
- Substitui: [0001](0001-stack-e-regra-de-dependencia.md)

## Contexto

O ADR 0001 registrou um desvio da trilha M: sem interface de porta, sem casos de uso separados e com
quase todo o app em um arquivo de 2.902 linhas. O dono pediu a melhoria em 28/12/2026. Os fluxos
principais ganharam testes no navegador antes da mudança.

## Decisão

A stack continua a mesma: TypeScript, React, Vite, Vitest e oxlint. O código passa a ter seis pastas em
`src/`: `dominio`, `conteudo`, `portas`, `casos`, `adaptadores` e `tela`. As regras estão em
[docs/arquitetura/regras.md](../arquitetura/regras.md), e o `npm run lint` as verifica.

- **Portas:** `StoragePort` guarda as vagas, e `OutputPort` copia e baixa texto. `src/main.tsx` entrega
  as versões do navegador à tela.
- **Casos de uso:** funções puras, um arquivo por caso, testadas sem navegador.
- **Telas:** componentes pequenos. O estado fica no hook `useStudio` e chega a eles por um contexto do
  React.

O formato salvo não mudou.

## Alternativas consideradas

- **`dependency-cruiser`:** é o que o Command Center usa. Traria mais uma dependência, e o oxlint já
  cobre os imports com uma regra por pasta.
- **Biblioteca de estado:** o contexto do React basta para uma tela por vez e um só usuário.
- **Dividir o estado por tela:** as telas compartilham a vaga aberta, o debriefing e as janelas.
  Separar agora criaria sincronização sem ganho.

## Consequências

- Trocar o armazenamento exige só um adaptador novo. Login ou servidor continuam pedindo decisão do dono.
- `useStudio` ainda reúne o estado de todas as telas, em cerca de 290 linhas. Toda mudança de estado
  redesenha a tela aberta, como antes.
- Pasta nova em `src/` só herda as regras gerais. Se for uma camada, entra no `.oxlintrc.json`, na
  tabela das regras e no teste.
