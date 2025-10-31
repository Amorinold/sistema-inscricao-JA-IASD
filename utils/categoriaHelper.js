// Função para calcular idade e categoria
function calcularIdadeECategoria(dataNascimento) {
    const hoje = new Date();
    const nascimento = new Date(dataNascimento);

    let idade = hoje.getFullYear() - nascimento.getFullYear();
    const mesAtual = hoje.getMonth();
    const diaAtual = hoje.getDate();
    const mesNascimento = nascimento.getMonth();
    const diaNascimento = nascimento.getDate();

    if (mesAtual < mesNascimento ||
        (mesAtual === mesNascimento && diaAtual < diaNascimento)) {
        idade--;
    }

    let categoria;
    if (idade >= 4 && idade <= 9) {
        categoria = 'Aventureiros';
    } else if (idade >= 10 && idade <= 15) {
        categoria = 'Desbravadores';
    } else if (idade >= 16 && idade <= 22) {
        categoria = 'Embaixadores';
    } else {
        categoria = 'Fora da faixa etária';
    }

    return { idade, categoria };
}

// Função para obter informações da categoria
function getInfoCategoria(categoria) {
    const infoCategorias = {
        'Aventureiros': {
            faixaEtaria: '4 aos 9 anos',
            cor: 'primary',
            logo: '/img/logos/aventureiros.jpeg',
            descricao: 'Programa para crianças que gostam de aventuras e descobertas',
            corHex: '#FF6B35',
            corClara: '#FFF3EF'
        },
        'Desbravadores': {
            faixaEtaria: '10 aos 15 anos',
            cor: 'success',
            logo: '/img/logos/desbravadores.png',
            descricao: 'Programa para jovens aventureiros em busca de desafios',
            corHex: '#2E8B57',
            corClara: '#F0F8F4'
        },
        'Embaixadores': {
            faixaEtaria: '16 aos 22 anos',
            cor: 'info',
            logo: '/img/logos/embaixadores.jpeg',
            descricao: 'Programa para jovens líderes e embaixadores',
            corHex: '#4169E1',
            corClara: '#F0F5FF'
        }
    };

    return infoCategorias[categoria] || {
        faixaEtaria: 'Fora da faixa',
        cor: 'secondary',
        logo: '/img/logos/default.png',
        descricao: 'Idade fora da faixa etária dos programas',
        corHex: '#6C757D',
        corClara: '#F8F9FA'
    };
}

module.exports = {
    calcularIdadeECategoria,
    getInfoCategoria
};
