async function generatePix(nome, email, cpf) {
    // URL do backend local
    const BACKEND_URL = 'https://3000-iylqfb1vl6hzje2tkrz0c-d375f734.us2.manus.computer/api/generate-pix';

    try {
        const response = await fetch(BACKEND_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                nome: nome,
                email: email,
                cpf: cpf.replace(/\D/g, '') // Remove pontos e traços do CPF
            })
        });

        const result = await response.json();

        if (!result.success) {
            throw new Error(result.error || 'Erro ao gerar PIX');
        }

        return result.data;
    } catch (error) {
        console.error('Erro ao gerar Pix:', error);
        throw error;
    }
}

function showPixScreen(qrCodeData, copyPaste) {
    const container = document.querySelector('.card.p-6');
    
    // Verifica se o qrCodeData é uma URL ou Base64. Se não for, gera via API externa usando o copyPaste
    let qrCodeImage = qrCodeData;
    if (!qrCodeData || (!qrCodeData.startsWith('http') && !qrCodeData.startsWith('data:image'))) {
        qrCodeImage = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(copyPaste)}`;
    }

    container.innerHTML = `
        <div class="flex flex-col items-center text-center">
            <div class="bg-green-100 p-2 rounded-full mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                </svg>
            </div>
            <h2 class="font-bold text-gray-800 text-lg mb-2">Pagamento Gerado!</h2>
            <p class="text-xs text-gray-500 mb-6">Escaneie o QR Code abaixo ou copie a chave Pix para pagar.</p>
            
            <div class="bg-white p-4 border-2 border-gray-100 rounded-xl mb-6">
                <img src="${qrCodeImage}" alt="QR Code Pix" class="w-48 h-48">
            </div>

            <div class="w-full mb-6">
                <label class="block text-[10px] font-medium text-gray-400 mb-1 text-left">Chave Pix Copia e Cola</label>
                <div class="flex gap-2">
                    <input type="text" readonly value="${copyPaste}" id="pixCopyPaste" class="flex-1 p-3 bg-gray-50 border border-gray-100 rounded-lg text-[10px] focus:outline-none">
                    <button onclick="copyPix()" class="bg-gray-800 text-white px-4 rounded-lg text-xs font-bold">Copiar</button>
                </div>
            </div>

            <div class="w-full p-4 bg-blue-50 rounded-xl text-left flex gap-3 items-start">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-blue-500 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p class="text-[10px] text-blue-700 leading-relaxed">
                    Após o pagamento, o sistema identificará automaticamente e liberará seu acesso em instantes.
                </p>
            </div>
        </div>
    `;
}

function copyPix() {
    const input = document.getElementById('pixCopyPaste');
    input.select();
    document.execCommand('copy');
    alert('Chave Pix copiada!');
}
