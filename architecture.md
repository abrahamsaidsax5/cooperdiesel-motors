# Arquitetura e design — CooperDiesel Motors

## Produto
Painel interno, em português do Brasil, para a equipe da CooperDiesel Motors acompanhar e atualizar seus cadastros de clientes de mecânica diesel. A navegação principal atende ao painel e à lista de clientes, com inclusão, edição, busca, filtro, indicadores, atividade recente e exportação CSV.

## Arquitetura
- Aplicação Web gerenciada, React 19 + TypeScript + Vite no cliente e Express + tRPC no servidor.
- MySQL gerenciado com Drizzle para persistir cadastros; operações de leitura e escrita protegidas por sessão autenticada.
- A tabela de clientes armazena dados de contato e referência do veículo. Não incluir cadastros fictícios na base compartilhada.
- O cliente invalida consultas após inclusões/edições; métricas, histórico recente e gráfico mensal são derivados dos dados retornados pela base.
- O servidor usa validação Zod, consultas Drizzle parametrizadas e permissão de sessão para todas as operações.
- O layout é responsivo e os estilos seguem a folha de estilos global do projeto, sem dependências adicionais.

## Direção visual
Direções consideradas: oficina editorial escura **(0,07)**; oficina acolhedora em marfim e azul-petróleo **(0,05)**; console industrial contemporâneo, funcional e de alto contraste **(0,08)**. Direção escolhida: **console industrial contemporâneo**, uma interface luminosa com trilho de navegação azul-grafite e detalhes em âmbar.

- **Movimento de design:** software industrial utilitário contemporâneo, inspirado em instrumentos de oficina, com acabamento de produto SaaS B2B.
- **Princípios:** hierarquia operacional imediata; informação real sem indicadores inventados; ações primárias sempre visíveis; leitura confortável em monitor e celular.
- **Filosofia de cor:** fundo marfim reduz o cansaço e destaca os dados; azul-grafite transmite estabilidade e confiança mecânica; âmbar sinaliza ação e atenção sem confundir status.
- **Paradigma de layout:** navegação lateral persistente no desktop e área de trabalho ampla, com resumo em primeiro plano, gráfico e integridade do cadastro ao centro e atividade/listagem abaixo; no celular, navegação compacta acima do conteúdo.
- **Elementos de assinatura:** marca geométrica que combina pistão/roda; filete âmbar nas ações-chave; etiquetas de status com fundo suave e texto legível.
- **Interação:** feedback curto e claro, formulários em modal, salvamento com estado de carregamento, foco visível e estados vazios úteis.
- **Animação:** transições discretas de 160–220 ms em hover, abertura de modal e barras; evitar movimento contínuo ou que distraia.
- **Tipografia:** sistema sem serifa de alta legibilidade; títulos semibold com escala compacta, valores de indicador em destaque e metadados menores com contraste suficiente.
- **Essência da marca:** organização profissional dos clientes para uma oficina diesel de pequeno porte; personalidade: técnica, próxima e confiável.
- **Voz:** direta, cordial e prática. Exemplos: “Sua base de clientes, em dia.” e “Revise estes cadastros quando puder.”
- **Marca:** monograma geométrico inspirado em pistão dentro de um aro, seguido do wordmark CooperDiesel Motors.
- **Cor proprietária:** âmbar de oficina, aplicado com parcimônia sobre a base azul-grafite.

## Rotas e infraestrutura
- `/`: painel da CooperDiesel.
- `/404`: tela de rota inexistente do starter.
- Dados duráveis no banco gerenciado do projeto; segredos de conexão apenas no ambiente do servidor.
