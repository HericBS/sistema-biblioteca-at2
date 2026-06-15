// db.js
const mysql = require('mysql2/promise');

const db = mysql.createPool({
    host: 'localhost',
    user: 'root',        
    password: '23144',  
    database: 'biblioteca_db'
});

// Testando a conexão
db.getConnection()
    .then(() => console.log(' Conectado ao banco de dados MySQL com sucesso!'))
    .catch((err) => console.error(' Erro ao conectar ao banco:', err));

module.exports = db;