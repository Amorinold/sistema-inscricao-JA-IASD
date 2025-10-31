const mongoose = require('mongoose');
const Admin = require('../models/Admin');
const bcrypt = require('bcryptjs');

mongoose.connect('mongodb://localhost:27017/sistema-inscricao', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

async function createAdmin() {
  try {
    // Verificar se já existe um admin
    const existingAdmin = await Admin.findOne();
    if (existingAdmin) {
      console.log('Já existe um administrador no sistema.');
      process.exit(0);
    }

    // Criar admin padrão
    const admin = new Admin({
      username: 'admin',
      password: 'admin123' // Senha será hasheada pelo pre-save hook
    });

    await admin.save();
    console.log('Administrador criado com sucesso!');
    console.log('Usuário: admin');
    console.log('Senha: admin123');
    console.log('ALTERE ESTA SENHA APÓS O PRIMEIRO LOGIN!');
    
    process.exit(0);
  } catch (error) {
    console.error('Erro ao criar administrador:', error);
    process.exit(1);
  }
}

createAdmin();