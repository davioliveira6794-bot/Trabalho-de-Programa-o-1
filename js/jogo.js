/**
 * MATEMÁGICA - Jogo Educativo de Matemática
 * JavaScript puro com Drag and Drop, níveis, timer e LocalStorage
 */
(function () {
    'use strict';

    // =============================================
    // DADOS DO JOGO - 4 NÍVEIS COM 16 OPERAÇÕES CADA
    // =============================================
    var NIVEL_ATUAL = 0;

    var NIVEL = [
        // ---- Nível 1: Fácil (× e ÷) ----
        [
            { expr: '45 &divide; 9', result: 5 },
            { expr: '7 &times; 3', result: 21 },
            { expr: '9 &times; 8', result: 72 },
            { expr: '9 &times; 3', result: 27 },
            { expr: '24 &divide; 3', result: 8 },
            { expr: '45 &divide; 5', result: 9 },
            { expr: '30 &divide; 5', result: 6 },
            { expr: '24 &divide; 6', result: 4 },
            { expr: '7 &times; 4', result: 28 },
            { expr: '7 &times; 7', result: 49 },
            { expr: '5 &times; 5', result: 25 },
            { expr: '3 &times; 4', result: 12 },
            { expr: '21 &divide; 3', result: 7 },
            { expr: '9 &times; 5', result: 45 },
            { expr: '27 &divide; 9', result: 3 },
            { expr: '18 &divide; 9', result: 2 }
        ],
        // ---- Nível 2: Médio (multiplicações maiores) ----
        [
            { expr: '12 &times; 7', result: 84 },
            { expr: '15 &times; 4', result: 60 },
            { expr: '11 &times; 9', result: 99 },
            { expr: '8 &times; 12', result: 96 },
            { expr: '6 &times; 13', result: 78 },
            { expr: '14 &times; 5', result: 70 },
            { expr: '9 &times; 10', result: 90 },
            { expr: '7 &times; 11', result: 77 },
            { expr: '13 &times; 4', result: 52 },
            { expr: '16 &times; 3', result: 48 },
            { expr: '17 &times; 2', result: 34 },
            { expr: '11 &times; 8', result: 88 },
            { expr: '15 &times; 3', result: 45 },
            { expr: '12 &times; 6', result: 72 },
            { expr: '14 &times; 4', result: 56 },
            { expr: '18 &times; 3', result: 54 }
        ],
        // ---- Nível 3: Difícil (+ e -) ----
        [
            { expr: '45 + 38', result: 83 },
            { expr: '72 &minus; 29', result: 43 },
            { expr: '56 + 37', result: 93 },
            { expr: '81 &minus; 44', result: 37 },
            { expr: '64 + 28', result: 92 },
            { expr: '95 &minus; 47', result: 48 },
            { expr: '33 + 49', result: 82 },
            { expr: '70 &minus; 25', result: 45 },
            { expr: '27 + 58', result: 85 },
            { expr: '63 &minus; 36', result: 27 },
            { expr: '44 + 29', result: 73 },
            { expr: '50 &minus; 18', result: 32 },
            { expr: '65 + 19', result: 84 },
            { expr: '41 &minus; 16', result: 25 },
            { expr: '52 + 34', result: 86 },
            { expr: '90 &minus; 57', result: 33 }
        ],
        // ---- Nível 4: Mestre (operações misturadas) ----
        [
            { expr: '18 &times; 3', result: 54 },
            { expr: '72 &divide; 8', result: 9 },
            { expr: '25 + 47', result: 72 },
            { expr: '64 &minus; 29', result: 35 },
            { expr: '9 &times; 7', result: 63 },
            { expr: '56 &divide; 7', result: 8 },
            { expr: '48 + 36', result: 84 },
            { expr: '81 &minus; 45', result: 36 },
            { expr: '15 &times; 4', result: 60 },
            { expr: '42 &divide; 6', result: 7 },
            { expr: '33 + 58', result: 91 },
            { expr: '95 &minus; 68', result: 27 },
            { expr: '6 &times; 11', result: 66 },
            { expr: '54 &divide; 9', result: 6 },
            { expr: '13 &times; 5', result: 65 },
            { expr: '78 &minus; 39', result: 39 }
        ]
    ];

    var operacoes, resultados;
    var qtdPorNivel = 16;
    var acertos = 0, erros = 0;
    var timerSegundos = 0;
    var timerInterval = null;
    var timerRodando = false;
    var jogoTravado = false;

    // DOM references
    var gridOpsEl = document.getElementById('gridOperacoes');
    var gridResEl = document.getElementById('gridResultados');
    var nivelEl = document.getElementById('nivelAtual');
    var acertosEl = document.getElementById('acertos');
    var errosEl = document.getElementById('erros');
    var timerEl = document.getElementById('timer');
    var recordeEl = document.getElementById('recorde');
    var progressBar = document.getElementById('progressBar');
    var btnReiniciar = document.getElementById('btnReiniciar');
    var modalVitoria = document.getElementById('modalVitoria');
    var modalConcluido = document.getElementById('modalConcluido');
    var btnProximoNivel = document.getElementById('btnProximoNivel');
    var btnJogarNovamente = document.getElementById('btnJogarNovamente');
    var btnReiniciarTudo = document.getElementById('btnReiniciarTudo');
    var levelTabs = document.querySelectorAll('.level-tab');

    // =============================================
    // FUNÇÕES DE ÁUDIO (Web Audio API)
    // =============================================
    var audioCtx = null;

    function getAudioCtx() {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        return audioCtx;
    }

    function playSomAcerto() {
        try {
            var ctx = getAudioCtx();
            var osc = ctx.createOscillator();
            var gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.type = 'sine';
            gain.gain.setValueAtTime(0.25, ctx.currentTime);
            osc.frequency.setValueAtTime(523, ctx.currentTime);
            osc.frequency.setValueAtTime(659, ctx.currentTime + 0.1);
            osc.frequency.setValueAtTime(784, ctx.currentTime + 0.2);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
            osc.start(ctx.currentTime);
            osc.stop(ctx.currentTime + 0.4);
        } catch (e) { /* fallback silencioso */ }
    }

    function playSomErro() {
        try {
            var ctx = getAudioCtx();
            var osc = ctx.createOscillator();
            var gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.type = 'sawtooth';
            gain.gain.setValueAtTime(0.15, ctx.currentTime);
            osc.frequency.setValueAtTime(300, ctx.currentTime);
            osc.frequency.setValueAtTime(200, ctx.currentTime + 0.15);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
            osc.start(ctx.currentTime);
            osc.stop(ctx.currentTime + 0.3);
        } catch (e) { /* fallback silencioso */ }
    }

    function playSomVitoria() {
        try {
            var ctx = getAudioCtx();
            var notas = [523, 587, 659, 784, 880, 1047];
            notas.forEach(function (freq, i) {
                var o = ctx.createOscillator();
                var g = ctx.createGain();
                o.connect(g);
                g.connect(ctx.destination);
                o.type = 'sine';
                g.gain.setValueAtTime(0.2, ctx.currentTime + i * 0.1);
                g.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + i * 0.1 + 0.3);
                o.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.1);
                o.start(ctx.currentTime + i * 0.1);
                o.stop(ctx.currentTime + i * 0.1 + 0.3);
            });
        } catch (e) { /* fallback silencioso */ }
    }

    // =============================================
    // CONFETES
    // =============================================
    function dispararConfetes() {
        var container = document.createElement('div');
        container.className = 'confete-container';
        document.body.appendChild(container);

        var cores = ['#6c5ce7', '#00b894', '#e17055', '#fdcb6e', '#0984e3', '#e84393', '#00cec9'];
        for (var i = 0; i < 60; i++) {
            var c = document.createElement('div');
            c.className = 'confete';
            c.style.left = Math.random() * 100 + '%';
            c.style.background = cores[Math.floor(Math.random() * cores.length)];
            c.style.width = (Math.random() * 8 + 5) + 'px';
            c.style.height = (Math.random() * 8 + 5) + 'px';
            c.style.animationDuration = (Math.random() * 2 + 1.5) + 's';
            c.style.animationDelay = (Math.random() * 1.5) + 's';
            c.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
            container.appendChild(c);
        }

        setTimeout(function () {
            if (container.parentNode) container.parentNode.removeChild(container);
        }, 4000);
    }

    // =============================================
    // TIMER
    // =============================================
    function iniciarTimer() {
        if (timerRodando) return;
        timerRodando = true;
        timerSegundos = 0;
        atualizarTimerDisplay();
        timerInterval = setInterval(function () {
            timerSegundos++;
            atualizarTimerDisplay();
        }, 1000);
    }

    function pararTimer() {
        timerRodando = false;
        if (timerInterval) {
            clearInterval(timerInterval);
            timerInterval = null;
        }
    }

    function resetarTimer() {
        pararTimer();
        timerSegundos = 0;
        atualizarTimerDisplay();
    }

    function atualizarTimerDisplay() {
        timerEl.textContent = formatarTempo(timerSegundos);
    }

    function formatarTempo(seg) {
        var min = Math.floor(seg / 60);
        var s = seg % 60;
        return (min < 10 ? '0' : '') + min + ':' + (s < 10 ? '0' : '') + s;
    }

    // =============================================
    // LOCALSTORAGE - RECORDE
    // =============================================
    function getRecorde() {
        var val = localStorage.getItem('matemagica_recorde');
        return val ? parseInt(val, 10) : null;
    }

    function setRecorde(segundos) {
        localStorage.setItem('matemagica_recorde', segundos.toString());
    }

    function atualizarDisplayRecorde() {
        var r = getRecorde();
        recordeEl.textContent = r !== null ? formatarTempo(r) : '--:--';
    }

    // =============================================
    // EMBARALHAR ARRAY
    // =============================================
    function embaralhar(arr) {
        for (var i = arr.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            var tmp = arr[i];
            arr[i] = arr[j];
            arr[j] = tmp;
        }
        return arr;
    }

    // =============================================
    // CARREGAR NÍVEL
    // =============================================
    function carregarNivel(nivelIdx) {
        NIVEL_ATUAL = nivelIdx;
        nivelEl.textContent = nivelIdx + 1;
        jogoTravado = false;

        // Ativar tab
        levelTabs.forEach(function (t, i) {
            t.classList.toggle('active', i === nivelIdx);
        });

        // Reset stats
        acertos = 0;
        erros = 0;
        acertosEl.textContent = '0';
        errosEl.textContent = '0';
        progressBar.style.width = '0%';

        // Reset timer
        resetarTimer();

        // Fechar modais
        modalVitoria.classList.add('oculto');
        modalConcluido.classList.add('oculto');

        // Dados do nível
        operacoes = NIVEL[nivelIdx].map(function (o) {
            return { expr: o.expr, result: o.result, preenchido: false };
        });

        resultados = embaralhar(NIVEL[nivelIdx].map(function (o) {
            return o.result;
        }));

        renderizarGrade();
    }

    // =============================================
    // RENDERIZAR GRADE
    // =============================================
    function renderizarGrade() {
        gridOpsEl.innerHTML = '';
        gridResEl.innerHTML = '';

        operacoes.forEach(function (op, i) {
            var slot = document.createElement('div');
            slot.className = 'operacao-slot';
            slot.dataset.index = i;
            slot.dataset.resultado = op.result;
            slot.dataset.preenchido = 'false';

            var expr = document.createElement('div');
            expr.className = 'expr';
            expr.innerHTML = op.expr;
            slot.appendChild(expr);

            var res = document.createElement('div');
            res.className = 'resultado-exibido';
            res.id = 'res-slot-' + i;
            slot.appendChild(res);

            // Drag events
            slot.addEventListener('dragover', onDragOver);
            slot.addEventListener('dragenter', onDragEnter);
            slot.addEventListener('dragleave', onDragLeave);
            slot.addEventListener('drop', onDropSlot);

            gridOpsEl.appendChild(slot);
        });

        // Tiles de resultados (arrastáveis)
        resultados.forEach(function (num) {
            var tile = document.createElement('div');
            tile.className = 'resultado-tile';
            tile.textContent = num;
            tile.dataset.numero = num;
            tile.dataset.usado = 'false';
            tile.setAttribute('draggable', 'true');

            tile.addEventListener('dragstart', onDragStart);
            tile.addEventListener('dragend', onDragEnd);

            tile.addEventListener('touchstart', onTouchStart, { passive: false });
            tile.addEventListener('touchmove', onTouchMove, { passive: false });
            tile.addEventListener('touchend', onTouchEnd, { passive: false });

            gridResEl.appendChild(tile);
        });
    }

    // =============================================
    // DRAG AND DROP (Mouse)
    // =============================================
    var draggingTile = null;

    function onDragStart(e) {
        if (jogoTravado) { e.preventDefault(); return; }
        if (e.target.dataset.usado === 'true') { e.preventDefault(); return; }
        draggingTile = e.target;
        e.target.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', e.target.dataset.numero);
    }

    function onDragEnd(e) {
        e.target.classList.remove('dragging');
        document.querySelectorAll('.operacao-slot.drag-over').forEach(function (s) {
            s.classList.remove('drag-over');
        });
        if (draggingTile === e.target) draggingTile = null;
    }

    function onDragOver(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    }

    function onDragEnter(e) {
        e.preventDefault();
        if (jogoTravado) return;
        if (e.target.classList.contains('operacao-slot') && e.target.dataset.preenchido === 'false') {
            e.target.classList.add('drag-over');
        }
    }

    function onDragLeave(e) {
        e.target.classList.remove('drag-over');
    }

    function onDropSlot(e) {
        e.preventDefault();
        e.target.classList.remove('drag-over');

        if (jogoTravado) return;

        var slot = e.target.closest('.operacao-slot');
        if (!slot || slot.dataset.preenchido === 'true') return;

        var num = parseInt(e.dataTransfer.getData('text/plain'), 10);
        var tile = draggingTile;

        if (!tile || !tile.classList.contains('resultado-tile') || tile.dataset.usado === 'true') {
            // fallback: find tile by number
            var tiles = document.querySelectorAll('.resultado-tile');
            for (var i = 0; i < tiles.length; i++) {
                if (parseInt(tiles[i].dataset.numero, 10) === num && tiles[i].dataset.usado === 'false') {
                    tile = tiles[i];
                    break;
                }
            }
        }

        if (!tile || tile.dataset.usado === 'true') return;

        processarJogada(tile, slot);
    }

    // =============================================
    // TOUCH SUPPORT
    // =============================================
    var touchTile = null;
    var touchClone = null;
    var touchOffsetX = 0;
    var touchOffsetY = 0;

    function onTouchStart(e) {
        if (jogoTravado) { e.preventDefault(); return; }
        if (e.target.dataset.usado === 'true') return;

        touchTile = e.target;
        var touch = e.touches[0];
        var rect = touchTile.getBoundingClientRect();

        touchOffsetX = touch.clientX - rect.left;
        touchOffsetY = touch.clientY - rect.top;

        touchClone = touchTile.cloneNode(true);
        touchClone.style.position = 'fixed';
        touchClone.style.width = rect.width + 'px';
        touchClone.style.height = rect.height + 'px';
        touchClone.style.left = (touch.clientX - touchOffsetX) + 'px';
        touchClone.style.top = (touch.clientY - touchOffsetY) + 'px';
        touchClone.style.pointerEvents = 'none';
        touchClone.style.zIndex = '9999';
        touchClone.style.opacity = '0.85';
        touchClone.style.transform = 'scale(1.1)';
        touchClone.style.transition = 'none';
        document.body.appendChild(touchClone);

        touchTile.style.opacity = '0.3';
    }

    function onTouchMove(e) {
        if (!touchClone) return;
        e.preventDefault();

        var touch = e.touches[0];
        touchClone.style.left = (touch.clientX - touchOffsetX) + 'px';
        touchClone.style.top = (touch.clientY - touchOffsetY) + 'px';

        document.querySelectorAll('.operacao-slot.drag-over').forEach(function (s) {
            s.classList.remove('drag-over');
        });

        var el = document.elementFromPoint(touch.clientX, touch.clientY);
        if (el) {
            var slot = el.closest('.operacao-slot');
            if (slot && slot.dataset.preenchido === 'false' && !jogoTravado) {
                slot.classList.add('drag-over');
            }
        }
    }

    function onTouchEnd(e) {
        if (!touchClone || !touchTile) return;

        touchTile.style.opacity = '1';

        var touch = e.changedTouches[0];
        var el = document.elementFromPoint(touch.clientX, touch.clientY);

        if (touchClone.parentNode) touchClone.parentNode.removeChild(touchClone);
        touchClone = null;

        document.querySelectorAll('.operacao-slot.drag-over').forEach(function (s) {
            s.classList.remove('drag-over');
        });

        if (el && !jogoTravado) {
            var slot = el.closest('.operacao-slot');
            if (slot && slot.dataset.preenchido === 'false') {
                processarJogada(touchTile, slot);
            }
        }

        touchTile = null;
    }

    // =============================================
    // PROCESSAR JOGADA
    // =============================================
    function processarJogada(tile, slot) {
        if (jogoTravado) return;

        var num = parseInt(tile.dataset.numero, 10);
        var esperado = parseInt(slot.dataset.resultado, 10);

        // Marcar tile como usado
        tile.dataset.usado = 'true';
        tile.classList.add('usado');
        tile.setAttribute('draggable', 'false');

        // Mostrar resultado no slot
        var resEl = slot.querySelector('.resultado-exibido');
        resEl.textContent = num;
        slot.dataset.preenchido = 'true';
        slot.classList.add('preenchido');

        if (!timerRodando) {
            iniciarTimer();
        }

        if (num === esperado) {
            // ACERTO
            acertos++;
            acertosEl.textContent = acertos;
            slot.classList.remove('preenchido');
            slot.classList.add('correto');
            playSomAcerto();
            atualizarProgresso();
        } else {
            // ERRO
            erros++;
            errosEl.textContent = erros;
            slot.classList.remove('preenchido');
            slot.classList.add('errado');
            playSomErro();

            // Retornar número após 0.8s
            jogoTravado = true;
            setTimeout(function () {
                // Restaurar tile
                tile.dataset.usado = 'false';
                tile.classList.remove('usado');
                tile.setAttribute('draggable', 'true');

                // Limpar slot
                resEl.textContent = '';
                slot.dataset.preenchido = 'false';
                slot.classList.remove('errado');

                jogoTravado = false;
            }, 800);
            return;
        }

        if (verificarNivelCompleto()) {
            pararTimer();
            jogoTravado = true;
            setTimeout(function () {
                if (NIVEL_ATUAL < NIVEL.length - 1) {
                    mostrarModalVitoria();
                } else {
                    mostrarModalConcluido();
                }
                playSomVitoria();
                dispararConfetes();
            }, 500);
        }
    }

    // =============================================
    // PROGRESSO
    // =============================================
    function atualizarProgresso() {
        var slots = document.querySelectorAll('.operacao-slot.correto');
        var pct = Math.round((slots.length / qtdPorNivel) * 100);
        progressBar.style.width = pct + '%';
    }

    function verificarNivelCompleto() {
        var slots = document.querySelectorAll('.operacao-slot.correto');
        return slots.length >= qtdPorNivel;
    }

    // =============================================
    // MODAIS
    // =============================================
    function mostrarModalVitoria() {
        var pct = Math.round((acertos / (acertos + erros)) * 100);

        document.getElementById('modalPontos').textContent = acertos + '/' + qtdPorNivel;
        document.getElementById('modalTempo').textContent = formatarTempo(timerSegundos);
        document.getElementById('modalAcertos').textContent = pct + '%';

        // Recorde
        var recordeAtual = getRecorde();
        var msgRec = document.getElementById('msgRecorde');
        if (recordeAtual === null || timerSegundos < recordeAtual) {
            setRecorde(timerSegundos);
            msgRec.classList.remove('oculto');
            atualizarDisplayRecorde();
        } else {
            msgRec.classList.add('oculto');
        }

        modalVitoria.classList.remove('oculto');
    }

    function mostrarModalConcluido() {
        var total = 0;
        for (var i = 0; i < NIVEL.length; i++) {
            total += 16;
        }
        document.getElementById('modalTotalPontos').textContent = total + ' operações';
        var r = getRecorde();
        document.getElementById('modalMelhorTempo').textContent = r !== null ? formatarTempo(r) : '--:--';
        modalConcluido.classList.remove('oculto');
        dispararConfetes();
    }

    // =============================================
    // EVENT LISTENERS
    // =============================================

    // Level tabs
    levelTabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
            var idx = parseInt(this.dataset.nivel, 10);
            carregarNivel(idx);
        });
    });

    // Reiniciar
    btnReiniciar.addEventListener('click', function () {
        carregarNivel(NIVEL_ATUAL);
    });

    // Próximo nível (modal)
    btnProximoNivel.addEventListener('click', function () {
        modalVitoria.classList.add('oculto');
        carregarNivel(NIVEL_ATUAL + 1);
    });

    // Jogar novamente (modal vitória)
    btnJogarNovamente.addEventListener('click', function () {
        modalVitoria.classList.add('oculto');
        carregarNivel(NIVEL_ATUAL);
    });

    // Reiniciar tudo (modal conclusão)
    btnReiniciarTudo.addEventListener('click', function () {
        modalConcluido.classList.add('oculto');
        carregarNivel(0);
    });

    // Fechar modal clicando fora
    document.querySelectorAll('.modal-overlay').forEach(function (modal) {
        modal.addEventListener('click', function (e) {
            if (e.target === this) {
                this.classList.add('oculto');
            }
        });
    });

    // =============================================
    // INICIAR JOGO
    // =============================================
    atualizarDisplayRecorde();
    carregarNivel(0);

})();
