# Requisitos — CooperDiesel Motors

## Objetivo
Criar um website profissional para uma pequena empresa de mecânica diesel acompanhar cadastros de clientes.

## Requisitos funcionais
1. Painel inicial em português com indicadores de base total, cadastros completos, pendentes e entradas no mês.
2. Lista consultável com busca textual e filtro por status.
3. Criar e editar dados do cliente e contato: nome, telefone, documento, e-mail, cidade, empresa, veículo, placa e observações.
4. Acompanhar o status do cadastro: Completo, Pendente ou Inativo.
5. Mostrar os clientes adicionados ou atualizados mais recentemente e a evolução mensal baseada em registros reais.
6. Permitir exportação da listagem filtrada em CSV.
7. Interface responsiva para desktop e celular, com estados vazios, carregamento e erro.

## Dados e acesso
- Cadastros reais devem ser persistidos no banco de dados do projeto; não semear dados fictícios nessa base.
- Os endpoints dos cadastros devem exigir sessão autenticada. Login da equipe pelo provedor Manus padrão do starter.
- Campos opcionais podem ficar vazios; nome e telefone são obrigatórios.
- Não há exclusão física nesta primeira versão: registros podem ser marcados como inativos para preservar histórico.

## Fora do escopo explícito
Integrações com WhatsApp, faturamento, ordem de serviço, gestão de estoque e automações externas não foram solicitadas.
