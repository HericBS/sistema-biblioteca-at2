// leitor.js

// 1. VERIFICAÇÃO DE SEGURANÇA E DADOS DO USUÁRIO
const usuarioStr = localStorage.getItem('usuarioLogado');
if (!usuarioStr) window.location.href = 'index.html';

const usuario = JSON.parse(usuarioStr);

// Apenas usuários com perfil leitor podem solicitar empréstimos [cite: 52]
if (usuario.perfil !== 'leitor') {
    alert('Acesso negado!');
    window.location.href = 'index.html';
}

document.getElementById('boasVindas').innerText = `Bem-vindo, ${usuario.nome}!`;

// 2. CARREGAR CATÁLOGO DE LIVROS [cite: 105]
async function carregarCatalogo() {
    try {
        const resposta = await fetch('http://localhost:3000/livros');
        const livros = await resposta.json();
        
        const tbody = document.getElementById('tabelaCatalogo');
        tbody.innerHTML = '';

        livros.forEach(livro => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${livro.id}</td>
                <td>${livro.titulo}</td>
                <td>${livro.autor}</td>
                <td>${livro.ano_publicacao || 'N/A'}</td>
                <td>${livro.quantidade_disponivel}</td>
                <td>
                    <button 
                        onclick="solicitarEmprestimo(${livro.id})" 
                        ${livro.quantidade_disponivel <= 0 ? 'disabled' : ''}>
                        Pegar Emprestado
                    </button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error('Erro ao carregar catálogo:', error);
    }
}

// 3. CARREGAR MEUS EMPRÉSTIMOS [cite: 107]
async function carregarMeusEmprestimos() {
    try {
        // Usa a nova rota que criamos enviando o ID do usuário
        const resposta = await fetch(`http://localhost:3000/emprestimos/leitor/${usuario.id}`);
        const emprestimos = await resposta.json();
        
        const tbody = document.getElementById('tabelaMeusEmprestimos');
        tbody.innerHTML = '';

        emprestimos.forEach(emp => {
            // Formata a data para ficar legível no Brasil
            const dataPrevista = new Date(emp.data_devolucao_prevista).toLocaleDateString('pt-BR');
            
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${emp.titulo}</td>
                <td>${dataPrevista}</td>
                <td><strong>${emp.status.toUpperCase()}</strong></td>
                <td>
                    <button onclick="solicitarDevolucao(${emp.emprestimo_id})" 
                        ${emp.status === 'devolvido' ? 'disabled' : ''}>
                        Devolver Livro
                    </button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error('Erro ao carregar meus empréstimos:', error);
    }
}

// 4. LÓGICA DE SOLICITAR EMPRÉSTIMO [cite: 106]
async function solicitarEmprestimo(livro_id) {
    // Calcula a data de devolução prevista (exemplo: 7 dias a partir de hoje)
    const dataPrevista = new Date();
    dataPrevista.setDate(dataPrevista.getDate() + 7);
    const dataFormatada = dataPrevista.toISOString().split('T')[0]; // Formato YYYY-MM-DD pro MySQL

    try {
        const resposta = await fetch('http://localhost:3000/emprestimos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                livro_id: livro_id,
                leitor_id: usuario.id,
                data_devolucao_prevista: dataFormatada,
                perfil_usuario: usuario.perfil
            })
        });

        if (resposta.ok) {
            alert('Empréstimo realizado com sucesso! O livro foi adicionado à sua conta.');
            // Atualiza as duas tabelas: uma para diminuir o estoque e outra para mostrar o livro novo na lista
            carregarCatalogo();
            carregarMeusEmprestimos();
        } else {
            const erro = await resposta.json();
            alert('Erro: ' + erro.erro);
        }
    } catch (error) {
        console.error('Erro na solicitação:', error);
    }
}

// 5. LÓGICA DE SOLICITAR DEVOLUÇÃO [cite: 108]
function solicitarDevolucao(emprestimo_id) {
    // Como a devolução real só pode ser aprovada pelo bibliotecário, 
    // a interface do leitor atua como uma notificação e instrução.
    alert('Para efetivar a devolução, por favor entregue o livro físico no balcão da biblioteca. O bibliotecário aprovará e dará baixa no sistema.');
}

function fazerLogout() {
    localStorage.removeItem('usuarioLogado');
    window.location.href = 'index.html';
}

// Inicia as chamadas na inicialização da página
carregarCatalogo();
carregarMeusEmprestimos();