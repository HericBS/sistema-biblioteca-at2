// app.js

// --- LÓGICA DE LOGIN ---
document.getElementById('formLogin').addEventListener('submit', async (evento) => {
    evento.preventDefault(); // Evita que a página recarregue

    const email = document.getElementById('loginEmail').value;
    const senha = document.getElementById('loginSenha').value;
    const msgErro = document.getElementById('msgErroLogin');

    try {
        // Dispara a requisição para a nossa rota de login no backend
        const resposta = await fetch('http://localhost:3000/usuarios/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, senha })
        });

        const dados = await resposta.json();

        if (resposta.ok) {
            // O backend devolve uma resposta contendo as mensagens e dados solicitados [cite: 115, 116, 117]
            // Salva o usuário no localStorage para sabermos quem está logado nas outras páginas
            localStorage.setItem('usuarioLogado', JSON.stringify(dados.usuario));

            // Regra de Redirecionamento
            if (dados.usuario.perfil === 'bibliotecario') {
                window.location.href = 'bibliotecario.html'; // [cite: 75]
            } else {
                window.location.href = 'leitor.html'; // [cite: 76]
            }
        } else {
            // Se der erro (ex: senha errada), apresenta a mensagem clara do erro para o usuário [cite: 76]
            msgErro.textContent = dados.erro;
            msgErro.style.display = 'block';
        }
    } catch (error) {
        console.error('Erro de conexão:', error);
    }
});

// --- LÓGICA DE REGISTRO ---
document.getElementById('formRegistro').addEventListener('submit', async (evento) => {
    evento.preventDefault();

    const nome = document.getElementById('regNome').value;
    const email = document.getElementById('regEmail').value;
    const senha = document.getElementById('regSenha').value;
    const perfil = document.getElementById('regPerfil').value;

    try {
        const resposta = await fetch('http://localhost:3000/usuarios/registro', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nome, email, senha, perfil })
        });

        const dados = await resposta.json();

        if (resposta.ok) {
            alert('Cadastro realizado com sucesso! Agora você pode fazer o login.');
            document.getElementById('formRegistro').reset(); // Limpa os campos
        } else {
            alert('Erro no cadastro: ' + dados.erro);
        }
    } catch (error) {
        console.error('Erro de conexão:', error);
    }
});