# Salon Booking System - TODO

## Backend & Database

- [x] Criar modelos de dados (Services, BusinessHours, Bookings, Payments, Users)
- [x] Implementar queries de banco de dados
- [x] Criar APIs de agendamento (listar serviços, verificar disponibilidade)
- [x] Criar APIs de pagamento (criar sessão Stripe, webhook de confirmação)
- [x] Criar APIs administrativas (autenticação admin, gerenciar agendamentos)
- [x] Implementar sistema de expiração de pagamento (5 minutos)
- [x] Criar sistema de geração de QR code para check-in

## Frontend - Landing Page

- [x] Criar layout da landing page com hero section
- [x] Exibir serviços com preços
- [x] Implementar call-to-action para agendamento
- [x] Design elegante e responsivo

## Frontend - Fluxo de Reserva

- [x] Criar modal/página de seleção de serviço
- [x] Implementar seletor de data com calendário
- [x] Implementar seletor de horário disponível
- [x] Criar formulário de dados do cliente (nome, telefone)
- [x] Implementar validação de disponibilidade em tempo real

## Frontend - Checkout & Pagamento

- [x] Integrar Stripe para pagamento
- [x] Criar interface de checkout (PIX, cartão crédito, débito)
- [x] Implementar expiração de pagamento (5 minutos)
- [x] Criar página de confirmação pós-pagamento
- [x] Gerar e exibir QR code de check-in

## Frontend - Painel Administrativo

- [x] Criar layout do painel admin com autenticação
- [x] Implementar login admin (email e senha)
- [x] Criar dashboard com listagem de agendamentos
- [x] Implementar visualização de status de pagamento
- [x] Criar interface de configuração de horários
- [x] Implementar gerenciamento de dias abertos/fechados
- [x] Criar funcionalidade de edição/cancelamento de agendamentos

## Integração & Testes

- [ ] Testar fluxo completo de agendamento
- [ ] Testar sistema de disponibilidade
- [ ] Testar integração com Stripe
- [ ] Testar painel administrativo
- [ ] Testes unitários com Vitest

## Deploy & Finalização

- [ ] Criar checkpoint final
- [ ] Criar página web estática de apresentação dos resultados

## Melhorias Solicitadas

- [x] Implementar date picker elegante para seleção de datas
- [x] Adicionar horários disponíveis realistas no fluxo de reservas em configurações do admin
- [x] Adicionar funcionalidade na coluna de ações para atualizar status de pagamento
- [x] Criar filtros avançados no painel admin (pagamento, status)
- [x] Adicionar funcionalidade coluna de ações para atualizar status dos agendamentos
- [x] Implementar filtro por página com rota back-end (query params)
- [x] Implementar relatórios com gráficos (shadcn-ui charts)
- [x] UI Mobile do Admin melhorada (Scroll de tabelas, dropdowns suspensos, grid 2x2)
- [x] Redesign da Landing Page (Hero glassmorphism, logo SVG, rodapé completo)
- [x] Sistema de Taxas Dinâmicas de Agendamento (cobrança configurada por serviço)
- [x] Melhorar processo de Build do Backend (substituindo esbuild por tsup)

## Backend - Painel Administrativo (Faltante)

- [x] Implementar rota GET/PUT /admin/business-hours
- [x] Implementar rota GET/POST/DELETE /admin/closed-days
- [x] Criar Controller e Services para configurações do Admin
- [x] Implementar CRUD de Serviços (Listar, Criar, Atualizar, Deletar)
