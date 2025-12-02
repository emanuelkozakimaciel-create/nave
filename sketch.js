/* CÓDIGO COMPLETO COM SISTEMA DE ATAQUE ESPECIAL, CRONÔMETRO, MOVIMENTO PELO MOUSE, 
NÍVEL MÁXIMO 100, MINI-BOSS A CADA 10 NÍVEIS, TELA CHEIA [P] E SONS.
*/

let jogador;
let imagensJogador = [];
let imagensInimigos = [];
let imagemExplosao;
let projeteis = [];
let inimigos = [];
let explosoes = [];
let estrelas = [];
let pontuacao = 0;
let gameOver = false;
let jogoVencido = false;

// <<< NOVO: SOM
let somDisparo;
let somExplosao;
let somMusicaFundo;

// Variáveis do JOGO
let vidas = 3;
const custoVida = 100;

// Variáveis do CRONÔMETRO (NOVO)
// 2 minutos e 0 segundos em milissegundos
let tempoTotalJogo = 2 * 60 * 1000;
let tempoRestante = tempoTotalJogo;
let ultimoFrameTempo = 0;
// Intervalo para a punição (ex: a cada vez que o cronômetro zera)
const intervaloResetCronometro = 2 * 60 * 1000;


// Variáveis da LOJA
let avioesDesbloqueados = [true, false, false];
const custoAviao2 = 500;
let estiloBalaSelecionado = 0;
let estilosBalasDesbloqueados = [true, false, false, false];
const custoBalaRoxa = 300;
const custoBalaFogo = 600;

// Variáveis do Ataque Especial
let ultimoEspecial = 0;
const cooldownEspecial = 15000; // 15 segundos
let misseis = []; // Array para armazenar os mísseis

// Variáveis do Aliado
let possuiAliado = false;
const custoAliado = 750;
let aliado; // Instância da classe Aliado

// Variáveis do sistema de level
let nivel = 1;
let xp = 0;
let xpParaProximoNivel = 10;
let bonusXp = 10;
// ##### Nível máximo diminuído para 100 #####
const NIVEL_MAXIMO = 100;

// NOVO AJUSTE DE NÍVEIS
const NIVEL_BOSS_PRIMEIRO = 30;
const NIVEL_BOSS_SEGUNDO = 40; // Usado como boss "padrão"
const NIVEL_BOSS_TERCEIRO = 60;
const NIVEL_INIMIGO_ESTACIONARIO = 20;

// Variáveis da arma
let ultimoTiro = 0;
let cadenciaDeTiro = 300;

// Configurações do jogo
let velocidadeJogador = 5; // Esta variável não é mais usada para movimento, mas pode ser usada para outras coisas
let velocidadeInimigo = 1.5;

// Variável para a seleção do jogador
let jogadorSelecionado = 0;

// Variáveis do BOSS
let boss;
let imagemBoss;
let projeteisBoss = [];
let ultimoTiroBoss = 0;
let cadenciaBoss = 1500;
let imagemBossNivel60;
let bossAngle = 0;
let imagemBossNivel30;

// NOVAS VARIÁVEIS DE INIMIGO ATIRADOR
let imagemInimigoAtirador;
let imagemInimigoEstacionario;
let projeteisInimigo = [];
let ultimoSpawnAtirador = 0;
const intervaloSpawnAtirador = 5000;

// Variável para a loja
let imagemPlanetaFundo;
let lojaAbertaTimeout = 0;
const lojaCooldown = 300;
let lojaAberta = false;


// NOVAS VARIÁVEIS DE COR DE FUNDO
let corFundoClara;
let corFundoEscura;
let corFundoBoss;
let corFundoAtual;
let estaEmLutaContraBoss = false;


function preload() {
    // Aviões
    imagensJogador.push(loadImage('nqopye2ytio71-unscreen.gif'));
    imagensJogador.push(loadImage('enes-atakan-plane-unscreen.gif'));
    imagensJogador.push(loadImage('bossdemon2_attack2.gif'));

    // Inimigos
    imagensInimigos.push(loadImage('william-robinson-blob-alien-passive.gif'));
    imagensInimigos.push(loadImage('5f204215441a3f61ebfd33ae2833bf37.gif'));

    // Especiais
    imagemExplosao = loadImage('ngvajk82v9dc1.gif');
    imagemBossNivel30 = loadImage('bossdemon2_attack2.gif');
    imagemBoss = loadImage('b60849bf92c6d8078df1a7edd8267b7b.gif');
    imagemInimigoAtirador = loadImage('phc5x3q6xsb91.gif');
    imagemBossNivel60 = loadImage('pavlova_-q-boss1dot.gif');
    imagemInimigoEstacionario = loadImage('7d6ff935275a56ddca6be4158337c0ed.gif');

    // Fundo
    imagemPlanetaFundo = loadImage('ckp5gcuzv7581.gif');
    
    // <<< NOVO: SOM
    // Certifique-se de que a biblioteca p5.sound está no index.html
    // Substitua os nomes dos arquivos pelos seus!
    soundFormats('mp3', 'wav');
    somDisparo = loadSound('large-underwater-explosion-190270.mp3');
    somExplosao = loadSound('plasma-gun-fire-162136.mp3');
    somMusicaFundo = loadSound('space-133254.mp3');
}

function setup() {
    // ##### Canvas agora usa o tamanho da janela #####
    createCanvas(windowWidth, windowHeight);
    
    jogador = new Jogador();
    aliado = new Aliado();
    
    // Configuração das novas cores de fundo
    corFundoClara = color(10, 10, 40);
    corFundoEscura = color(0, 0, 0);
    corFundoBoss = color(60, 0, 0);
    corFundoAtual = corFundoClara;

    // Aumentei o número de estrelas para compensar a mudança
    for (let i = 0; i < 200; i++) {
        estrelas.push(new EstrelaCadente());
    }

    // Criação inicial dos inimigos normais
    for (let i = 0; i < 5; i++) {
        inimigos.push(new Inimigo(random(width), random(-200, 0)));
    }
    
    // Inicializa o tempo
    ultimoFrameTempo = millis();
}

// <<< NOVO: SOM
// A música de fundo precisa ser iniciada por uma ação do usuário (clique)
// devido às políticas do navegador.
function mousePressed() {
  if (!somMusicaFundo.isPlaying()) {
    // Define o volume da música (0.0 a 1.0)
    somMusicaFundo.setVolume(0.3); 
    somMusicaFundo.loop();
  }
}


function draw() {
    
    // Lógica do Cronômetro
    if (!gameOver && !jogoVencido && !lojaAberta) {
        let deltaTempo = millis() - ultimoFrameTempo;
        tempoRestante -= deltaTempo;
        ultimoFrameTempo = millis();

        if (tempoRestante <= 0) {
            // Ação quando o cronômetro zera
            lidarComTempoEsgotado();
            // Reseta o cronômetro para o próximo ciclo
            tempoRestante = intervaloResetCronometro;
        }
    } else {
        // Se o jogo estiver pausado/acabado, apenas atualiza o tempo
        ultimoFrameTempo = millis();
    }
    
    
    // Lógica de Fundo: Transição de cor com base na dificuldade (nível)
    let percentualDificuldade = map(nivel, 1, NIVEL_BOSS_TERCEIRO, 0, 1);
    percentualDificuldade = constrain(percentualDificuldade, 0, 1);
    
    // NOVO: Escolhe o alvo da interpolação
    let corAlvo;
    if (estaEmLutaContraBoss) {
        corAlvo = corFundoBoss; // Se estiver em luta, o alvo é a cor do Boss
    } else {
        // Se não estiver em luta, interpole entre Clara e Escura (dificuldade de nível)
        let r = lerp(red(corFundoClara), red(corFundoEscura), percentualDificuldade);
        let g = lerp(green(corFundoClara), green(corFundoEscura), percentualDificuldade);
        let b = lerp(blue(corFundoClara), blue(corFundoEscura), percentualDificuldade);
        corAlvo = color(r, g, b);
    }
    
    // NOVO: Interpolação suave para a cor atual (mais lento para a cor do Boss)
    let fatorLerp = estaEmLutaContraBoss ? 0.02 : 0.05; // Mais suave para a cor do Boss
    let rAtual = lerp(red(corFundoAtual), red(corAlvo), fatorLerp);
    let gAtual = lerp(green(corFundoAtual), green(corAlvo), fatorLerp);
    let bAtual = lerp(blue(corFundoAtual), blue(corAlvo), fatorLerp);
    corFundoAtual = color(rAtual, gAtual, bAtual);

    background(corFundoAtual);

    // Lógica para abrir/fechar a loja
    if (keyIsDown(76) && millis() - lojaAbertaTimeout > lojaCooldown) { // 'L'
        lojaAberta = !lojaAberta;
        lojaAbertaTimeout = millis();
    }

    if (lojaAberta) {
        exibirLoja();
        return;
    }

    if (!gameOver && !jogoVencido) {
        // Lógica das Estrelas Cadentes (Substitui as antigas estrelas)
        for (let i = estrelas.length - 1; i >= 0; i--) {
            estrelas[i].exibir();
            estrelas[i].mover();
            if (estrelas[i].y > height) {
                // Ao invés de simplesmente reposicionar, criamos uma nova estrela cadente
                estrelas[i] = new EstrelaCadente();
                estrelas[i].y = random(0); // Garante que a nova estrela comece acima da tela
            }
        }

        // --- ATUALIZAÇÃO E EXIBIÇÃO DE JOGO ---
        
        jogador.mover();
        jogador.exibir();
        
        // Aliado
        if (possuiAliado) {
            aliado.mover();
            aliado.exibir();
            aliado.atirar();
        }

        // --- ATIRAR COM O MOUSE (JÁ ESTAVA NO CÓDIGO ORIGINAL) ---
        if (mouseIsPressed) {
            atirarContinuo();
        }
        // --- FIM DO ATIRAR COM O MOUSE ---

        atirar(); // Atirar com a tecla [ESPAÇO]

        // Projéteis do Jogador e Aliado
        for (let i = projeteis.length - 1; i >= 0; i--) {
            projeteis[i].exibir();
            projeteis[i].mover();
            if (projeteis[i].y < 0) {
                projeteis.splice(i, 1);
            }
        }
        
        // Mísseis Teleguiados
        for (let i = misseis.length - 1; i >= 0; i--) {
            misseis[i].exibir();
            misseis[i].mover();
            
            // Remoção de mísseis que saem da tela (por segurança)
            if (misseis[i].y < -50 || misseis[i].x < -50 || misseis[i].x > width + 50) {
                misseis.splice(i, 1);
            }
        }


        // Inimigos
        for (let i = inimigos.length - 1; i >= 0; i--) {
            inimigos[i].exibir();
            inimigos[i].mover();
            
            if (inimigos[i] instanceof InimigoAtirador) {
                inimigos[i].atirar();
            }
            
            if (inimigos[i] instanceof InimigoEstacionarioAtirador) {
                inimigos[i].atirar();
            }

            if (inimigos[i].y > height + 50) {
                inimigos.splice(i, 1);
            }
        }

        // PROJÉTEIS DO INIMIGO (Boss e Atirador)
        for (let i = projeteisBoss.length - 1; i >= 0; i--) {
            projeteisBoss[i].exibir();
            projeteisBoss[i].mover();
            if (projeteisBoss[i].y > height) {
                projeteisBoss.splice(i, 1);
            }
        }
        
        for (let i = projeteisInimigo.length - 1; i >= 0; i--) {
            projeteisInimigo[i].exibir();
            projeteisInimigo[i].mover();
            if (projeteisInimigo[i].y > height) {
                projeteisInimigo.splice(i, 1);
            }
        }

        // Boss
        if (boss) {
            boss.mover();
            boss.exibir();
            boss.atirar();
            
            // Atualiza o ângulo para o BossNivel60
            if (boss instanceof BossNivel60) {
                bossAngle += 0.05;
            }
        } else {
            // NOVO: Se o boss for nulo, sai do estado de luta
            estaEmLutaContraBoss = false;
        }

        // Explosões
        for (let i = explosoes.length - 1; i >= 0; i--) {
            explosoes[i].exibir();
            explosoes[i].atualizar();
            if (explosoes[i].acabou()) {
                explosoes.splice(i, 1);
            }
        }

        // --- SPAWN E NÍVEL ---
        
        // Lógica de spawn do Inimigo Atirador (apenas até o Nível do próximo Boss)
        if (nivel < NIVEL_BOSS_SEGUNDO && !boss && millis() - ultimoSpawnAtirador > intervaloSpawnAtirador) {
            inimigos.push(new InimigoAtirador(random(width), 0));
            ultimoSpawnAtirador = millis();
        }

        // LÓGICA DE SPAWN CONTROLADO DE INIMIGOS NORMAIS E ESTACIONÁRIOS
        const minInimigosNormais = nivel < NIVEL_BOSS_SEGUNDO ? 5 : 10;
        if (nivel < NIVEL_MAXIMO && !boss) {
            let inimigosNaoAtiradores = inimigos.filter(i => !(i instanceof InimigoAtirador)).length;
            while (inimigosNaoAtiradores < minInimigosNormais) {
                // Chance de spawnar o Inimigo Estacionário
                if (nivel >= NIVEL_INIMIGO_ESTACIONARIO && random() < 0.2) {
                    inimigos.push(new InimigoEstacionarioAtirador(random(width), random(-200, 0)));
                } else {
                    inimigos.push(new Inimigo(random(width), random(-200, 0)));
                }
                inimigosNaoAtiradores++;
            }
        }

        // Lógica de Subir de Nível
        if (xp >= xpParaProximoNivel) {
            subirDeNivel();
        }

        // --- COLISÕES ---
        lidarComColisoesProjeteisJogador();
        lidarComColisoesMisseis();
        lidarComColisoesProjeteisInimigos();
        lidarComColisoesCorpoInimigos();

        // HUD
        exibirHUD();


    } else if (gameOver) {
        exibirTelaGameOver();
    } else if (jogoVencido) {
        exibirTelaVitoria();
    }
}


function lidarComTempoEsgotado() {
    // Ação de Punição quando o tempo esgota
    console.log("Tempo esgotado! Aumentando a dificuldade.");
    
    // 1. Spawna um grupo de inimigos extras
    for (let i = 0; i < 3; i++) {
        inimigos.push(new Inimigo(random(width), random(-200, 0)));
        // Adiciona 1 inimigo atirador a cada 3 resets de cronômetro
        if (nivel > NIVEL_INIMIGO_ESTACIONARIO && frameCount % 3 === 0) {
            inimigos.push(new InimigoAtirador(random(width), 0));
        }
    }
    
    // 2. Aumenta sutilmente a velocidade dos inimigos
    velocidadeInimigo = min(3, velocidadeInimigo + 0.1);
    
    // 3. Dá um pequeno bônus de pontos (opcional, para aliviar a punição)
    pontuacao += 20;
}


function atirarContinuo() {
    if (millis() - ultimoTiro > cadenciaDeTiro) {
        dispararProjétil();
        ultimoTiro = millis();
    }
}

function dispararProjétil() {
    let tipoBala = estiloBalaSelecionado;

    if (jogadorSelecionado === 0) {
        let espacamento = 15;
        projeteis.push(new Projetil(jogador.x - espacamento / 2, jogador.y, tipoBala));
        projeteis.push(new Projetil(jogador.x + espacamento / 2, jogador.y, tipoBala));
        
    } else if (jogadorSelecionado === 1) {
        let espacamento = 10;
        projeteis.push(new Projetil(jogador.x - espacamento * 1.5, jogador.y, tipoBala));
        projeteis.push(new Projetil(jogador.x - espacamento * 0.5, jogador.y, tipoBala));
        projeteis.push(new Projetil(jogador.x + espacamento * 0.5, jogador.y, tipoBala));
        projeteis.push(new Projetil(jogador.x + espacamento * 1.5, jogador.y, tipoBala));
    } else if (jogadorSelecionado === 2) {
        let espacamento = 15;
        projeteis.push(new Projetil(jogador.x - espacamento, jogador.y, tipoBala));
        projeteis.push(new Projetil(jogador.x, jogador.y, tipoBala));
        projeteis.push(new Projetil(jogador.x + espacamento, jogador.y, tipoBala));
    }
    
    // <<< NOVO: SOM
    somDisparo.setVolume(0.5);
    somDisparo.play();
}


function atirar() {
    if (keyIsDown(32) && (millis() - ultimoTiro > cadenciaDeTiro)) {
        dispararProjétil();
        ultimoTiro = millis();
    }
}

function ativarAtaqueEspecial() {
    if (millis() - ultimoEspecial > cooldownEspecial) {
        // Lança 3 mísseis teleguiados
        misseis.push(new MissilTeleguiado(jogador.x - 20, jogador.y));
        misseis.push(new MissilTeleguiado(jogador.x, jogador.y));
        misseis.push(new MissilTeleguiado(jogador.x + 20, jogador.y));
        
        ultimoEspecial = millis();
    }
}


// ----------------------------------------------------
// FUNÇÕES DE COLISÃO E VIDA 
// ----------------------------------------------------

function lidarComColisoesProjeteisJogador() {
    let projeteisParaRemover = [];
    let inimigosParaRemover = [];

    for (let i = 0; i < projeteis.length; i++) {
        let projetil = projeteis[i];
        
        // Colisão com o Boss
        if (boss && dist(projetil.x, projetil.y, boss.x, boss.y) < boss.tamanho / 3) {
            projeteisParaRemover.push(i);
            boss.hp--;
            if (boss.hp <= 0) {
                abaterBoss(boss);
            }
        } else {
            // Colisão com Inimigos Normais/Atiradores
            for (let j = 0; j < inimigos.length; j++) {
                let inimigo = inimigos[j];
                let distColisao = projetil.tipo === 0 || projetil.tipo === 2 || projetil.tipo === 4 ? 60 : 70;
                if (dist(projetil.x, projetil.y, inimigo.x, inimigo.y) < distColisao) {
                    
                    projeteisParaRemover.push(i);
                    inimigosParaRemover.push(j);

                    explosoes.push(new Explosao(inimigo.x, inimigo.y));
                    
                    // <<< NOVO: SOM
                    somExplosao.setVolume(0.4);
                    somExplosao.play();

                    xp += bonusXp;
                    pontuacao += 10;
                }
            }
        }
    }

    // O código de remoção é mantido para evitar bugs de índice
    // Remove os projéteis
    projeteisParaRemover = Array.from(new Set(projeteisParaRemover)).sort((a, b) => b - a);
    for (let i of projeteisParaRemover) {
        if (projeteis[i]) {
            projeteis.splice(i, 1);
        }
    }
    // Remove os inimigos
    inimigosParaRemover = Array.from(new Set(inimigosParaRemover)).sort((a, b) => b - a);
    for (let i of inimigosParaRemover) {
        if (inimigos[i]) {
            inimigos.splice(i, 1);
        }
    }
}

function lidarComColisoesMisseis() {
    let misseisParaRemover = [];
    
    for(let i = 0; i < misseis.length; i++) {
        let missil = misseis[i];
        let atingiuAlgo = false;
        
        // Colisão com o Boss
        if (boss && dist(missil.x, missil.y, boss.x, boss.y) < boss.tamanho / 3 + 20) {
            misseisParaRemover.push(i);
            boss.hp -= 20; // Dano alto
            atingiuAlgo = true;
            if (boss.hp <= 0) {
                abaterBoss(boss);
            }
        }
        
        // Colisão com Inimigos
        for (let j = inimigos.length - 1; j >= 0; j--) {
            let inimigo = inimigos[j];
            if (dist(missil.x, missil.y, inimigo.x, inimigo.y) < 80) { // Raio de explosão
                misseisParaRemover.push(i);
                atingiuAlgo = true;
                
                // Remove o inimigo instantaneamente com dano de área
                explosoes.push(new Explosao(inimigo.x, inimigo.y));
                
                // <<< NOVO: SOM
                somExplosao.setVolume(0.4);
                somExplosao.play();
                
                inimigos.splice(j, 1);
                xp += bonusXp * 2; // XP bônus
                pontuacao += 50;
                break; 
            }
        }
        
        if (atingiuAlgo) {
            // Cria uma grande explosão
            explosoes.push(new Explosao(missil.x, missil.y, 150, 700));
            
            // <<< NOVO: SOM (som mais alto para o míssil)
            somExplosao.setVolume(0.7);
            somExplosao.play();
        }
    }
    
    misseisParaRemover = Array.from(new Set(misseisParaRemover)).sort((a, b) => b - a);
    for (let i of misseisParaRemover) {
        if (misseis[i]) {
            misseis.splice(i, 1);
        }
    }
}


function abaterBoss(bossAbatido) {
    explosoes.push(new Explosao(bossAbatido.x, bossAbatido.y, 300, 1000)); // Explosão maior
    
    // <<< NOVO: SOM (som mais alto para o boss)
    somExplosao.setVolume(1.0);
    somExplosao.play();
    
    pontuacao += 500;
    let nivelAoVencerBoss = nivel + 1;

    boss = null;
    // NOVO: Sai do estado de luta ao matar o Boss
    estaEmLutaContraBoss = false;
    xp = 0;
    xpParaProximoNivel = nivelAoVencerBoss * 10;
    
    // Força a subida de nível para o nível pós-boss
    // (Apenas se o nível atual for menor que o máximo)
    if (nivel < NIVEL_MAXIMO) {
        nivel = nivelAoVencerBoss;
    }
    
    // Lógica de Vitoria (Acontece quando o nível 100 é derrotado E o nível sobe para 101)
    if (nivel > NIVEL_MAXIMO) {
        jogoVencido = true;
    } else {
        // Após derrotar o boss, repovoa (A menos que seja o último boss)
        for (let k = 0; k < 5; k++) {
            inimigos.push(new Inimigo(random(width), random(-200, 0)));
        }
    }
}


function lidarComColisoesProjeteisInimigos() {
    for (let i = projeteisBoss.length - 1; i >= 0; i--) {
        if (dist(projeteisBoss[i].x, projeteisBoss[i].y, jogador.x, jogador.y) < 50) {
            projeteisBoss.splice(i, 1);
            perderVida();
        }
    }
    
    for (let i = projeteisInimigo.length - 1; i >= 0; i--) {
        if (dist(projeteisInimigo[i].x, projeteisInimigo[i].y, jogador.x, jogador.y) < 30) {
            projeteisInimigo.splice(i, 1);
            perderVida();
        }
    }
}

function lidarComColisoesCorpoInimigos() {
    if (boss && dist(jogador.x, jogador.y, boss.x, boss.y) < boss.tamanho / 3) {
        perderVida(true);
    } else {
        for (let inimigo of inimigos) {
            let raioJogador = 40;
            let raioInimigo = inimigo.tamanho / 3;
            if (dist(jogador.x, jogador.y, inimigo.x, inimigo.y) < raioJogador + raioInimigo) {
                perderVida(true);
            }
        }
    }
}

function perderVida(colisaoMorteInstantanea = false) {
    vidas--;
    if (colisaoMorteInstantanea) {
        explosoes.push(new Explosao(jogador.x, jogador.y));
        
        // <<< NOVO: SOM (explosão do jogador)
        somExplosao.setVolume(0.8);
        somExplosao.play();
    }
    
    if (vidas <= 0) {
        gameOver = true;
    }
    // Reposiciona o jogador (agora o mouse vai puxar ele de volta)
    jogador.x = width / 2;
    jogador.y = height - 40;
}


// ----------------------------------------------------
// FUNÇÕES DE COMANDO E COMPRA 
// ----------------------------------------------------

function keyPressed() {
    // ##### Tela Cheia (Tecla P) #####
    if (key === 'P' || key === 'p') {
        let fs = fullscreen(); // Pega o estado atual
        fullscreen(!fs); // Alterna o estado (Entra ou Sai)
    }

    // Tecla Q (Ataque Especial) - NOVO
    else if ((key === 'Q' || key === 'q') && !lojaAberta) {
        ativarAtaqueEspecial();
    }
    
    // Seleção de Avião (Teclas 1, 2, 3)
    else if (key === '1' && avioesDesbloqueados[0]) {
        jogadorSelecionado = 0;
    } else if (key === '2' && avioesDesbloqueados[1]) {
        jogadorSelecionado = 1;
    } else if (key === '3' && avioesDesbloqueados[2]) {
        jogadorSelecionado = 2;
    }
    
    // Seleção de Estilo de Bala (Teclas 7, 8, 9, 0)
    else if (key === '7' && estilosBalasDesbloqueados[0]) {
        estiloBalaSelecionado = 0;
    } else if (key === '8' && estilosBalasDesbloqueados[1]) {
        estiloBalaSelecionado = 1;
    } else if (key === '9' && estilosBalasDesbloqueados[2]) {
        estiloBalaSelecionado = 2;
    } else if (key === '0' && estilosBalasDesbloqueados[3]) {
        estiloBalaSelecionado = 3;
    }
    
    // Compra de Vida (V)
    else if ((key === 'V' || key === 'v') && lojaAberta) {
        if (pontuacao >= custoVida) {
            pontuacao -= custoVida;
            vidas++;
        }
    }
    
    // Compra de Avião (M)
    else if ((key === 'M' || key === 'm') && lojaAberta && !avioesDesbloqueados[2]) {
        if (pontuacao >= custoAviao2) {
            pontuacao -= custoAviao2;
            avioesDesbloqueados[2] = true;
            jogadorSelecionado = 2;
        }
    }
    
    // Compra de Bala Roxa (N)
    else if ((key === 'N' || key === 'n') && lojaAberta && !estilosBalasDesbloqueados[2]) {
        if (pontuacao >= custoBalaRoxa) {
            pontuacao -= custoBalaRoxa;
            estilosBalasDesbloqueados[2] = true;
            estiloBalaSelecionado = 2;
        }
    }
    
    // Compra de Bala Fogo (T)
    else if ((key === 'T' || key === 't') && lojaAberta && !estilosBalasDesbloqueados[3]) {
        if (pontuacao >= custoBalaFogo) {
            pontuacao -= custoBalaFogo;
            estilosBalasDesbloqueados[3] = true;
            estiloBalaSelecionado = 3;
        }
    }
    
    // Compra de Aliado (A)
    else if ((key === 'A' || key === 'a') && lojaAberta && !possuiAliado) {
        if (pontuacao >= custoAliado) {
            pontuacao -= custoAliado;
            possuiAliado = true;
        }
    }
}

// ##### Lógica de Mini-Boss #####
function subirDeNivel() {
    
    // Sai se o jogo já foi vencido (Impede subir para Nv 102+)
    if (jogoVencido || nivel > NIVEL_MAXIMO) {
        return;
    }
    
    nivel++;
    xp = 0;
    
    // Se o jogador acabou de atingir o nível 101 (após vencer o 100), não faça mais nada
    if (nivel > NIVEL_MAXIMO) {
         jogoVencido = true;
         return;
    }
    
    xpParaProximoNivel = nivel * 10;
    
    // Aumenta a dificuldade
    Projetil.prototype.velocidade = min(30, Projetil.prototype.velocidade + 0.2);
    cadenciaDeTiro = max(50, cadenciaDeTiro - 5);
    
    // Lógica para o Boss (NOVA LÓGICA DE MINI-BOSS)
    // Spawna um boss a cada 10 níveis
    if (nivel % 10 === 0 && nivel <= NIVEL_MAXIMO) {
        
        let bossSpawnado;

        // Mantém os bosses customizados nos seus níveis originais
        if (nivel === NIVEL_BOSS_PRIMEIRO) { // Nível 30
            bossSpawnado = new BossNivel30(nivel);
        } 
        else if (nivel === NIVEL_BOSS_TERCEIRO) { // Nível 60
            bossSpawnado = new BossNivel60(nivel);
        }
        // O Nível Máximo (100) também será um boss difícil
        else if (nivel === NIVEL_MAXIMO) {
            console.log("CHEFE FINAL NÍVEL 100!");
            bossSpawnado = new BossNivel60(nivel); // Usa o boss difícil como final
        }
        // Todos os outros níveis (10, 20, 40, 50, 70, 80, 90)
        else {
            console.log("Mini-Boss Nível " + nivel);
            bossSpawnado = new Boss(nivel); // Usa o boss padrão (antigo Nível 40)
        }
        
        if (bossSpawnado) {
            boss = bossSpawnado;
            inimigos = [];
            estaEmLutaContraBoss = true;
        }
    }
}


function exibirHUD() {
    textSize(20);
    fill(255);
    text("Pontos: " + pontuacao, 10, 30);
    text("Vidas: " + vidas, 10, 50);
    text("Nível: " + (jogoVencido ? NIVEL_MAXIMO : nivel) + " / " + NIVEL_MAXIMO, 10, 80); // Corrigido para mostrar 100 na vitória
    
    // Dica da Loja
    fill(255, 255, 50);
    textSize(14);
    // Posição do HUD da loja agora é relativa ao 'width'
    text("[L] Loja | [V] Comprar Vida (" + custoVida + " pts)", width - 300, 30);
    
    // Info do Jogador
    fill(255);
    textSize(16);
    let nomeAviao = (jogadorSelecionado === 0 ? "Foguete (Tiro Duplo)" : jogadorSelecionado === 1 ? "Caça (Tiro Quádruplo)" : "Interceptor (Tiro Triplo)");
    text("Avião: " + nomeAviao + " [" + (jogadorSelecionado + 1) + "]", 10, 155);
    
    // Info da Bala
    let nomeBala = "";
    if (estiloBalaSelecionado === 0) nomeBala = "Amarela (Padrão)";
    else if (estiloBalaSelecionado === 1) nomeBala = "Ciano (Rápida)";
    else if (estiloBalaSelecionado === 2) nomeBala = "Roxa (Forte)";
    else if (estiloBalaSelecionado === 3) nomeBala = "Fogo (Chama)";
    
    let teclaBala = estiloBalaSelecionado < 3 ? estiloBalaSelecionado + 7 : 0;
    text("Bala: " + nomeBala + " [" + teclaBala + "]", 10, 175);
    
    // Info do Aliado
    if(possuiAliado) {
        fill(50, 255, 50);
        text("Aliado: Drone Ativo", 10, 195);
    }
    
    // Dica de disparo
    fill(255, 100, 100);
    textSize(14);
    text("Disparar: [Clique do Mouse] ou [Espaço]", 10, 225);
    
    // --- HUD ATAQUE ESPECIAL ---
    let tempoDecorrido = millis() - ultimoEspecial;
    let recargaRestante = max(0, cooldownEspecial - tempoDecorrido);
    
    let statusEspecial = "";
    let corEspecial = color(255);
    
    if (recargaRestante === 0) {
        statusEspecial = "PRONTO [Q]";
        corEspecial = color(0, 255, 0);
    } else {
        let segundos = ceil(recargaRestante / 1000);
        statusEspecial = `RECARGA: ${segundos}s [Q]`;
        corEspecial = color(255, 255, 0);
    }
    
    fill(corEspecial);
    textSize(18);
    // Posição do HUD Especial agora é relativa ao 'width'
    text("Especial: " + statusEspecial, width - 300, 60);
    
    // --- HUD CRONÔMETRO (NOVO) ---
    let segundosRestantes = floor(tempoRestante / 1000);
    let minutos = floor(segundosRestantes / 60);
    let segundos = segundosRestantes % 60;
    
    // Formata o cronômetro (MM:SS)
    let segundosFormatados = nf(segundos, 2);
    let tempoFormatado = `${nf(minutos, 1)}:${segundosFormatados}`;
    
    let corCronometro = tempoRestante < 10000 ? color(255, 50, 50) : color(255); // Vermelho nos últimos 10s

    fill(corCronometro);
    textSize(32);
    textAlign(CENTER);
    text(tempoFormatado, width / 2, 40);
    textAlign(LEFT);


    // Barra de XP
    let larguraBarra = 150;
    let alturaBarra = 15;
    let xpAtual = map(xp, 0, xpParaProximoNivel, 0, larguraBarra);

    fill(50, 50, 50, 150);
    rect(10, 105, larguraBarra, alturaBarra);
    fill(0, 255, 0);
    rect(10, 105, xpAtual, alturaBarra);

    fill(255);
    textSize(12);
    text("XP: " + xp + " / " + xpParaProximoNivel, 10, 120);
}

function exibirLoja() {
    fill(0, 0, 0, 220);
    rect(0, 0, width, height);

    textAlign(CENTER);
    textSize(48);
    fill(0, 255, 255);
    text("LOJA ESPACIAL", width / 2, 50);

    textSize(24);
    fill(255);
    text("Pontos: " + pontuacao, width / 2, 90);
    
    
    // --- COMPRA DE VIDA ---
    fill(50, 255, 50);
    text("VIDA: Comprar 1 Vida (Custo: " + custoVida + " pts)", width / 2, 140);
    textSize(18);
    text("Pressione [V] para Comprar", width / 2, 165);
    
    // --- COMPRA DE ALIADO ---
    textSize(28);
    fill(255, 255, 0);
    text("ALIADO DE COMBATE", width / 2, 220);
    
    let statusAliado = possuiAliado ? "COMPRADO (DRONE ATIVO)" : `COMPRAR [A] (${custoAliado} pts)`;
    let corAliado = possuiAliado ? color(0, 255, 0) : color(255, 50, 50);
    fill(corAliado);
    textSize(20);
    text("DRONE AUTOMÁTICO (Tiro Constante)", width / 2, 260);
    textSize(16);
    text(statusAliado, width / 2, 285);
    
    // --- COMPRA DE AVIÕES ---
    textSize(28);
    fill(255, 180, 0);
    text("UPGRADES DE NAVE", width / 2, 350);
    
    // Avião 2
    let statusAviao2 = avioesDesbloqueados[2] ? "DESBLOQUEADO (Selecione [3])" : `COMPRAR [M] (${custoAviao2} pts)`;
    let corAviao2 = avioesDesbloqueados[2] ? color(0, 255, 0) : color(255, 50, 50);
    fill(corAviao2);
    textSize(20);
    text("NAVE INTERCEPTOR (Tiro Triplo)", width / 2, 390);
    textSize(16);
    text(statusAviao2, width / 2, 415);
    
    // --- COMPRA DE BALAS ---
    textSize(28);
    fill(255, 180, 0);
    text("UPGRADES DE BALA", width / 2, 480);

    // Bala Roxa (Exemplo: Tipo 2)
    let statusBalaRoxa = estilosBalasDesbloqueados[2] ? "DESBLOQUEADO (Selecione [9])" : `COMPRAR [N] (${custoBalaRoxa} pts)`;
    let corBalaRoxa = estilosBalasDesbloqueados[2] ? color(0, 255, 0) : color(255, 50, 50);
    fill(corBalaRoxa);
    textSize(20);
    text("BALA ROXA (Alta Velocidade/Dano)", width / 2, 520);
    textSize(16);
    text(statusBalaRoxa, width / 2, 545);
    
    // NOVO: Bala Fogo (Tipo 4, índice 3)
    let statusBalaFogo = estilosBalasDesbloqueados[3] ? "DESBLOQUEADO (Selecione [0])" : `COMPRAR [T] (${custoBalaFogo} pts)`;
    let corBalaFogo = estilosBalasDesbloqueados[3] ? color(0, 255, 0) : color(255, 50, 50);
    fill(corBalaFogo);
    textSize(20);
    text("BALA DE FOGO (Brilho Intenso/Dano de Área)", width / 2, 590);
    textSize(16);
    text(statusBalaFogo, width / 2, 615);
    
    // Dicas de Seleção
    textSize(14);
    fill(200);
    text("Selecione Avião: [1] Foguete (Base) | [2] Caça | [3] Interceptor", width / 2, height - 100);
    text("Selecione Bala: [7] Amarela | [8] Ciano | [9] Roxa | [0] Fogo", width / 2, height - 80);


    fill(255, 50, 50);
    textSize(16);
    text("Pressione [L] novamente para fechar", width / 2, height - 30);
    
    textAlign(LEFT);
}

function exibirTelaGameOver() {
    textSize(48);
    textAlign(CENTER);
    fill(255, 50, 50);
    text("GAME OVER", width / 2, height / 2 - 40);
    textSize(24);
    fill(255);
    text("Sua pontuação final foi: " + pontuacao, width / 2, height / 2);
    text("Você atingiu o Nível " + nivel, width / 2, height / 2 + 30);
}

function exibirTelaVitoria() {
    textSize(48);
    textAlign(CENTER);
    fill(50, 255, 50);
    text("MISSÃO CUMPRIDA!", width / 2, height / 2 - 60);
    textSize(36);
    fill(0, 255, 255);
    text("NÍVEL " + NIVEL_MAXIMO + " ALCANÇADO!", width / 2, height / 2);
    textSize(24);
    fill(255);
    text("Você salvou a galáxia!", width / 2, height / 2 + 50);
    text("Pontuação Final: " + pontuacao, width / 2, height / 2 + 90);
    text("O Planeta X está seguro.", width / 2, height / 2 + 130);
    textAlign(LEFT);
}

// ##### Função para redimensionar a tela (Tela Cheia) ###
function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
}


// ----------------------------------------------------
// CLASSES
// ----------------------------------------------------

class Projetil {
    constructor(x, y, tipo) {
        this.x = x;
        this.y = y;
        this.tipo = tipo;
    }

    exibir() {
        noStroke();
        
        // Configura o brilho base
        drawingContext.shadowBlur = 0; // Reseta
        drawingContext.shadowColor = 'rgba(0,0,0,0)';

        if (this.tipo === 0) { // Amarela (Padrão)
            fill(255, 255, 0);
            drawingContext.shadowBlur = 15;
            drawingContext.shadowColor = color(255, 255, 0);
            ellipse(this.x, this.y, 8, 8);
        } else if (this.tipo === 1) { // Ciano (Rápida)
            fill(0, 255, 255);
            drawingContext.shadowBlur = 10;
            drawingContext.shadowColor = color(0, 255, 255);
            rectMode(CENTER);
            rect(this.x, this.y, 5, 15);
        } else if (this.tipo === 2) { // Roxa (Forte)
            fill(255, 0, 255);
            drawingContext.shadowBlur = 20;
            drawingContext.shadowColor = color(255, 0, 255);
            ellipse(this.x, this.y, 10, 10);
        } else if (this.tipo === 3) { // Verde (Aliado)
            fill(50, 255, 50);
            drawingContext.shadowBlur = 10;
            drawingContext.shadowColor = color(50, 255, 50);
            rectMode(CENTER);
            rect(this.x, this.y, 4, 10);
        } else if (this.tipo === 4) { // Fogo (Chama)
            let tamanhoBase = 12;
            let corChama = color(255, random(100, 200), 0);
            
            // Efeito de Fogo/Chama
            for (let i = 0; i < 4; i++) {
                let yOffset = i * 3;
                let tamanhoAtual = tamanhoBase * (1 - i * 0.2);
                
                // Base Vermelha (Cauda)
                fill(255, 0, 0, 150 - i * 30);
                ellipse(this.x, this.y + yOffset, tamanhoAtual + 5, tamanhoAtual + 5);
                
                // Núcleo Laranja/Amarelo
                fill(corChama);
                ellipse(this.x, this.y + yOffset, tamanhoAtual, tamanhoAtual);
            }
            
            // Brilho Intenso
            drawingContext.shadowBlur = 25;
            drawingContext.shadowColor = color(255, 150, 0);
            fill(255, 255, 150); // Cor mais clara no topo
            ellipse(this.x, this.y, tamanhoBase * 0.8, tamanhoBase * 0.8);
        }
        
        // Reseta o brilho para não afetar o resto
        drawingContext.shadowBlur = 0;
        drawingContext.shadowColor = 'rgba(0,0,0,0)';
    }

    mover() {
        this.y -= Projetil.prototype.velocidade;
    }
}
// Ajuste de velocidade do Projétil (o nível 1 agora é 15)
Projetil.prototype.velocidade = 15;


class Jogador {
    constructor() {
        this.x = width / 2;
        this.y = height - 40;
    }

    exibir() {
        // Usa a imagem selecionada
        imageMode(CENTER);
        let img = imagensJogador[jogadorSelecionado];
        
        // Efeito de "brilho" da turbina
        let brilhoCor = color(255, 255, 0); // Padrão
        if (jogadorSelecionado === 1) brilhoCor = color(0, 255, 255);
        if (jogadorSelecionado === 2) brilhoCor = color(255, 0, 255);
        
        drawingContext.shadowBlur = 30;
        drawingContext.shadowColor = brilhoCor;
        
        // Desenha a imagem do jogador
        image(img, this.x, this.y, 100, 100);
        
        // Reseta o brilho
        drawingContext.shadowBlur = 0;
        drawingContext.shadowColor = 'rgba(0,0,0,0)';
    }

    // NOVO: Movimento segue o mouse suavemente (LERP)
    mover() {
        // LERP (Interpolação Linear) para suavizar o movimento
        // O jogador se move 10% (0.1) da distância em direção ao mouse a cada frame
        this.x = lerp(this.x, mouseX, 0.1);
        this.y = lerp(this.y, mouseY, 0.1);

        // Restringe o jogador à tela
        this.x = constrain(this.x, 0, width);
        this.y = constrain(this.y, 0, height);
    }
}

class Inimigo {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.img = random(imagensInimigos);
        this.tamanho = 100;
        this.velocidade = velocidadeInimigo;
    }

    exibir() {
        imageMode(CENTER);
        
        // Efeito de brilho
        drawingContext.shadowBlur = 20;
        drawingContext.shadowColor = color(255, 0, 0); // Brilho vermelho
        
        image(this.img, this.x, this.y, this.tamanho, this.tamanho);
        
        // Reseta o brilho
        drawingContext.shadowBlur = 0;
        drawingContext.shadowColor = 'rgba(0,0,0,0)';
    }

    mover() {
        this.y += this.velocidade;
    }
}

// NOVO: Inimigo Estacionário
class InimigoEstacionarioAtirador extends Inimigo {
    constructor(x, y) {
        super(x, y);
        this.img = imagemInimigoEstacionario;
        this.tamanho = 120;
        this.velocidade = 0.5; // Desce bem devagar
        this.parou = false;
        this.posicaoParada = random(50, 150);
        this.ultimoTiro = millis();
        this.cadencia = random(1500, 3000);
    }
    
    mover() {
        if (!this.parou) {
            this.y += this.velocidade;
            if (this.y >= this.posicaoParada) {
                this.y = this.posicaoParada;
                this.parou = true;
            }
        }
    }
    
    atirar() {
        if (this.parou && millis() - this.ultimoTiro > this.cadencia) {
            // Atira para baixo
            projeteisInimigo.push(new ProjetilInimigo(this.x, this.y + 20, 0, 5));
            this.ultimoTiro = millis();
        }
    }
}

// NOVO: Inimigo Atirador
class InimigoAtirador extends Inimigo {
    constructor(x, y) {
        super(x, y);
        this.img = imagemInimigoAtirador;
        this.tamanho = 110;
        this.velocidade = velocidadeInimigo * 0.8; // Um pouco mais lento
        this.ultimoTiro = millis() + random(1000, 3000); // Cooldown inicial
        this.cadencia = 4000;
    }
    
    // Sobrescreve o mover
    mover() {
        this.y += this.velocidade;
        
        // Se o jogador estiver próximo, ele tenta "parar" e atirar
        if (abs(this.x - jogador.x) < 100 && this.y > 50 && this.y < height / 2) {
             this.velocidade = 0.2; // Quase para
        } else {
             this.velocidade = velocidadeInimigo * 0.8;
        }
    }
    
    atirar() {
        if (millis() - this.ultimoTiro > this.cadencia) {
            // Atira um projétil na direção do jogador
            let angulo = atan2(jogador.y - this.y, jogador.x - this.x);
            let velocidadeProjetil = 3;
            
            let vx = cos(angulo) * velocidadeProjetil;
            let vy = sin(angulo) * velocidadeProjetil;
            
            projeteisInimigo.push(new ProjetilInimigo(this.x, this.y, vx, vy));
            this.ultimoTiro = millis();
        }
    }
}

class Explosao {
    constructor(x, y, tamanho = 100, duracao = 500) {
        this.x = x;
        this.y = y;
        this.tamanho = tamanho;
        this.tempoInicio = millis();
        this.duracao = duracao;
    }

    exibir() {
        let tempoDecorrido = millis() - this.tempoInicio;
        let progresso = tempoDecorrido / this.duracao;
        
        if (progresso > 1) return;

        // O GIF é maior e depois diminui (efeito de explosão)
        let tamanhoAtual = this.tamanho * (1 - progresso) * 1.5;
        
        // Efeito de brilho
        drawingContext.shadowBlur = 30;
        drawingContext.shadowColor = color(255, 150, 0); // Laranja

        imageMode(CENTER);
        image(imagemExplosao, this.x, this.y, tamanhoAtual, tamanhoAtual);
        
        // Reseta o brilho
        drawingContext.shadowBlur = 0;
    }

    atualizar() {
        // A lógica está em 'exibir' e 'acabou'
    }

    acabou() {
        return millis() - this.tempoInicio > this.duracao;
    }
}

// Classe base para Estrelas
class Estrela {
    constructor() {
        this.x = random(width);
        this.y = random(height);
        this.tamanho = random(1, 3);
        this.velocidade = this.tamanho * 0.5;
    }

    exibir() {
        fill(255, 255, 255, 150);
        noStroke();
        ellipse(this.x, this.y, this.tamanho, this.tamanho);
    }

    mover() {
        this.y += this.velocidade;
        if (this.y > height) {
            this.y = 0;
            this.x = random(width);
        }
    }
}

// NOVO: Classe Estrela Cadente (Herda de Estrela)
class EstrelaCadente extends Estrela {
    constructor() {
        super();
        this.y = random(0); // Começa acima da tela
        this.velocidade = random(5, 15);
        this.tamanho = random(2, 4);
        this.comprimentoCauda = this.velocidade * 1.5;
        
        // Cor com brilho
        this.corBase = color(200, 200, 255); // Azulada/Branca
        this.corBrilho = color(200, 200, 255);
    }
    
    exibir() {
        // Efeito de brilho
        drawingContext.shadowBlur = 10;
        drawingContext.shadowColor = this.corBrilho;
        
        // Cauda
        stroke(this.corBase, 150);
        strokeWeight(this.tamanho);
        line(this.x, this.y - this.comprimentoCauda, this.x, this.y);
        
        // Núcleo
        noStroke();
        fill(255); // Núcleo branco brilhante
        ellipse(this.x, this.y, this.tamanho + 1, this.tamanho + 1);
        
        // Reseta o brilho
        drawingContext.shadowBlur = 0;
        strokeWeight(1); // Reseta o stroke
    }
}


// NOVO: Classe do Aliado
class Aliado {
    constructor() {
        this.x = jogador.x + 50;
        this.y = jogador.y + 10;
        this.ultimoTiro = 0;
        this.cadencia = 500; // Atira rápido
        this.img = imagensJogador[0]; // Usa a mesma imagem do avião 1, mas menor
        this.tamanho = 40;
    }
    
    exibir() {
        imageMode(CENTER);
        
        // Efeito de brilho
        drawingContext.shadowBlur = 20;
        drawingContext.shadowColor = color(0, 255, 0); // Brilho verde
        
        image(this.img, this.x, this.y, this.tamanho, this.tamanho);
        
        // Reseta o brilho
        drawingContext.shadowBlur = 0;
    }
    
    mover() {
        // Segue o jogador suavemente (LERP)
        let alvoX = jogador.x + 50; // Posição alvo (à direita do jogador)
        let alvoY = jogador.y + 10;
        
        this.x = lerp(this.x, alvoX, 0.08);
        this.y = lerp(this.y, alvoY, 0.08);
    }
    
    atirar() {
        if (millis() - this.ultimoTiro > this.cadencia) {
            // Atira bala tipo 3 (Verde)
            projeteis.push(new Projetil(this.x, this.y, 3));
            this.ultimoTiro = millis();
        }
    }
}


// NOVO: Classe do Míssil Teleguiado
class MissilTeleguiado {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.velocidade = 3;
        this.forcaVirar = 0.05; // Quão rápido ele vira
        this.velX = 0;
        this.velY = -this.velocidade * 2; // Começa indo para cima
        this.alvo = null;
        this.tempoVida = 10000; // 10 segundos
        this.tempoNascimento = millis();
    }
    
    encontrarAlvo() {
        // Se já tem um alvo vivo, mantenha-o
        if (this.alvo) {
            if (boss && this.alvo === boss) return; // Se o alvo é o boss, ok
            
            // Se o alvo não é o boss, verifique se ainda existe
            let alvoAindaExiste = false;
            for (let i = 0; i < inimigos.length; i++) {
                if (inimigos[i] === this.alvo) {
                    alvoAindaExiste = true;
                    break;
                }
            }
            if (alvoAindaExiste) return;
        }

        // Se não tem alvo, ou o alvo morreu, procure um novo
        this.alvo = null;
        
        // Prioridade 1: O Boss
        if (boss) {
            this.alvo = boss;
            return;
        }
        
        // Prioridade 2: Inimigo mais próximo
        let distMaisProxima = Infinity;
        for (let i = 0; i < inimigos.length; i++) {
            let d = dist(this.x, this.y, inimigos[i].x, inimigos[i].y);
            if (d < distMaisProxima) {
                distMaisProxima = d;
                this.alvo = inimigos[i];
            }
        }
    }

    mover() {
        this.encontrarAlvo();
        
        if (this.alvo) {
            // Calcula direção para o alvo
            let anguloAlvo = atan2(this.alvo.y - this.y, this.alvo.x - this.x);
            let anguloAtual = atan2(this.velY, this.velX);
            
            // Suaviza a virada (LERP no ângulo)
            // (Isso é complexo, vamos usar uma abordagem mais simples de vetor)
            
            // Vetor direção ao alvo
            let dirX = this.alvo.x - this.x;
            let dirY = this.alvo.y - this.y;
            // Normaliza o vetor
            let magnitude = sqrt(dirX * dirX + dirY * dirY);
            if (magnitude > 0) {
                 dirX /= magnitude;
                 dirY /= magnitude;
            }
            
            // Aplica a força de virar nação do alvo
            this.velX = lerp(this.velX, dirX * this.velocidade, this.forcaVirar);
            this.velY = lerp(this.velY, dirY * this.velocidade, this.forcaVirar);
            
            // Garante que a velocidade geral seja mantida (normaliza e multiplica)
             let velMag = sqrt(this.velX * this.velX + this.velY * this.velY);
             if (velMag > 0) {
                 this.velX = (this.velX / velMag) * this.velocidade;
                 this.velY = (this.velY / velMag) * this.velocidade;
             }
             
             // Aumenta a velocidade com o tempo
             this.velocidade = min(10, this.velocidade + 0.1);
             

        } else {
            // Se não tem alvo, apenas sobe
            this.velY = -this.velocidade;
        }
        
        this.x += this.velX;
        this.y += this.velY;
        
        // Remove se ficar muito tempo vivo
        if (millis() - this.tempoNascimento > this.tempoVida) {
            // (A remoção é feita no draw loop, mas aqui é só uma checagem)
        }
    }
    
    exibir() {
        noStroke();
        
        // Efeito de Fogo (Cauda)
        let corChama = color(255, random(100, 200), 0, 150);
        drawingContext.shadowBlur = 15;
        drawingContext.shadowColor = corChama;
        
        fill(corChama);
        // Desenha a cauda (baseado na velocidade oposta)
        let anguloCauda = atan2(-this.velY, -this.velX);
        push();
        translate(this.x, this.y);
        rotate(anguloCauda);
        for(let i = 0; i < 3; i++) {
             ellipse(-10 * i, 0, 8 - i*2, 8 - i*2);
        }
        pop();
        
        // Corpo do Míssil (Branco)
        fill(255);
        drawingContext.shadowBlur = 10;
        drawingContext.shadowColor = color(255);
        
        push();
        translate(this.x, this.y);
        rotate(atan2(this.velY, this.velX)); // Aponta para onde está indo
        rectMode(CENTER);
        rect(0, 0, 15, 5);
        pop();
        
        drawingContext.shadowBlur = 0;
    }
}

// ----------------------------------------------------
// CLASSES DE BOSSES E PROJÉTEIS DE INIMIGOS
// ----------------------------------------------------

class ProjetilInimigo {
    constructor(x, y, vx, vy) {
        this.x = x;
        this.y = y;
        this.vx = vx; // Velocidade horizontal
        this.vy = vy; // Velocidade vertical
    }
    
    exibir() {
        // Efeito de brilho
        drawingContext.shadowBlur = 20;
        drawingContext.shadowColor = color(255, 0, 0); // Vermelho
        
        fill(255, 100, 100);
        noStroke();
        ellipse(this.x, this.y, 10, 10);
        
        drawingContext.shadowBlur = 0;
    }
    
    mover() {
        this.x += this.vx;
        this.y += this.vy;
    }
}

class ProjetilBoss {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.velocidade = 2;
        this.angulo = atan2(jogador.y - this.y, jogador.x - this.x);
    }
    
    exibir() {
        // Efeito de brilho
        drawingContext.shadowBlur = 25;
        drawingContext.shadowColor = color(255, 0, 255); // Roxo
        
        fill(255, 100, 255);
        noStroke();
        ellipse(this.x, this.y, 25, 25);
        
        drawingContext.shadowBlur = 0;
    }
    
    mover() {
        this.x += cos(this.angulo) * this.velocidade;
        this.y += sin(this.angulo) * this.velocidade;
        
        // Acelera o projétil
        this.velocidade += 0.05;
    }
}

class Boss {
    constructor(nivel) {
        this.x = width / 2;
        this.y = -100;
        this.tamanho = 200;
        this.hp = 100 + (nivel * 10);
        this.hpTotal = this.hp; // <<< MODIFICADO
        this.img = imagemBoss;
        this.velocidadeY = 0.5;
        this.velocidadeX = 1;
        this.direcao = 1;
        this.yAlvo = 150;
    }
    
    exibir() {
        imageMode(CENTER);
        
        // Efeito de brilho
        drawingContext.shadowBlur = 40;
        drawingContext.shadowColor = color(255, 0, 255); // Roxo
        
        image(this.img, this.x, this.y, this.tamanho, this.tamanho);
        
        drawingContext.shadowBlur = 0;
        
        // Barra de HP
        let larguraBarra = 150;
        let hpAtual = map(this.hp, 0, this.hpTotal, 0, larguraBarra); // <<< MODIFICADO
        fill(50);
        rect(this.x - larguraBarra / 2, this.y - (this.tamanho / 2) - 15, larguraBarra, 10);
        fill(255, 0, 0);
        rect(this.x - larguraBarra / 2, this.y - (this.tamanho / 2) - 15, hpAtual, 10);
    }
    
    mover() {
        // Desce até a posição Y
        if (this.y < this.yAlvo) {
            this.y += this.velocidadeY;
        } else {
            // Movimento lateral
            this.x += this.velocidadeX * this.direcao;
            if (this.x > width - this.tamanho / 2 || this.x < this.tamanho / 2) {
                this.direcao *= -1;
            }
        }
    }
    
    atirar() {
        if (millis() - ultimoTiroBoss > cadenciaBoss) {
            // Atira 3 projéteis
            projeteisBoss.push(new ProjetilBoss(this.x, this.y));
            // projeteisBoss.push(new ProjetilBoss(this.x - 40, this.y));
            // projeteisBoss.push(new ProjetilBoss(this.x + 40, this.y));
            
            // O boss padrão (Nível 40) atira um segundo tipo de tiro
            projeteisInimigo.push(new ProjetilInimigo(this.x - 40, this.y, -1, 4));
            projeteisInimigo.push(new ProjetilInimigo(this.x + 40, this.y, 1, 4));
            
            ultimoTiroBoss = millis();
        }
    }
}

// NOVO: Boss Nível 30 (Herda de Boss, mas muda a imagem e tiro)
class BossNivel30 extends Boss {
     constructor(nivel) {
        super(nivel);
        this.img = imagemBossNivel30;
        this.hp = 150 + (nivel * 5); // Um pouco mais fraco que o Nv 40
        this.hpTotal = this.hp; // Armazena HP total
        this.tamanho = 180;
        this.yAlvo = 120;
        this.cadenciaTiro = 1000;
        this.ultimoTiroPadrao = 0;
    }
    
    exibir() { // Sobrescreve exibir para corrigir a barra de HP
        imageMode(CENTER);
        drawingContext.shadowBlur = 40;
        drawingContext.shadowColor = color(255, 0, 255); 
        image(this.img, this.x, this.y, this.tamanho, this.tamanho);
        drawingContext.shadowBlur = 0;
        
        // Barra de HP
        let larguraBarra = 150;
        let hpAtual = map(this.hp, 0, this.hpTotal, 0, larguraBarra);
        fill(50);
        rect(this.x - larguraBarra / 2, this.y - (this.tamanho / 2) - 15, larguraBarra, 10);
        fill(255, 0, 0);
        rect(this.x - larguraBarra / 2, this.y - (this.tamanho / 2) - 15, hpAtual, 10);
    }
    
    atirar() {
        // Tiro Padrão (Mais rápido)
        if (millis() - this.ultimoTiroPadrao > this.cadenciaTiro) {
            // Atira projéteis que miram no jogador
            projeteisBoss.push(new ProjetilBoss(this.x - 30, this.y + 30));
            projeteisBoss.push(new ProjetilBoss(this.x + 30, this.y + 30));
            this.ultimoTiroPadrao = millis();
        }
    }
}


// NOVO: Boss Nível 60 (Herda de Boss, muda tudo)
class BossNivel60 extends Boss {
     constructor(nivel) {
        super(nivel);
        this.img = imagemBossNivel60;
        this.hp = 300 + (nivel * 10); // Muito HP
        this.hpTotal = this.hp; // Armazena HP total
        this.tamanho = 220;
        this.velocidadeX = 0; // Não se move lateralmente
        this.yAlvo = 150;
        this.cadenciaTiro = 700; // Atira rápido
        this.ultimoTiroPadrao = 0;
    }
    
    exibir() {
        // Sobrescreve o exibir para rotacionar
        push();
        translate(this.x, this.y);
        rotate(bossAngle); // Usa a variável global bossAngle
        
        imageMode(CENTER);
        
        // Efeito de brilho
        drawingContext.shadowBlur = 50;
        drawingContext.shadowColor = color(0, 255, 255); // Ciano
        
        image(this.img, 0, 0, this.tamanho, this.tamanho);
        
        drawingContext.shadowBlur = 0;
        
        pop();
        
        // Barra de HP (sem rotação)
        let larguraBarra = 200;
        let hpAtual = map(this.hp, 0, this.hpTotal, 0, larguraBarra);
        fill(50);
        rect(this.x - larguraBarra / 2, this.y - (this.tamanho / 2) - 15, larguraBarra, 10);
        fill(255, 0, 0);
        rect(this.x - larguraBarra / 2, this.y - (this.tamanho / 2) - 15, hpAtual, 10);
    }
    
    atirar() {
        // Tiro em Espiral (Baseado no ângulo de rotação)
        if (millis() - this.ultimoTiroPadrao > this.cadenciaTiro) {
            
            let numTiros = 4;
            for (let i = 0; i < numTiros; i++) {
                // Calcula o ângulo baseado na rotação atual + offset
                let angulo = bossAngle + (TWO_PI / numTiros) * i;
                
                let vx = cos(angulo) * 3;
                let vy = sin(angulo) * 3;
                
                projeteisInimigo.push(new ProjetilInimigo(this.x, this.y, vx, vy));
            }
            
            this.ultimoTiroPadrao = millis();
        }
    }
}