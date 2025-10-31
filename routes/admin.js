const express = require('express');
const router = express.Router();
const passport = require('passport');
const Inscricao = require('../models/Inscricao');
const User = require('../models/User');

// Página de login
router.get('/login', (req, res) => {
  console.log('🔐 Acesso à página de login');
  console.log('👤 Usuário já autenticado:', req.isAuthenticated());

  if (req.isAuthenticated()) {
    console.log('✅ Usuário já logado, redirecionando para sistema');
    return res.redirect('/');
  }

  res.render('admin/login', {
    title: 'Login Administrativo',
    messages: req.flash()
  });
});

// Processar login
router.post('/login', (req, res, next) => {
  console.log('📨 Tentativa de login:', req.body.username);

  passport.authenticate('local', (err, admin, info) => {
    if (err) {
      console.error('❌ Erro na autenticação:', err);
      return next(err);
    }

    if (!admin) {
      console.log('❌ Login falhou:', info.message);
      req.flash('error', info.message);
      return res.redirect('/admin/login');
    }

    req.logIn(admin, (err) => {
      if (err) {
        console.error('❌ Erro no login:', err);
        return next(err);
      }

      console.log('✅ Login bem-sucedido para:', admin.username);
      console.log('🔑 Session ID:', req.sessionID);
      console.log('👤 req.isAuthenticated():', req.isAuthenticated());

      req.flash('success', `Bem-vindo, ${admin.username}!`);
      return res.redirect('/');
    });
  })(req, res, next);
});

// Logout
router.get('/logout', (req, res) => {
  console.log('🚪 Logout solicitado por:', req.user ? req.user.username : 'N/A');

  req.logout((err) => {
    if (err) {
      console.error('❌ Erro no logout:', err);
      return next(err);
    }

    req.session.destroy((err) => {
      if (err) {
        console.error('❌ Erro ao destruir sessão:', err);
      }

      console.log('✅ Logout realizado com sucesso');
      req.flash('success', 'Logout realizado com sucesso!');
      res.redirect('/admin/login');
    });
  });
});

// Dashboard (protegido)
router.get('/dashboard', (req, res) => {
  if (!req.isAuthenticated()) {
    req.flash('error', 'Faça login para acessar o dashboard');
    return res.redirect('/admin/login');
  }

  Inscricao.find()
    .populate('userId')
    .populate('adminId')
    .sort({ dataInscricao: -1 })
    .then(inscricoes => {
      res.render('admin/dashboard', {
        title: 'Dashboard Administrativo',
        inscricoes: inscricoes,
        user: req.user
      });
    })
    .catch(error => {
      console.error(error);
      req.flash('error', 'Erro ao carregar dashboard');
      res.redirect('/');
    });
});

module.exports = router;
