const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const bcrypt = require('bcryptjs');
const flash = require('connect-flash');
const path = require('path');
const ejs = require('ejs');

const app = express();
const PORT = process.env.PORT || 3000;

// Conexão MongoDB
mongoose.connect('mongodb://localhost:27017/sistema-inscricao')
  .then(() => console.log('✅ MongoDB conectado'))
  .catch(err => console.error('❌ MongoDB error:', err));

// Middlewares básicos
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static('public'));

// Sessão simplificada
app.use(session({
  secret: 'debug-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 24 * 60 * 60 * 1000,
    sameSite: 'Lax'
  }
}));

app.use(passport.initialize());
app.use(passport.session());
app.use(flash());

// Template engine
app.engine('html', ejs.renderFile);
app.set('view engine', 'html');
app.set('views', path.join(__dirname, 'views'));

// Models
const Admin = require('./models/Admin');

// Estratégia Passport
passport.use(new LocalStrategy(
  async (username, password, done) => {
    try {
      console.log('🔐 Tentativa de login:', username);
      const admin = await Admin.findOne({ username });
      if (!admin) return done(null, false, { message: 'Usuário não encontrado' });

      const isMatch = await bcrypt.compare(password, admin.password);
      if (!isMatch) return done(null, false, { message: 'Senha incorreta' });

      return done(null, admin);
    } catch (error) {
      return done(error);
    }
  }
));

passport.serializeUser((admin, done) => done(null, admin.id));
passport.deserializeUser(async (id, done) => {
  try {
    const admin = await Admin.findById(id);
    done(null, admin);
  } catch (error) {
    done(error);
  }
});

// Middleware de debug
app.use((req, res, next) => {
  console.log('\n=== NOVA REQUISIÇÃO ===');
  console.log('📨 Método:', req.method);
  console.log('🌐 URL:', req.url);
  console.log('👤 Autenticado:', req.isAuthenticated());
  console.log('📋 Session:', req.sessionID);
  next();
});

// Variáveis globais
app.use((req, res, next) => {
  res.locals.messages = req.flash();
  res.locals.user = req.user;
  next();
});

// Rotas principais
app.get('/admin/login', (req, res) => {
  if (req.isAuthenticated()) return res.redirect('/');
  res.render('admin/login', { messages: req.flash() });
});

app.post('/admin/login', (req, res, next) => {
  passport.authenticate('local', (err, admin, info) => {
    if (err) return next(err);
    if (!admin) {
      req.flash('error', info.message);
      return res.redirect('/admin/login');
    }
    req.logIn(admin, (err) => {
      if (err) return next(err);
      req.flash('success', `Bem-vindo, ${admin.username}!`);
      return res.redirect('/');
    });
  })(req, res, next);
});

app.get('/admin/logout', (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    req.session.destroy(() => res.redirect('/admin/login'));
  });
});

app.get('/', (req, res) => {
  if (req.isAuthenticated()) {
    res.render('index', { user: req.user });
  } else {
    res.redirect('/admin/login');
  }
});

app.get('/test', (req, res) => {
  res.json({
    message: 'Servidor funcionando!',
    authenticated: req.isAuthenticated(),
    user: req.user
  });
});

// 🚀 Servidor escutando em todas as interfaces de rede (LAN/Wi-Fi)
app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🚀 Servidor no ar em http://0.0.0.0:${PORT}`);
  console.log(`🌍 Aceda no navegador do telemóvel usando: http://<IP-do-seu-PC>:${PORT}`);
  console.log(`🧪 Exemplo: http://192.168.1.5:${PORT}`);
});
