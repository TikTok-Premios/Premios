const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Configurações da DrakePay
const DRAKEPAY_API_URL = 'https://api.drakepay.app/api';
const CLIENT_ID = 'dp_d3fba0db747847723411787d17d05369';
const CLIENT_SECRET = 'dps_f1a3baa0803832e60dff128ea9592cdb06751221385714beb4dfd49e3579e0bb';
const DRAKEPAY_WEBHOOK_IP = '72.61.131.93';

// Middleware
app.use(cors());
app.use(express.json());

// Servir arquivos estáticos do frontend (Início, Meio e Fim)
app.use(express.static(path.join(__dirname, 'public')));

// Rota Raiz - Garante que o index.html seja servido
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// --- API ENDPOINTS ---

// Rota para gerar PIX
app.post('/api/generate-pix', async (req, res) => {
    try {
        const { nome, email, cpf } = req.body;

        if (!nome || !email || !cpf) {
            return res.status(400).json({ error: 'Nome, E-mail e CPF são obrigatórios' });
        }

        // 1. Obter Token
        const authResponse = await fetch(`${DRAKEPAY_API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                client_id: CLIENT_ID,
                client_secret: CLIENT_SECRET
            })
        });
        const authData = await authResponse.json();
        
        if (!authData.success) {
            throw new Error(authData.error || 'Falha na autenticação com DrakePay');
        }

        const token = authData.token;

        // 2. Criar Cobrança
        const payload = {
            amount: 20.00,
            external_id: `pedido_${Date.now()}`,
            payer: {
                name: nome,
                email: email,
                document: cpf.replace(/\D/g, '')
            }
        };

        const response = await fetch(`${DRAKEPAY_API_URL}/payments/deposit`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            return res.status(400).json({
                success: false,
                error: data.error || 'Erro na DrakePay',
                details: data
            });
        }

        res.json({
            success: true,
            data: {
                qr_code: data.qrcode,
                pix_code: data.qrcode,
                transaction_id: data.transactionId,
                amount: data.amount / 100
            }
        });

    } catch (error) {
        console.error('Erro no servidor:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Rota para verificar status de pagamento
app.get('/api/check-payment/:transactionId', async (req, res) => {
    try {
        const { transactionId } = req.params;
        
        // Obter Token
        const authResponse = await fetch(`${DRAKEPAY_API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ client_id: CLIENT_ID, client_secret: CLIENT_SECRET })
        });
        const authData = await authResponse.json();
        const token = authData.token;

        const response = await fetch(`${DRAKEPAY_API_URL}/transactions/getStatusTransac?transactionId=${transactionId}`, {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        const data = await response.json();
        res.json({ success: true, data });

    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Rota para Webhook (Segurança com IP)
app.post('/webhook/drakepay', (req, res) => {
    const clientIP = (req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.ip);
    if (clientIP !== DRAKEPAY_WEBHOOK_IP) {
        console.warn(`[Webhook] IP não autorizado: ${clientIP}`);
        return res.status(403).json({ error: 'Forbidden' });
    }
    console.log(`[Webhook] Recebido:`, req.body);
    res.status(200).json({ received: true });
});

// Fallback para qualquer outra rota servir o index.html
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`🚀 Servidor Unificado Final rodando na porta ${PORT}`);
    console.log(`🔗 Link Local: http://localhost:${PORT}`);
});
