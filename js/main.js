(function () {
    'use strict';

    var FORMPREE_URL = 'https://formspree.io/f/xkoaplpd';

    var form = document.getElementById('formContato');
    var sucesso = document.getElementById('formSucesso');
    var erroEl = document.getElementById('formErro');

    var campos = {
        nome: {
            el: document.getElementById('nome'),
            erro: document.getElementById('erroNome'),
            valido: false
        },
        email: {
            el: document.getElementById('email'),
            erro: document.getElementById('erroEmail'),
            valido: false
        },
        telefone: {
            el: document.getElementById('telefone'),
            erro: document.getElementById('erroTelefone'),
            valido: false
        },
        assunto: {
            el: document.getElementById('assunto'),
            erro: document.getElementById('erroAssunto'),
            valido: false
        },
        tratamento: {
            el: document.querySelectorAll('input[name="tratamento"]'),
            erro: document.getElementById('erroTratamento'),
            valido: false
        },
        interesses: {
            el: document.querySelectorAll('input[name="interesses"]'),
            erro: document.getElementById('erroInteresses'),
            valido: false
        },
        mensagem: {
            el: document.getElementById('mensagem'),
            erro: document.getElementById('erroMensagem'),
            valido: false
        }
    };

    function mostrarErro(campo, msg) {
        campo.erro.textContent = msg;
        if (campo.el instanceof NodeList || campo.el instanceof HTMLCollection) {
            campo.el.forEach(function (e) {
                if (e.type !== 'radio' && e.type !== 'checkbox') return;
                var g = e.closest('.radio-group, .checkbox-group');
                if (g) g.classList.add('erro-input');
            });
        } else {
            campo.el.classList.add('erro-input');
        }
        campo.valido = false;
    }

    function limparErro(campo) {
        campo.erro.textContent = '';
        if (campo.el instanceof NodeList || campo.el instanceof HTMLCollection) {
            campo.el.forEach(function (e) {
                if (e.type !== 'radio' && e.type !== 'checkbox') return;
                var g = e.closest('.radio-group, .checkbox-group');
                if (g) g.classList.remove('erro-input');
            });
        } else {
            campo.el.classList.remove('erro-input');
        }
        campo.valido = true;
    }

    function validarNome() {
        var valor = campos.nome.el.value.trim();
        if (!valor) {
            mostrarErro(campos.nome, 'O nome é obrigatório.');
            return false;
        }
        if (valor.length < 3) {
            mostrarErro(campos.nome, 'O nome deve ter pelo menos 3 caracteres.');
            return false;
        }
        limparErro(campos.nome);
        return true;
    }

    function validarEmail() {
        var valor = campos.email.el.value.trim();
        if (!valor) {
            mostrarErro(campos.email, 'O e-mail é obrigatório.');
            return false;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)) {
            mostrarErro(campos.email, 'Informe um e-mail válido.');
            return false;
        }
        limparErro(campos.email);
        return true;
    }

    function validarTelefone() {
        var valor = campos.telefone.el.value.trim();
        if (!valor) {
            mostrarErro(campos.telefone, 'O telefone é obrigatório.');
            return false;
        }
        var nums = valor.replace(/\D/g, '');
        if (nums.length < 10 || nums.length > 11) {
            mostrarErro(campos.telefone, 'Informe um telefone com 10 ou 11 dígitos.');
            return false;
        }
        limparErro(campos.telefone);
        return true;
    }

    function validarAssunto() {
        var valor = campos.assunto.el.value;
        if (!valor) {
            mostrarErro(campos.assunto, 'Selecione um assunto.');
            return false;
        }
        limparErro(campos.assunto);
        return true;
    }

    function validarTratamento() {
        var selecionado = false;
        campos.tratamento.el.forEach(function (r) {
            if (r.checked) selecionado = true;
        });
        if (!selecionado) {
            mostrarErro(campos.tratamento, 'Selecione uma opção de tratamento.');
            return false;
        }
        limparErro(campos.tratamento);
        return true;
    }

    function validarInteresses() {
        var selecionado = false;
        campos.interesses.el.forEach(function (c) {
            if (c.checked) selecionado = true;
        });
        if (!selecionado) {
            mostrarErro(campos.interesses, 'Selecione pelo menos um interesse.');
            return false;
        }
        limparErro(campos.interesses);
        return true;
    }

    function validarMensagem() {
        var valor = campos.mensagem.el.value.trim();
        if (!valor) {
            mostrarErro(campos.mensagem, 'A mensagem é obrigatória.');
            return false;
        }
        if (valor.length < 10) {
            mostrarErro(campos.mensagem, 'A mensagem deve ter pelo menos 10 caracteres.');
            return false;
        }
        limparErro(campos.mensagem);
        return true;
    }

    function validarTudo() {
        return (
            validarNome() &
            validarEmail() &
            validarTelefone() &
            validarAssunto() &
            validarTratamento() &
            validarInteresses() &
            validarMensagem()
        );
    }

    function coletarDados() {
        var dados = {
            nome: campos.nome.el.value.trim(),
            email: campos.email.el.value.trim(),
            telefone: campos.telefone.el.value.trim(),
            assunto: campos.assunto.el.options[campos.assunto.el.selectedIndex].text,
            tratamento: '',
            interesses: [],
            mensagem: campos.mensagem.el.value.trim()
        };

        campos.tratamento.el.forEach(function (r) {
            if (r.checked) dados.tratamento = r.value;
        });

        campos.interesses.el.forEach(function (c) {
            if (c.checked) dados.interesses.push(c.value);
        });

        return dados;
    }

    function enviarParaFormspree(dados) {
        var btn = form.querySelector('.btn-submit');
        btn.textContent = 'Enviando...';
        btn.disabled = true;

        fetch(FORMPREE_URL, {
            method: 'POST',
            body: JSON.stringify(dados),
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }
        })
        .then(function (res) {
            if (res.ok) {
                form.reset();
                Object.keys(campos).forEach(function (k) { limparErro(campos[k]); });
                sucesso.classList.remove('oculto');
                erroEl.classList.add('oculto');
            } else {
                throw new Error('Erro no servidor');
            }
        })
        .catch(function () {
            erroEl.classList.remove('oculto');
            sucesso.classList.add('oculto');
        })
        .finally(function () {
            btn.textContent = 'Enviar';
            btn.disabled = false;
        });
    }

    // Eventos de validação em tempo real
    campos.nome.el.addEventListener('blur', validarNome);
    campos.email.el.addEventListener('blur', validarEmail);
    campos.telefone.el.addEventListener('blur', validarTelefone);
    campos.assunto.el.addEventListener('change', validarAssunto);
    campos.mensagem.el.addEventListener('blur', validarMensagem);

    campos.tratamento.el.forEach(function (r) {
        r.addEventListener('change', function () { validarTratamento(); });
    });

    campos.interesses.el.forEach(function (c) {
        c.addEventListener('change', function () { validarInteresses(); });
    });

    // Submit
    form.addEventListener('submit', function (e) {
        e.preventDefault();
        sucesso.classList.add('oculto');
        erroEl.classList.add('oculto');

        if (!validarTudo()) return;

        if (FORMPREE_URL === 'https://formspree.io/f/SEU_FORM_ID_AQUI') {
            erroEl.textContent = 'Configure o Formspree primeiro (veja instruções abaixo).';
            erroEl.classList.remove('oculto');
            return;
        }

        enviarParaFormspree(coletarDados());
    });

})();
