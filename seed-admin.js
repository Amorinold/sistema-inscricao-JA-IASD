// seed-admin.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const uri = 'mongodb://127.0.0.1:27017/sistema-inscricao';

const adminSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true }, // hash
  role: { type: String, default: 'admin' },
  createdAt: { type: Date, default: Date.now },
});

const Admin = mongoose.model('Admin', adminSchema, 'admins');

async function run() {
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    console.log('Conectado ao MongoDB');

    const username = 'admin';
    const plainPassword = '1234'; // altera isto para uma senha mais segura!

    // verifica se já existe
    const exists = await Admin.findOne({ username });
    if (exists) {
      console.log('Admin já existe:', exists.username);
      process.exit(0);
    }

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(plainPassword, salt);

    const admin = new Admin({ username, password: hash });
    await admin.save();
    console.log('Admin criado com sucesso:', username);
    process.exit(0);
  } catch (err) {
    console.error('Erro:', err);
    process.exit(1);
  }
}

run();
