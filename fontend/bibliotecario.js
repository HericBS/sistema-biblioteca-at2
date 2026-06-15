// bibliotecario.js

// 1. VERIFICAÇÃO DE SEGURANÇA
const usuarioStr = localStorage.getItem('usuarioLogado');
if (!usuarioStr) {
    window.location.href = 'index.html'; // Se não estiver logado, volta pro início
}
const usuario = JSON.parse(usuarioStr);

// Se tentar dar uma de esperto e não for bibliotecário, bloqueia.
if (usuario.perfil !== 'bibliotecario') {
    alert('Acesso negado!');
    window.location.href = 'index.html';
}

// 2. FUNÇÃO PARA BUSCAR E LISTAR OS LIVROS (READ)
async function carregarLivros() {
    try {
        const resposta = await fetch('http://localhost:3000/livros');
        const livros = await resposta.json();
        
        const tbody = document.getElementById('tabelaLivros');
        tbody.innerHTML = ''; // Limpa a tabela antes de preencher

        livros.forEach(livro => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${livro.id}</td>
                <td>${livro.titulo}</td>
                <td>${livro.autor}</td>
                <td>${livro.ano_publicacao || 'N/A'}</td>
                <td>${livro.quantidade_disponivel}</td>
                <td>
                    <button onclick="editarLivro(${livro.id})">Editar</button>
                    <button onclick="excluirLivro(${livro.id})">Excluir</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error('Erro ao carregar livros:', error);
    }
}

// 3. FUNÇÃO PARA ADICIONAR NOVO LIVRO (CREATE) [cite: 89, 90]
document.getElementById('formNovoLivro').addEventListener('submit', async (e) => {
    e.preventDefault();

    const titulo = document.getElementById('titulo').value;
    const autor = document.getElementById('autor').value;
    const ano_publicacao = document.getElementById('ano').value;
    const quantidade_disponivel = document.getElementById('quantidade').value;

    try {
        const resposta = await fetch('http://localhost:3000/livros', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            // Enviamos o perfil para o backend validar a regra de negócio
            body: JSON.stringify({ 
                titulo, 
                autor, 
                ano_publicacao, 
                quantidade_disponivel,
                perfil_usuario: usuario.perfil 
            })
        });

        if (resposta.ok) {
            alert('Livro cadastrado com sucesso!');
            document.getElementById('formNovoLivro').reset();
            carregarLivros(); // Recarrega a tabela automaticamente para mostrar o livro novo
        } else {
            const erro = await resposta.json();
            alert('Erro: ' + erro.erro);
        }
    } catch (error) {
        console.error('Erro ao salvar livro:', error);
    }
});

// Função simples de Sair
function fazerLogout() {
    localStorage.removeItem('usuarioLogado');
    window.location.href = 'index.html';
}
// --- FUNÇÃO PARA EXCLUIR LIVRO (DELETE) ---
async function excluirLivro(id) {
    const confirmacao = confirm('Tem certeza que deseja remover este livro do catálogo?');
    if (!confirmacao) return;

    try {
        const resposta = await fetch(`http://localhost:3000/livros/${id}`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ perfil_usuario: usuario.perfil }) // Envia o perfil para passar na regra
        });

        if (resposta.ok) {
            alert('Livro removido com sucesso!');
            carregarLivros(); // Recarrega a tabela na hora
        } else {
            const erro = await resposta.json();
            alert('Erro: ' + erro.erro); // Avisa se o banco barrar a exclusão
        }
    } catch (error) {
        console.error('Erro ao excluir o livro:', error);
    }
}

// --- FUNÇÃO PARA EDITAR LIVRO (PUT) ---
async function editarLivro(id) {
    // Para manter a interface simples, usamos prompts para pegar as novas informações
    // Em um sistema real, abriríamos um modal (janela por cima) com um formulário
    const novoTitulo = prompt('Digite o novo título:');
    const novoAutor = prompt('Digite o novo autor:');
    const novoAno = prompt('Digite o novo ano de publicação:');
    const novaQuantidade = prompt('Digite a nova quantidade em estoque:');

    // Validação básica para evitar que mandem coisas vazias
    if (!novoTitulo || !novoAutor || !novaQuantidade) {
        alert('Ação cancelada. Título, Autor e Quantidade são campos obrigatórios.');
        return;
    }

    try {
        const resposta = await fetch(`http://localhost:3000/livros/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                titulo: novoTitulo,
                autor: novoAutor,
                ano_publicacao: novoAno,
                quantidade_disponivel: novaQuantidade,
                perfil_usuario: usuario.perfil
            })
        });

        if (resposta.ok) {
            alert('Livro atualizado com sucesso!');
            carregarLivros(); // Recarrega a tabela com as informações novas
        } else {
            const erro = await resposta.json();
            alert('Erro: ' + erro.erro);
        }
    } catch (error) {
        console.error('Erro ao atualizar o livro:', error);
    }
}
// Quando a página terminar de carregar, puxa a lista de livros
// --- FUNÇÃO PARA CARREGAR TODOS OS EMPRÉSTIMOS ---
async function carregarEmprestimos() {
    try {
        const resposta = await fetch('http://localhost:3000/emprestimos');
        const emprestimos = await resposta.json();
        
        const tbody = document.getElementById('tabelaEmprestimos');
        tbody.innerHTML = '';

        emprestimos.forEach(emp => {
            const dataEmp = new Date(emp.data_emprestimo).toLocaleDateString('pt-BR');
            const dataPrevista = new Date(emp.data_devolucao_prevista).toLocaleDateString('pt-BR');
            
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${emp.leitor}</td>
                <td>${emp.livro}</td>
                <td>${dataEmp}</td>
                <td>${dataPrevista}</td>
                <td><strong>${emp.status.toUpperCase()}</strong></td>
                <td>
                    <button 
                        onclick="aprovarDevolucao(${emp.emprestimo_id}, ${emp.livro_id})"
                        ${emp.status === 'devolvido' ? 'disabled' : ''}>
                        Aprovar Devolução
                    </button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error('Erro ao carregar empréstimos:', error);
    }
}

// --- FUNÇÃO PARA APROVAR A DEVOLUÇÃO (PUT) ---
async function aprovarDevolucao(emprestimo_id, livro_id) {
    const confirmacao = confirm('Deseja confirmar a devolução deste livro? O estoque será atualizado.');
    if (!confirmacao) return;

    try {
        const resposta = await fetch(`http://localhost:3000/emprestimos/${emprestimo_id}/devolucao`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                livro_id: livro_id,
                perfil_usuario: usuario.perfil // Envia a credencial do bibliotecário
            })
        });

        if (resposta.ok) {
            alert('Devolução registrada com sucesso!');
            // Atualiza as duas tabelas na hora: 
            // A de empréstimos (para marcar como devolvido) e a do catálogo (para mostrar que o livro voltou)
            carregarEmprestimos();
            carregarLivros(); 
        } else {
            const erro = await resposta.json();
            alert('Erro: ' + erro.erro);
        }
    } catch (error) {
        console.error('Erro ao aprovar devolução:', error);
    }
}

// Chame a nova função lá no final do arquivo, junto com a carregarLivros()
carregarEmprestimos();
carregarLivros();