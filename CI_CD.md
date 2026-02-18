# Guia de CI/CD - Salon Booking System

Este documento explica o que é CI/CD, como ele foi configurado neste projeto e como utilizá-lo.

## O que é CI/CD?

**CI (Continuous Integration - Integração Contínua)** é a prática de automatizar a integração de alterações de código de vários colaboradores em um único projeto de software. O objetivo é encontrar e corrigir bugs mais rapidamente, melhorar a qualidade do software e reduzir o tempo de validação e lançamento de novas atualizações.

**CD (Continuous Delivery/Deployment - Entrega/Implantação Contínua)** é a extensão da integração contínua. Ele garante que você possa liberar novas alterações para seus clientes de forma rápida e sustentável. Isso significa que, além de ter testado automaticamente sua aplicação (CI), você também automatizou o processo de liberação (CD).

## Pipeline Implementado

Atualmente, implementamos um pipeline de **CI (Integração Contínua)** focado no **Backend**.

### Workflow: Backend CI (`.github/workflows/ci-backend.yml`)

Este workflow é acionado automaticamente em duas situações:

1.  **Push** para as branches `main` ou `master` (quando há alterações na pasta `backend/`).
2.  **Pull Request** para as branches `main` ou `master` (quando há alterações na pasta `backend/`).

#### Etapas do Workflow:

1.  **Checkout**: Baixa o código do repositório.
2.  **Setup Node.js**: Instala o ambiente Node.js (versão 20).
3.  **Install pnpm**: Instala o gerenciador de pacotes `pnpm`.
4.  **Setup Cache**: Configura cache para tornar as instalações futuras mais rápidas.
5.  **Install Dependencies**: Instala as dependências do projeto com `pnpm install --frozen-lockfile` (garantindo que as versões exatas do `lockfile` sejam usadas).
6.  **Type Check**: Executa `pnpm check` (que roda `tsc --noEmit`). Isso verifica se há erros de tipagem no código TypeScript.
7.  **Build**: Executa `pnpm build` para garantir que o projeto pode ser compilado/transpilado sem erros.

## Como Usar

Não é necessária nenhuma ação manual para "usar" o CI no dia a dia, pois ele é automático.

1.  **Trabalhe normalmente**: Crie suas features e correções.
2.  **Abra um Pull Request**: Quando você abrir um PR no GitHub, o CI rodará automaticamente.
3.  **Verifique o Status**: No GitHub, você verá um ícone (✅ ou ❌) indicando se o seu código passou nas verificações. Se falhar, clique em "Details" para ver o log de erro e corrigir o problema antes de fazer o merge.

## Próximos Passos (Evolução)

Para tornar este pipeline mais robusto, recomenda-se:

1.  **Adicionar Testes Automatizados**: Criar scripts de teste (Unitários e Integração) no `package.json` (ex: `test`) e adicionar uma etapa no workflow para rodá-los.
2.  **Linting**: Adicionar uma etapa de verificação de estilo de código (ex: ESLint/Prettier) para garantir consistência.
3.  **CD (Deployment)**: Configurar uma etapa extra que, após o sucesso do Build na branch `main`, faça o deploy automático para a sua hospedagem (ex: Vercel, Railway, AWS).
