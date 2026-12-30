# PayFlow Store

Loja virtual demonstrativa com checkout, API REST e acompanhamento de pedidos e pagamentos.

> **Estado inicial:** projeto em desenvolvimento. A integração com gateway será habilitada após validação da documentação e obtenção de credenciais de sandbox. Até lá, o adaptador de pagamento simulado será identificado explicitamente e não representa uma transação financeira real.

## Objetivo

Demonstrar um fluxo ponta a ponta: catálogo, criação de pedido, início de pagamento, persistência e consulta de status.

## Stack planejada

- Frontend: React + Vite
- Backend: Node.js + Express
- Banco de dados: PostgreSQL (compatível com Neon)
- Contrato da API: REST / OpenAPI
- Testes: Node.js test runner e testes de API

## Estrutura

```text
frontend/   Aplicação React
backend/    API, regras de negócio e persistência
docs/       Documentação técnica
```

## Execução

As instruções completas serão adicionadas junto com a implementação das aplicações. Consulte `.env.example` para as variáveis previstas.

## Segurança

Credenciais privadas permanecem exclusivamente no backend. O frontend não define valores de pagamento nem aprova transações. O status definitivo deverá ser confirmado pelo backend por resposta autenticada da gateway ou webhook validado.

## Uso de inteligência artificial

Ferramentas de IA podem ser usadas como apoio ao planejamento, revisão, testes e documentação. As decisões, alterações e validações devem ser revisadas pelo responsável pelo projeto.

## Licença

Projeto desenvolvido para fins de demonstração técnica.
