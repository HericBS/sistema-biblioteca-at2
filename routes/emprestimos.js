// routes/emprestimos.js
const express = require('express');
const router = express.Router();
const db = require('../db');

router.post('/', async (req, res) => {
    const { livro_id, leitor_id, data_devolucao_prevista, perfil_usuario } = req.body;

    if (perfil_usuario !== 'leitor') {
        return res.status(403).json({ erro: 'Acesso negado. Apenas leitores podem solicitar.' });
    }

    try {
        const [livros] = await db.execute('SELECT quantidade_disponivel FROM livros WHERE id = ?', [livro_id]);
        
        if (livros.length === 0) return res.status(404).json({ erro: 'Livro não encontrado.' });
        if (livros[0].quantidade_disponivel <= 0) return res.status(400).json({ erro: 'Livro indisponível no momento.' });

        const data_emprestimo = new Date().toISOString().split('T')[0]; 
        
        const insertQuery = 'INSERT INTO emprestimos (livro_id, leitor_id, data_emprestimo, data_devolucao_prevista) VALUES (?, ?, ?, ?)';
        await db.execute(insertQuery, [livro_id, leitor_id, data_emprestimo, data_devolucao_prevista]);

        const updateLivro = 'UPDATE livros SET quantidade_disponivel = quantidade_disponivel - 1 WHERE id = ?';
        await db.execute(updateLivro, [livro_id]);

        res.status(201).json({ mensagem: 'Empréstimo realizado com sucesso!' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ erro: 'Erro ao processar o empréstimo.' });
    }
});

// Rota GET: Listar os empréstimos ativos de um usuário específico
router.get('/leitor/:leitor_id', async (req, res) => {
    const { leitor_id } = req.params;

    try {
        // Fazemos um JOIN para buscar o título do livro correspondente ao livro_id
        const query = `
            SELECT e.id as emprestimo_id, l.titulo, e.data_devolucao_prevista, e.status
            FROM emprestimos e
            JOIN livros l ON e.livro_id = l.id
            WHERE e.leitor_id = ?
        `;
        const [meusEmprestimos] = await db.execute(query, [leitor_id]);
        
        res.json(meusEmprestimos);
    } catch (error) {
        res.status(500).json({ erro: 'Erro ao buscar os empréstimos do leitor.' });
    }
});
// Rota GET: Listar TODOS os empréstimos (Apenas para o Bibliotecário)
router.get('/', async (req, res) => {
    try {
        const query = `
            SELECT 
                e.id AS emprestimo_id, 
                u.nome AS leitor, 
                l.titulo AS livro, 
                e.data_emprestimo, 
                e.data_devolucao_prevista, 
                e.status,
                l.id AS livro_id
            FROM emprestimos e
            JOIN usuarios u ON e.leitor_id = u.id
            JOIN livros l ON e.livro_id = l.id
            ORDER BY e.data_emprestimo DESC
        `;
        const [todosEmprestimos] = await db.execute(query);
        res.json(todosEmprestimos);
    } catch (error) {
        res.status(500).json({ erro: 'Erro ao buscar todos os empréstimos.' });
    }
});

// Rota PUT: Aprovar devolução de um livro
router.put('/:id/devolucao', async (req, res) => {
    const { id } = req.params; // ID do empréstimo
    const { livro_id, perfil_usuario } = req.body;

    // Apenas bibliotecários gerenciam devoluções
    if (perfil_usuario !== 'bibliotecario') {
        return res.status(403).json({ erro: 'Acesso negado.' });
    }

    try {
        // Data real da devolução (hoje)
        const dataDevolucaoReal = new Date().toISOString().split('T')[0];

        // 1. Atualiza o status do empréstimo e insere a data real
        const updateEmprestimo = `
            UPDATE emprestimos 
            SET status = 'devolvido', data_devolucao_real = ? 
            WHERE id = ?
        `;
        await db.execute(updateEmprestimo, [dataDevolucaoReal, id]);

        // 2. Devolve o livro para o estoque (Aumenta quantidade disponível)
        const updateLivro = `
            UPDATE livros 
            SET quantidade_disponivel = quantidade_disponivel + 1 
            WHERE id = ?
        `;
        await db.execute(updateLivro, [livro_id]);

        res.json({ mensagem: 'Devolução aprovada! Estoque atualizado.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ erro: 'Erro ao processar a devolução.' });
    }
});
module.exports = router;