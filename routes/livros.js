// routes/livros.js
const express = require('express');
const router = express.Router();
const db = require('../db'); 

router.get('/', async (req, res) => {
    try {
        const [livros] = await db.execute('SELECT * FROM livros');
        res.json(livros);
    } catch (error) {
        res.status(500).json({ erro: 'Erro ao buscar livros' });
    }
});

router.post('/', async (req, res) => {
    const { titulo, autor, ano_publicacao, quantidade_disponivel, perfil_usuario } = req.body;

    if (perfil_usuario !== 'bibliotecario') {
        return res.status(403).json({ erro: 'Acesso negado. Apenas bibliotecários podem adicionar livros.' });
    }

    try {
        const query = 'INSERT INTO livros (titulo, autor, ano_publicacao, quantidade_disponivel) VALUES (?, ?, ?, ?)';
        await db.execute(query, [titulo, autor, ano_publicacao, quantidade_disponivel]);
        
        res.status(201).json({ mensagem: 'Livro adicionado com sucesso!' });
    } catch (error) {
        res.status(500).json({ erro: 'Erro ao adicionar livro' });
    }
});
// Rota PUT: Atualizar dados de um livro existente
router.put('/:id', async (req, res) => {
    const { id } = req.params; // Pega o ID que vem na URL (ex: /livros/5)
    const { titulo, autor, ano_publicacao, quantidade_disponivel, perfil_usuario } = req.body;

    // Regra de Negócio: Apenas bibliotecários podem atualizar livros
    if (perfil_usuario !== 'bibliotecario') {
        return res.status(403).json({ erro: 'Acesso negado. Apenas bibliotecários podem atualizar livros.' });
    }

    try {
        const query = 'UPDATE livros SET titulo = ?, autor = ?, ano_publicacao = ?, quantidade_disponivel = ? WHERE id = ?';
        await db.execute(query, [titulo, autor, ano_publicacao, quantidade_disponivel, id]);
        
        res.json({ mensagem: 'Livro atualizado com sucesso!' });
    } catch (error) {
        res.status(500).json({ erro: 'Erro ao atualizar dados do livro.' });
    }
});

// Rota DELETE: Remover um livro do sistema
router.delete('/:id', async (req, res) => {
    const { id } = req.params;
    const { perfil_usuario } = req.body; // Pegando o perfil para validar a permissão

    if (perfil_usuario !== 'bibliotecario') {
        return res.status(403).json({ erro: 'Acesso negado.' });
    }

    try {
        await db.execute('DELETE FROM livros WHERE id = ?', [id]);
        res.json({ mensagem: 'Livro removido com sucesso!' });
    } catch (error) {
        // Lembra do 'ON DELETE RESTRICT' que colocamos no SQL?
        // Se o livro estiver emprestado para alguém, o banco de dados vai bloquear a exclusão e cair neste erro!
        res.status(500).json({ erro: 'Não é possível remover. Verifique se o livro possui empréstimos ativos.' });
    }
});
module.exports = router;