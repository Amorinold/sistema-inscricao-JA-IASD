const mongoose = require('mongoose');

const inscricaoSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  fotoPessoa: {
    type: String,
    required: true
  },
  fotoBIFrente: {
    type: String,
    required: true
  },
  fotoBIVerso: {
    type: String,
    required: true
  },
  dadosBI: {
    type: Object,
    required: true
  },
  dataInscricao: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['pendente', 'aprovada', 'rejeitada'],
    default: 'pendente'
  },
  adminId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin',
    required: true
  },
  categoria: {
    type: String,
    enum: ['Aventureiros', 'Desbravadores', 'Embaixadores'],
    required: true
  }
});

module.exports = mongoose.model('Inscricao', inscricaoSchema);
