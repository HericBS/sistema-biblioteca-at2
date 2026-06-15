// server.js
const express = require('express');
const cors = require('cors');

const db = require('./db'); 

const app = express();

app.use(cors()); 
app.use(express.json()); 
app.get('/', (req, res) => {
    res.send('Servidor da Biblioteca rodando perfeitamente!');
});
const livrosRoutes = require('./routes/livros');
const emprestimosRoutes = require('./routes/emprestimos');
const usuariosRoutes = require('./routes/usuarios');
app.use('/usuarios', usuariosRoutes);

app.use('/livros', livrosRoutes);
app.use('/emprestimos', emprestimosRoutes);
// Define a porta em que o servidor vai rodar
const PORT = 3000;
app.listen(PORT, () => {
    // Ao colocar o http://localhost completo, o terminal transforma em link
    console.log(`🚀 Servidor rodando em: http://localhost:${PORT}`);
});