# Backend DrakePay - Integração PIX

Backend Node.js/Express para integração segura com a API da DrakePay, resolvendo problemas de CORS e protegendo credenciais sensíveis.

## 📋 Características

- ✅ Integração com API DrakePay v2.1
- ✅ Suporte completo a PIX
- ✅ CORS habilitado para requisições do front-end
- ✅ Credenciais protegidas no servidor
- ✅ Endpoints para gerar PIX, verificar pagamentos e consultar saldo
- ✅ Webhook seguro com validação de IP de origem
- ✅ Tratamento de erros robusto

## 🚀 Instalação

### Pré-requisitos
- Node.js 14+ instalado
- npm ou pnpm

### Passos

1. **Instalar dependências:**
```bash
cd backend
pnpm install
# ou
npm install
```

2. **Configurar credenciais:**
As credenciais já estão configuradas no arquivo `server.js`:
- **Client ID:** `dp_d3fba0db747847723411787d17d05369`
- **Client Secret:** `dps_f1a3baa0803832e60dff128ea9592cdb06751221385714beb4dfd49e3579e0bb`
- **API URL:** `https://api.drakepay.app/api`

3. **Iniciar o servidor:**
```bash
pnpm start
# ou
npm start
```

O servidor iniciará na porta **3000** por padrão.

## 📡 Endpoints

### 1. Gerar PIX
**POST** `/api/generate-pix`

Cria uma transação PIX e retorna o QR Code e chave Pix copia e cola.

**Request:**
```json
{
  "nome": "João Silva",
  "email": "joao@email.com",
  "cpf": "12345678909"
}
```

**Response (Sucesso):**
```json
{
  "success": true,
  "data": {
    "qr_code": "00020126580014br.gov.bcb.pix...",
    "pix_code": "00020126580014br.gov.bcb.pix...",
    "transaction_id": "trx_abc123",
    "amount": 20.00
  }
}
```

### 2. Verificar Status do Pagamento
**GET** `/api/check-payment/:transactionId`

Verifica o status de uma transação PIX.

**Response:**
```json
{
  "success": true,
  "data": {
    "status": "completed|pending|failed",
    "transaction_id": "trx_abc123",
    "amount": 20.00
  }
}
```

### 3. Consultar Saldo
**GET** `/api/balance`

Retorna o saldo disponível na conta DrakePay.

**Response:**
```json
{
  "success": true,
  "data": {
    "balance": 1000.00,
    "currency": "BRL"
  }
}
```

### 4. Webhook (Receber Notificações)
**POST** `/webhook/drakepay`

Endpoint para receber notificações automáticas da DrakePay sobre mudanças no status de transações.

**Segurança:** Este endpoint valida automaticamente o IP de origem (72.61.131.93) para garantir que apenas a DrakePay possa enviar webhooks.

**Payload Recebido:**
```json
{
  "transaction_id": "trx_abc123",
  "status": "completed",
  "amount": 20.00
}
```

## 🔧 Configuração do Front-end

No arquivo `js/payment.js`, a URL do backend está configurada como:
```javascript
const BACKEND_URL = 'http://localhost:3000/api/generate-pix';
```

### Para Produção:
Altere a URL para o seu servidor em produção:
```javascript
const BACKEND_URL = 'https://seu-dominio.com/api/generate-pix';
```

## 🌐 Variáveis de Ambiente (Opcional)

Você pode usar variáveis de ambiente para configurar a porta:
```bash
PORT=8080 npm start
```

## 📝 Fluxo de Funcionamento

1. **Front-end** envia requisição POST para `/api/generate-pix` com nome, e-mail e CPF do cliente
2. **Back-end** recebe a requisição e valida os dados
3. **Back-end** obtém token JWT da DrakePay via `/auth/login`
4. **Back-end** faz requisição autenticada para `/payments/deposit` da API da DrakePay
5. **DrakePay** retorna dados do PIX (QR Code, chave Pix, transaction_id)
6. **Back-end** retorna os dados para o front-end
7. **Front-end** exibe o QR Code e chave Pix para o usuário
8. **DrakePay** envia webhook para `/webhook/drakepay` quando o pagamento é confirmado
9. **Back-end** processa o webhook e atualiza o status da transação

## 🔒 Segurança

- ✅ Credenciais armazenadas apenas no servidor (nunca expostas ao front-end)
- ✅ CORS configurado para aceitar requisições do front-end
- ✅ Autenticação JWT com DrakePay via HTTPS
- ✅ Validação de entrada de dados (nome, e-mail, CPF)
- ✅ Validação de IP de origem dos webhooks (72.61.131.93)
- ✅ Tratamento de erros sem exposição de dados sensíveis

## 📍 Informações de IP

### IP do Cliente (Seu Servidor)
- **IPv6:** `2804:14c:174:4260:b8a8:36fd:b52c:bcec`
- Este é o IP do seu servidor/cliente que fará requisições à API da DrakePay
- Não é necessário configurar whitelist na DrakePay para este IP

### IP de Origem dos Webhooks (DrakePay)
- **IPv4:** `72.61.131.93`
- Todos os webhooks da DrakePay são enviados exclusivamente deste IP
- O servidor valida automaticamente este IP para garantir segurança

## 🐛 Troubleshooting

### Erro: "CORS error"
- Certifique-se de que o back-end está rodando na porta 3000
- Verifique se o CORS está habilitado no servidor

### Erro: "Invalid credentials"
- Verifique se o Client ID e Client Secret estão corretos
- Confirme que as credenciais têm permissão para criar transações

### Erro: "Connection refused"
- Verifique se o servidor está rodando: `npm start`
- Confirme a porta correta (padrão: 3000)

### Erro: "Webhook Forbidden (403)"
- O IP de origem não é 72.61.131.93
- Verifique se está usando o endpoint correto da DrakePay em produção

## 📞 Suporte

Para mais informações sobre a API da DrakePay, visite:
- **Documentação Oficial:** https://drakepay.app/docs
- **Base URL (Produção):** https://api.drakepay.app/api
- **API Version:** 2.1

## 📄 Licença

Propriedade do usuário. Todos os direitos reservados.
