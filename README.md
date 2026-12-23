<p align="center">
  <img src="assets/images/icon.png" alt="Marca CooperDiesel Motors" width="92" />
</p>

<h1 align="center">CooperDiesel Motors · Gestão de Clientes</h1>

<p align="center">
  <strong>Uma base de clientes organizada para manter cada atendimento diesel no radar.</strong><br />
  Painel web de cadastro e acompanhamento, pensado para oficinas independentes e operações de pequeno porte.
</p>

---

## O produto

Na rotina de uma oficina diesel, telefone, empresa, veículo e histórico do cliente nem sempre ficam no mesmo lugar. **CooperDiesel Motors** reúne essas informações em um painel de operação simples: a equipe consulta a base, completa cadastros pendentes e atualiza os dados de contato e do veículo sem depender de planilhas dispersas.

A aplicação acompanha o estado de cada registro — **Completo**, **Pendente** ou **Inativo** — e transforma a própria base cadastrada em indicadores e atividade recente. Não há cadastros fictícios: uma instalação nova começa vazia e pronta para receber os dados reais da oficina.

## Recursos

| Recurso | O que a equipe pode fazer |
| --- | --- |
| Visão geral | Acompanhar total de clientes, cadastros completos e pendentes, entradas do mês e atividade recente. |
| Base de clientes | Buscar por nome, empresa, contato, documento, cidade, veículo ou placa; filtrar por status. |
| Cadastro e edição | Registrar contato, CPF/CNPJ, empresa, cidade, veículo, placa, status e observações. |
| Exportação | Baixar em CSV a visualização atual da lista, respeitando a busca e o filtro selecionados. |
| Acesso protegido | Usar operações autenticadas para ler e alterar dados de clientes. |
| Uso em diferentes telas | Interface adaptável a computadores, tablets e celulares. |

**Status cadastrais:** `Completo` indica que a equipe marcou o registro como completo; `Pendente` sinaliza informação que ainda precisa de conferência; `Inativo` preserva o registro sem tratá-lo como ativo na operação. A versão atual não exclui clientes fisicamente.

## Para quem é

O produto atende proprietários e gestores de oficinas diesel, consultores de atendimento e pequenas equipes que precisam manter contatos e veículos vinculados aos clientes. Foi concebido para a rotina de uma operação enxuta: leitura rápida, poucos passos para atualizar um cadastro e visibilidade imediata do que precisa de atenção.

## Arquitetura

```mermaid
flowchart LR
    E[Equipe da oficina] --> UI[React + TypeScript\nPainel responsivo]
    UI --> API[tRPC sobre Express]
    API --> AUTH[Procedures protegidos\nSessão Manus]
    API --> DBL[Consultas Drizzle]
    DBL --> MYSQL[(MySQL gerenciado)]
    UI --> CSV[Exportação CSV no navegador]
```

A aplicação separa interface, validação e persistência. O cliente invalida a lista após inclusões e edições; indicadores, gráfico mensal e atividade recente são calculados a partir dos registros retornados pelo servidor. A camada tRPC valida entradas com Zod, e o Drizzle executa as consultas MySQL parametrizadas.

### Modelo de dados

A tabela `customers` registra nome e contato, empresa, documento, cidade, veículo, placa, observações, status e datas de criação/atualização. Nome e telefone são obrigatórios; os demais dados podem ser preenchidos conforme a necessidade do atendimento. As mudanças de status não removem o registro.

A base atual é única por instalação do produto. Não há, nesta versão, particionamento multiempresa, ordens de serviço, faturamento, integração com WhatsApp, lembretes automáticos ou permissões por cliente. A listagem carrega os registros da instalação de uma vez; paginação pode ser adicionada se o volume crescer.

## Tecnologias

- **Frontend:** React 19, TypeScript, Vite e Tailwind CSS.
- **Interface:** Lucide React e componentes acessíveis baseados em Radix UI.
- **API:** Node.js, Express e tRPC.
- **Validação e persistência:** Zod, Drizzle ORM e MySQL compatível.
- **Testes:** Vitest.
- **Gerenciador de pacotes:** pnpm `10.18.0`.

## Executar em desenvolvimento

### Pré-requisitos

- Node.js compatível com Vite 7.
- pnpm `10.18.0`.
- Uma instância MySQL compatível e uma `DATABASE_URL` válida.
- Valores de sessão e OAuth necessários pelo runtime Manus para autenticação.

### Instalação

```bash
git clone <URL_DO_REPOSITORIO>
cd cooperdiesel
corepack enable
corepack prepare pnpm@10.18.0 --activate
pnpm install --frozen-lockfile
```

Configure os valores de ambiente **somente no servidor**, sem adicioná-los ao Git. No ambiente Manus, as variáveis de infraestrutura do projeto são injetadas pelo runtime. Fora dele, o fluxo de autenticação exige configurar um provedor compatível e os valores de projeto esperados pelo starter, incluindo `DATABASE_URL`, `MANUS_PROJECT_ID`, `MANUS_JWT_SECRET`, `MANUS_OAUTH_API_URL` e `MANUS_OAUTH_PORTAL_URL`; a interface também depende da configuração pública servida por `/api/platform/config.js`. Não coloque strings reais, tokens ou DSNs neste README ou em arquivos versionados.

Aplique as migrações versionadas e inicie a aplicação:

```bash
pnpm db:migrate
pnpm dev
```

Por padrão, o servidor de desenvolvimento utiliza a porta `3000`; também respeita a variável `PORT`. A aplicação responde a `GET /api/health` para verificação de disponibilidade.

## Verificações

```bash
pnpm check   # verificação de tipos TypeScript
pnpm test    # testes automatizados
pnpm build   # artefatos frontend e servidor para produção
```

A migração da tabela de clientes está em `drizzle/0001_create_customers.sql`. Para alterações futuras, atualize `drizzle/schema.ts`, gere e revise uma migração antes de aplicá-la. O banco compartilhado não deve ser usado para testes com escrita: valide fluxos de gravação em ambiente isolado.

## Segurança e dados

- A API de clientes exige uma sessão autenticada; não é uma API pública de contatos.
- Dados como telefone, documento, e-mail e observações são informações de clientes. Restrinja o acesso ao projeto e mantenha segredos fora do código e do histórico Git.
- A exportação CSV é iniciada pelo usuário e inclui somente os clientes visíveis após busca e filtros.
- Desativar um cadastro preserva o histórico; não há ação de exclusão física nesta versão.
- A base de desenvolvimento e a versão publicada de uma instalação podem compartilhar o mesmo banco gerenciado. Faça testes com escrita somente em banco isolado.

## Estado do projeto

Pronto para cadastro, busca, filtros, edição, status, indicadores e exportação CSV. A experiência atual cobre a organização da base de clientes; ela não substitui um sistema de ordem de serviço ou ERP automotivo.

---

<p align="center"><strong>CooperDiesel Motors</strong> · Gestão simples. Oficina em movimento.</p>
