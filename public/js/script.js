let stream = null;
let fotoPessoaData = null;

// Inicializar câmera
async function iniciarCamera() {
    try {
        stream = await navigator.mediaDevices.getUserMedia({ 
            video: { width: 400, height: 300 } 
        });
        document.getElementById('video').srcObject = stream;
    } catch (error) {
        console.error('Erro ao acessar câmera:', error);
        alert('Não foi possível acessar a câmera. Verifique as permissões.');
    }
}

// Capturar foto
document.getElementById('capturarFoto').addEventListener('click', () => {
    const video = document.getElementById('video');
    const canvas = document.getElementById('canvas');
    const ctx = canvas.getContext('2d');
    
    ctx.drawImage(video, 0, 0, 400, 300);
    
    const fotoCapturada = document.getElementById('fotoCapturada');
    fotoCapturada.src = canvas.toDataURL('image/jpeg');
    fotoCapturada.style.display = 'block';
    
    document.getElementById('salvarFoto').style.display = 'block';
    fotoPessoaData = canvas.toDataURL('image/jpeg');
});

// Salvar foto da pessoa
document.getElementById('salvarFoto').addEventListener('click', async () => {
    try {
        const response = await fetch('/upload/foto-pessoa', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ image: fotoPessoaData })
        });
        
        const result = await response.json();
        if (result.success) {
            alert('Foto salva com sucesso!');
        } else {
            alert('Erro ao salvar foto: ' + result.error);
        }
    } catch (error) {
        alert('Erro: ' + error.message);
    }
});

// Preview da foto do BI
document.getElementById('fotoBI').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const preview = document.getElementById('previewBI');
            preview.src = e.target.result;
            preview.style.display = 'block';
            document.getElementById('processarBI').style.display = 'block';
        };
        reader.readAsDataURL(file);
    }
});

// Processar BI
document.getElementById('processarBI').addEventListener('click', async () => {
    const fileInput = document.getElementById('fotoBI');
    const file = fileInput.files[0];
    
    if (!file) {
        alert('Por favor, selecione uma foto do BI');
        return;
    }

    const formData = new FormData();
    formData.append('fotoBI', file);

    try {
        const response = await fetch('/upload/bi', {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        if (result.success) {
            exibirDadosBI(result.dados);
        } else {
            alert('Erro ao processar BI: ' + result.error);
        }
    } catch (error) {
        alert('Erro: ' + error.message);
    }
});

// Exibir dados do BI
function exibirDadosBI(dados) {
    const divDados = document.getElementById('dadosBI');
    const resultados = document.getElementById('resultados');
    
    let html = `
        <p><strong>Nome:</strong> ${dados.dadosExtraidos.nome}</p>
        <p><strong>Número do BI:</strong> ${dados.dadosExtraidos.numeroBI}</p>
        <p><strong>Data de Nascimento:</strong> ${dados.dadosExtraidos.dataNascimento}</p>
        <p><strong>Naturalidade:</strong> ${dados.dadosExtraidos.naturalidade}</p>
        <p><strong>Data de Emissão:</strong> ${dados.dadosExtraidos.dataEmissao}</p>
        <p><strong>Data de Validade:</strong> ${dados.dadosExtraidos.dataValidade}</p>
        <hr>
        <p><strong>Texto Completo:</strong></p>
        <pre>${dados.textoCompleto}</pre>
    `;
    
    divDados.innerHTML = html;
    resultados.style.display = 'block';
}

// Iniciar quando a página carregar
window.addEventListener('load', iniciarCamera);