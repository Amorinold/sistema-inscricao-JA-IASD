const express = require('express');
const router = express.Router();
const multer = require('multer');
const Tesseract = require('tesseract.js');
const User = require('../models/User');
const Inscricao = require('../models/Inscricao');
const { calcularIdadeECategoria } = require('../utils/categoriaHelper');
const path = require('path');
const fs = require('fs');

// Configurar multer para a API
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});

// Rota para processar inscrição
router.post('/inscricao', upload.fields([
  { name: 'fotoPessoa', maxCount: 1 },
  { name: 'fotoBIFrente', maxCount: 1 },
  { name: 'fotoBIVerso', maxCount: 1 }
]), async (req, res) => {
  try {
    console.log('📨 Recebendo inscrição...');
    console.log('📁 Arquivos recebidos:', req.files);
    console.log('📋 Dados do formulário:', req.body);

    // Validar dados obrigatórios
    const { nome, telefone, dataNascimento, adminId } = req.body;

    if (!nome || !telefone || !dataNascimento || !adminId) {
      return res.status(400).json({
        success: false,
        message: 'Todos os campos são obrigatórios'
      });
    }

    // Validar se todas as fotos foram enviadas
    if (!req.files || !req.files.fotoPessoa || !req.files.fotoBIFrente || !req.files.fotoBIVerso) {
      return res.status(400).json({
        success: false,
        message: 'Todas as fotos são obrigatórias'
      });
    }

    // Calcular idade e categoria
    const { idade, categoria } = calcularIdadeECategoria(dataNascimento);

    if (categoria === 'Fora da faixa etária') {
      // Limpar arquivos enviados
      Object.values(req.files).forEach(fileArray => {
        fileArray.forEach(file => {
          fs.unlinkSync(file.path);
        });
      });

      return res.status(400).json({
        success: false,
        message: 'Idade fora da faixa etária permitida (4-22 anos)'
      });
    }

    // Processar BI com OCR
    let dadosBI = {};
    try {
      console.log('🔍 Processando OCR do BI...');

      // Processar frente do BI
      const resultadoFrente = await Tesseract.recognize(
        req.files.fotoBIFrente[0].path,
        'por',
        { logger: m => console.log(m) }
      );

      // Processar verso do BI
      const resultadoVerso = await Tesseract.recognize(
        req.files.fotoBIVerso[0].path,
        'por',
        { logger: m => console.log(m) }
      );

      // Combinar dados
      dadosBI = {
        ...extrairDadosBIFrente(resultadoFrente.data.text),
        ...extrairDadosBIVerso(resultadoVerso.data.text),
        idadeCalculada: idade,
        categoria: categoria,
        textoCompletoFrente: resultadoFrente.data.text,
        textoCompletoVerso: resultadoVerso.data.text
      };

      console.log('✅ OCR processado com sucesso');
      console.log('📄 Dados extraídos:', dadosBI);

    } catch (error) {
      console.error('❌ Erro no OCR:', error);
      // Não falhar se o OCR der erro, apenas continuar com dados básicos
      dadosBI = {
        nome: nome, // Usar nome do formulário como fallback
        idadeCalculada: idade,
        categoria: categoria,
        erroOCR: 'Não foi possível extrair dados automaticamente'
      };
    }

    // Salvar usuário no banco de dados
    const user = new User({
      nome,
      telefone,
      dataNascimento: new Date(dataNascimento),
      idade,
      categoria
    });

    await user.save();
    console.log('✅ Usuário salvo no banco:', user._id);

    // Salvar inscrição completa
    const inscricao = new Inscricao({
      userId: user._id,
      adminId: adminId,
      fotoPessoa: req.files.fotoPessoa[0].path,
      fotoBIFrente: req.files.fotoBIFrente[0].path,
      fotoBIVerso: req.files.fotoBIVerso[0].path,
      dadosBI: dadosBI,
      categoria: categoria,
      status: 'pendente'
    });

    await inscricao.save();
    console.log('✅ Inscrição salva no banco:', inscricao._id);

    // Resposta de sucesso
    res.json({
      success: true,
      message: 'Inscrição realizada com sucesso!',
      inscricaoId: inscricao._id,
      dadosExtraidos: dadosBI,
      categoria: categoria
    });

  } catch (error) {
    console.error('❌ Erro ao processar inscrição:', error);

    // Limpar arquivos em caso de erro
    if (req.files) {
      Object.values(req.files).forEach(fileArray => {
        fileArray.forEach(file => {
          if (fs.existsSync(file.path)) {
            fs.unlinkSync(file.path);
          }
        });
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erro interno ao processar inscrição'
    });
  }
});

// Funções de extração de dados do BI (manter as que já existem)
function extrairDadosBIFrente(texto) {
  const dados = {
    nome: extrairPadrao(texto, /nome[\s:]*([^\n]+)/i) ||
          extrairPadrao(texto, /([A-Z][A-Z\s]+\s[A-Z][A-Z\s]+)/),
    numeroDocumento: extrairPadrao(texto, /(?:bi|bilhete|identidade|documento|nº|numero)[\s:]*([A-Z0-9]+)/i),
    dataNascimento: extrairPadrao(texto, /(?:nascimento|nasc\.|data.nasc|nascido)[\s:]*([0-9]{2}\/[0-9]{2}\/[0-9]{4})/i),
    naturalidade: extrairPadrao(texto, /naturalidade[\s:]*([^\n]+)/i),
    dataEmissao: extrairPadrao(texto, /(?:emissão|emissao|data.emiss|emitido)[\s:]*([0-9]{2}\/[0-9]{2}\/[0-9]{4})/i),
    dataValidade: extrairPadrao(texto, /(?:validade|data.validade)[\s:]*([0-9]{2}\/[0-9]{2}\/[0-9]{4})/i)
  };
  return dados;
}

function extrairDadosBIVerso(texto) {
  const dados = {
    nomePai: extrairPadrao(texto, /(?:pai|nome.do.pai)[\s:]*([^\n]+)/i),
    nomeMae: extrairPadrao(texto, /(?:mãe|mae|nome.da.mae)[\s:]*([^\n]+)/i),
    residencia: extrairPadrao(texto, /(?:residência|residencia|morada)[\s:]*([^\n]+)/i)
  };
  return dados;
}

function extrairPadrao(texto, regex) {
  const match = texto.match(regex);
  return match ? match[1].trim() : 'Não identificado';
}

module.exports = router;
