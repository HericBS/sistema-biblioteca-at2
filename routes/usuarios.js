// routes/usuarios.js
const express = require('express');
const router = express.Router();
const db = require('../db');

// Rota POST: Registrar um novo usuário
router.post('/registro', async (req, res) => {
    const { nome, email, senha, perfil } = req.body; 

    try {
        const query = 'INSERT INTO usuarios (nome, email, senha, perfil) VALUES (?, ?, ?, ?)';
        await db.execute(query, [nome, email, senha, perfil]);
        res.status(201).json({ mensagem: 'Usuário registrado com sucesso!' });
    } catch (error) {
        res.status(500).json({ erro: 'Erro ao registrar usuário. Email pode já existir.' });
    }
});

router.post('/login', async (req, res) => {
    // O formulário de login pede email e senha [cite: 70, 71, 72]
    const { email, senha } = req.body;

    try {
        const [usuarios] = await db.execute('SELECT id, nome, perfil FROM usuarios WHERE email = ? AND senha = ?', [email, senha]);

        if (usuarios.length === 0) {
            return res.status(401).json({ erro: 'E-mail ou senha inválidos.' });
        }

        const usuarioLogado = usuarios[0];
        
        res.status(200).json({ 
            mensagem: 'Login realizado com sucesso!',
            usuario: {
                id: usuarioLogado.id,
                nome: usuarioLogado.nome,
                perfil: usuarioLogado.perfil 
            }
        });

    } catch (error) {
        res.status(500).json({ erro: 'Erro interno no servidor ao tentar fazer login.' });
    }
});

module.exports = router;