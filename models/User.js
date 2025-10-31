const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  nome: {
    type: String,
    required: true
  },
  telefone: {
    type: String,
    required: true
  },
  dataNascimento: {
    type: Date,
    required: true
  },
  idade: {
    type: Number,
    required: true
  },
  categoria: {
    type: String,
    enum: ['Aventureiros', 'Desbravadores', 'Embaixadores'],
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('User', userSchema);
