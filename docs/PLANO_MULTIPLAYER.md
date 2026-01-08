# 🎮 PLANO DE EXECUÇÃO - MODO MULTIPLAYER ASSIMÉTRICO
## "Admin vs. Hackers" - Syntax Eater Multiplayer

---

## 📋 VISÃO GERAL DO PROJETO

**Objetivo:** Transformar Syntax Eater em um jogo multiplayer assimétrico 1v3 onde:
- **Hackers (1-3 jogadores):** Jogam bullet hell coop
- **Admin (1 jogador):** Controla inimigos via interface RTS

**Tecnologia de Rede:** WebSockets (Socket.io) ou WebRTC DataChannels
**Arquitetura:** Cliente-Servidor autoritativo leve

---

## 🗓️ FASES DE IMPLEMENTAÇÃO

### **FASE 1: INFRAESTRUTURA BASE DE MULTIPLAYER** ⚙️
**Duração estimada:** 2-3 dias  
**Prioridade:** CRÍTICA

#### 1.1 Setup do Servidor de Rede
- [ ] Escolher tecnologia (Socket.io recomendado para simplicidade)
- [ ] Criar `server.js` com Express + Socket.io
- [ ] Configurar eventos básicos: `connect`, `disconnect`, `ping`
- [ ] Implementar heartbeat para detectar conexões perdidas
- [ ] Testar latência e sincronização básica

#### 1.2 Sistema de Eventos de Rede
- [ ] Criar `NetworkManager.js` (cliente)
- [ ] Criar classes de mensagens:
  - `PlayerState` (posição, HP, status)
  - `EnemySpawn` (tipo, posição, id)
  - `AdminAction` (tipo de ação, parâmetros)
  - `GameState` (estado do jogo)
- [ ] Implementar serialização/deserialização JSON
- [ ] Throttle de envio (30-60 updates/segundo)

#### 1.3 Gerenciamento de Conexão
- [ ] Handshake inicial (client -> server -> client)
- [ ] Sistema de reconexão automática
- [ ] Handling de desconnections
- [ ] Lag compensation básica

**Arquivos a criar:**
- `server.js` (novo)
- `NetworkManager.js` (novo)
- `MessageTypes.js` (novo)

---

### **FASE 2: SISTEMA DE SALAS E LOBBY** 🚪
**Duração estimada:** 2-3 dias  
**Prioridade:** ALTA

#### 2.1 Sistema de Salas
- [ ] Criar `RoomManager.js` (servidor)
- [ ] Gerenciar salas (criar, entrar, sair)
- [ ] Limite de 4 jogadores por sala
- [ ] Sistema de slots (1 Admin + 3 Hackers)
- [ ] Estado da sala (waiting, starting, playing, finished)

#### 2.2 Lobby UI
- [ ] Criar `lobby-screen.html` (nova tela)
- [ ] Lista de salas disponíveis
- [ ] Criar sala / Entrar em sala
- [ ] Chat simples no lobby (opcional)
- [ ] Seleção de slots (Admin ou Hacker)
- [ ] Indicador de "Ready" para cada jogador

#### 2.3 Sistema de Matchmaking
- [ ] Auto-assign de Admin (primeiro a entrar ou aleatório)
- [ ] Sistema de fila se sala cheia
- [ ] Countdown de início (5 segundos)

**Arquivos a criar/modificar:**
- `RoomManager.js` (novo - servidor)
- `lobby-screen.html` (novo)
- `lobby.js` (novo)
- `index.html` (adicionar botão "Multiplayer")
- `style.css` (estilos do lobby)

---

### **FASE 3: MECÂNICAS DOS HACKERS (COOP)** 👥
**Duração estimada:** 3-4 dias  
**Prioridade:** ALTA

#### 3.1 Sistema de Classes/Protocolos
- [ ] Criar `PlayerClass.js` (novo)
- [ ] Implementar 3 classes:
  - **Brute Force (Tank):**
    - HP x2, armadura reduz dano em 30%
    - Tamanho maior (+20%)
    - Atrai aggro de inimigos
    - Velocidade reduzida (-15%)
  - **Trojan (DPS):**
    - HP reduzido (-30%)
    - Dano x1.5 (orbitais e tiros)
    - Velocidade aumentada (+20%)
    - Crítico chance 15%
  - **Phishing (Support):**
    - HP normal
    - Pode atordoar inimigos (cooldown 8s)
    - Cura aliados em área (cooldown 10s)
    - Range de cura 150px
- [ ] UI de seleção de classe no lobby
- [ ] Aplicar modificadores baseados na classe

#### 3.2 Sistema Multiplayer de Players
- [ ] Modificar `Player.js` para suportar ID de rede
- [ ] Criar `PlayerManager.js` para gerenciar múltiplos players
- [ ] Sincronizar posição, HP, level entre clientes
- [ ] Interpolação de movimento (Lerp)
- [ ] Renderizar outros jogadores no canvas

#### 3.3 Sistema de Ressurreição
- [ ] Quando player morre, criar `DeathCorpse` (.zip)
  - Posição fixa
  - Visual de arquivo .zip (animação)
  - Raio de interação 50px
- [ ] Implementar sistema de "descompactação":
  - Outro jogador precisa ficar parado (sem input) por 5s
  - Barra de progresso visual
  - Cancelável se jogador se mover
  - Som e partículas de ressuscitação
- [ ] Respawn em posição do .zip
- [ ] Cooldown de ressurreição (30s)

#### 3.4 Objetivos dos Hackers
- [ ] Criar `SecurityNode.js` (alvos dos Hackers)
  - 3 nós espalhados no mapa
  - HP: 500 + (difficulty × 100)
  - Visível no minimap
  - Admin pode fortificar (mais HP)
- [ ] Sistema de progresso de destruição
  - Barra de HP do nó
  - Feedback visual ao atacar
- [ ] Vitória dos Hackers: Destruir 3 nós

**Arquivos a criar/modificar:**
- `PlayerClass.js` (novo)
- `PlayerManager.js` (novo)
- `DeathCorpse.js` (novo)
- `SecurityNode.js` (novo)
- `Player.js` (modificar para multiplayer)
- `collision.js` (suportar múltiplos players)
- `main.js` (integrar PlayerManager)

---

### **FASE 4: INTERFACE E MECÂNICAS DO ADMIN** 🎯
**Duração estimada:** 4-5 dias  
**Prioridade:** ALTA

#### 4.1 Interface Visual do Admin (God View)
- [ ] Criar `AdminView.js` (nova classe)
- [ ] Vista de cima (zoom out completo do mapa)
- [ ] Canvas separado ou overlay no mesmo canvas
- [ ] Minimap expandido (tela inteira)
- [ ] UI minimalista (azul corporativo)

#### 4.2 Sistema de Recursos (CPU Usage)
- [ ] Barra de CPU no topo da tela
- [ ] Regeneração passiva (5 CPU/segundo)
- [ ] Capacidade máxima: 100 CPU
- [ ] Indicadores visuais de custos

#### 4.3 Deck de Cartas/Ações do Admin
- [ ] Criar `AdminDeck.js` (novo)
- [ ] UI de botões de ações:
  - [ ] **Spawn_Batch.exe** (Custo: 15 CPU)
    - Clicar no mapa spawna grupo de 5-8 inimigos básicos
    - Range de spawn: 100px do clique
    - Tipo aleatório (basic, speeder, shooter)
  - [ ] **Firewall_V2** (Custo: 30 CPU)
    - Clique e arraste para desenhar linha
    - Linha vermelha que causa dano ao tocar
    - Duração: 10 segundos
    - Knockback forte
  - [ ] **Lag_Switch** (Custo: 50 CPU)
    - Congela movimento dos Hackers por 2s
    - Efeito visual (screenshake, desfoque)
    - Hackers ainda podem atirar
  - [ ] **Patch_Boss** (Custo: 100 CPU - Ultimate)
    - Spawna Boss
    - Admin controla o Boss (WASD)
    - Admin vira "Player" temporariamente na rede
    - Duração: até Boss morrer ou 60s
- [ ] Cooldowns visuais
- [ ] Feedback de ações (sons, partículas)

#### 4.4 Input Handling do Admin
- [ ] Criar `AdminInputHandler.js` (novo)
- [ ] Mouse click para spawnar
- [ ] Mouse drag para Firewall
- [ ] Botões de atalho (1, 2, 3, 4)
- [ ] Modo de seleção de ação (atual)

#### 4.5 Sincronização Admin -> Hackers
- [ ] Admin envia `AdminAction` para servidor
- [ ] Servidor valida e propaga para Hackers
- [ ] Hackers recebem e executam ação localmente
- [ ] Feedback visual para Admin (confirmação)

#### 4.6 Objetivo do Admin
- [ ] Timer principal (ex: 10 minutos)
- [ ] Objetivo: Eliminar todos os Hackers ou tempo acabar
- [ ] Vitória: Nenhum Hacker vivo quando timer = 0

**Arquivos a criar/modificar:**
- `AdminView.js` (novo)
- `AdminDeck.js` (novo)
- `AdminInputHandler.js` (novo)
- `Firewall.js` (novo - linha de dano)
- `LagSwitch.js` (novo - efeito de freeze)
- `main.js` (modo Admin vs modo Hacker)
- `index.html` (UI do Admin)
- `style.css` (estilos Admin UI)

---

### **FASE 5: BOSS CONTROLÁVEL E OVERCLOCK FINALE** 💥
**Duração estimada:** 2-3 dias  
**Prioridade:** MÉDIA-ALTA

#### 5.1 Boss Controlável pelo Admin
- [ ] Quando Admin usa `Patch_Boss`:
  - Admin recebe controle do Boss (WASD)
  - Admin pode atirar (clique ou espaço)
  - Atira em espiral ou direcionado
- [ ] Sincronizar movimento do Boss (como player normal)
- [ ] UI especial para Admin (indicador "Você é o Boss")
- [ ] Quando Boss morre, Admin volta ao modo normal

#### 5.2 Sistema de Overclock Finale
- [ ] Trigger condições:
  - Hackers destruíram 2/3 nós E timer < 2min
  - OU timer < 30s
  - OU último Hacker vivo com <20% HP
- [ ] Efeito visual para TODOS:
  - Screenshake constante
  - Partículas massivas
  - Tela pisca vermelho/preto
- [ ] Bônus dos Hackers:
  - Dano x3
  - Dash cooldown = 0
  - Velocidade x1.5
- [ ] Bônus do Admin:
  - CPU regenera infinitamente (sem custo)
  - Cooldowns zerados
  - Boss spawn instantâneo
- [ ] Duração: 30 segundos
- [ ] Ao fim: Determinar vencedor

**Arquivos a criar/modificar:**
- `OverclockFinale.js` (novo)
- `BossController.js` (novo)
- `main.js` (integração Overclock)
- `NetworkManager.js` (sincronizar Overclock)

---

### **FASE 6: BALANCEAMENTO E POLIMENTO** 🎨
**Duração estimada:** 2-3 dias  
**Prioridade:** MÉDIA

#### 6.1 Balanceamento Dinâmico
- [ ] Sistema de catch-up:
  - Se Hackers ganhando: Admin recebe "Root Tools" (inimigos mais fortes)
  - Se Admin ganhando: Hackers recebem buff temporário
- [ ] Ajustar valores:
  - HP de Security Nodes
  - Custo de CPU das ações
  - Cooldowns
  - Dano das classes

#### 6.2 Feedback Visual e Sonoro
- [ ] Indicadores de ação Admin (ping no mapa)
- [ ] Som de notificações (Admin spawnou inimigo)
- [ ] Partículas de ações Admin
- [ ] Animações de UI

#### 6.3 Sistema de Pontuação
- [ ] Pontos para Hackers: Kills, dano em nós, ressurreições
- [ ] Pontos para Admin: Kills, tempo restante, eficiência
- [ ] Scoreboard no final da partida

#### 6.4 Bug Fixes e Otimização
- [ ] Otimizar sincronização de rede
- [ ] Reduzir lag em Overclock Finale
- [ ] Testes de stress (4 jogadores simultâneos)
- [ ] Correção de bugs de sincronização

**Arquivos a criar/modificar:**
- `BalanceManager.js` (novo)
- `Scoreboard.js` (novo)
- Todos os arquivos (otimizações)

---

## 🏗️ ARQUITETURA TÉCNICA

### **Estrutura de Arquivos:**

```
SyntazEater/
├── server.js                 [NOVO] Servidor Socket.io
├── NetworkManager.js         [NOVO] Cliente networking
├── RoomManager.js            [NOVO] Gerenciamento de salas (servidor)
├── PlayerManager.js          [NOVO] Múltiplos players (cliente)
├── PlayerClass.js            [NOVO] Classes dos Hackers
├── AdminView.js              [NOVO] Vista do Admin
├── AdminDeck.js              [NOVO] Ações do Admin
├── AdminInputHandler.js      [NOVO] Inputs do Admin
├── DeathCorpse.js            [NOVO] Sistema de ressurreição
├── SecurityNode.js           [NOVO] Alvos dos Hackers
├── Firewall.js               [NOVO] Linha de dano
├── LagSwitch.js              [NOVO] Efeito de freeze
├── BossController.js         [NOVO] Controle do Boss pelo Admin
├── OverclockFinale.js        [NOVO] Evento finale
├── BalanceManager.js         [NOVO] Balanceamento dinâmico
├── MessageTypes.js           [NOVO] Tipos de mensagens de rede
├── lobby-screen.html         [NOVO] Tela de lobby
├── lobby.js                  [NOVO] Lógica do lobby
├── Player.js                 [MODIFICAR] Adicionar ID de rede
├── Enemy.js                  [MODIFICAR] Suportar spawn remoto
├── Spawner.js                [MODIFICAR] Suportar Admin control
├── collision.js              [MODIFICAR] Múltiplos players
├── main.js                   [MODIFICAR] Modo multiplayer
├── index.html                [MODIFICAR] Botão multiplayer
└── style.css                 [MODIFICAR] Estilos do lobby e Admin
```

### **Fluxo de Dados:**

```
HACKER CLIENTE          SERVIDOR              ADMIN CLIENTE
    |                      |                       |
    |--- PlayerState ----->|                       |
    |                      |--- PlayerState ------>|
    |                      |<--- AdminAction ------|
    |<--- AdminAction -----|                       |
    |                      |                       |
```

### **Mensagens de Rede (Tipos):**

```javascript
// Player -> Server
PLAYER_UPDATE { id, x, y, hp, level, state }
PLAYER_ACTION { id, action: 'dash' | 'shoot' | 'revive', targetId? }
PLAYER_READY { id, class: 'brute' | 'trojan' | 'phishing' }

// Admin -> Server
ADMIN_ACTION { type: 'spawn' | 'firewall' | 'lag' | 'boss', params }
ADMIN_READY { }

// Server -> All
GAME_START { players: [], adminId }
GAME_UPDATE { players: [], enemies: [], nodes: [] }
ENEMY_SPAWN { id, type, x, y }
NODE_DAMAGE { nodeId, hp }
OVERCLOCK_START { }
GAME_END { winner: 'hackers' | 'admin', score }
```

---

## ⚠️ DESAFIOS TÉCNICOS E SOLUÇÕES

### **1. Sincronização de Estado**
- **Problema:** Latência causa desincronização
- **Solução:** Server autoritativo leve + interpolação client-side

### **2. Performance em Overclock**
- **Problema:** 30s de caos pode travar
- **Solução:** Limitar partículas, reduzir qualidade visual, otimizar loops

### **3. Controle do Boss pelo Admin**
- **Problema:** Admin vira "player" temporariamente
- **Solução:** Modo híbrido - Admin ainda vê God View, controla Boss como player especial

### **4. Balanceamento Assimétrico**
- **Problema:** Hard balancear 1v3
- **Solução:** Sistema de catch-up dinâmico + testes extensivos

---

## 📊 MÉTRICAS DE SUCESSO

- [ ] Latência < 100ms em rede local
- [ ] FPS > 45 durante Overclock Finale
- [ ] Partidas balanceadas (50/50 winrate aproximadamente)
- [ ] Zero crashes em sessões de 30min
- [ ] Feedback positivo de gameplay

---

## 🎯 PRIORIDADES E MILESTONES

### **Milestone 1: MVP Multiplayer (Fase 1-2)**
- 2 jogadores podem se conectar
- Lobby funcional
- Sincronização básica de movimento

### **Milestone 2: Gameplay Básico (Fase 3-4)**
- Hackers jogam coop
- Admin pode spawnar inimigos
- Objetivos funcionam

### **Milestone 3: Completo (Fase 5-6)**
- Todas as mecânicas implementadas
- Overclock Finale funcional
- Balanceamento razoável

---

## 🔄 ORDEM DE IMPLEMENTAÇÃO RECOMENDADA

1. **Setup básico de rede** (Fase 1.1-1.2)
2. **Lobby simples** (Fase 2.1-2.2)
3. **2 Hackers jogando juntos** (Fase 3.2)
4. **Admin spawna inimigos** (Fase 4.1-4.3)
5. **Classes dos Hackers** (Fase 3.1)
6. **Ressurreição** (Fase 3.3)
7. **Security Nodes** (Fase 3.4)
8. **Resto das ações do Admin** (Fase 4.3-4.5)
9. **Boss controlável** (Fase 5.1)
10. **Overclock Finale** (Fase 5.2)
11. **Balanceamento** (Fase 6)

---

## 📝 NOTAS IMPORTANTES

- **Testar cada fase isoladamente** antes de integrar
- **Manter modo single-player funcional** durante desenvolvimento
- **Versionar código** para poder reverter se necessário
- **Documentar APIs** de rede para facilitar debugging
- **Criar testes básicos** para sincronização

---

## 🚀 PRÓXIMOS PASSOS IMEDIATOS

1. Instalar dependências: `npm install express socket.io`
2. Criar `server.js` básico
3. Criar `NetworkManager.js` básico
4. Testar conexão simples (2 clientes conectando)
5. Implementar sincronização de posição de 1 player

---

**DURAÇÃO TOTAL ESTIMADA:** 15-20 dias de desenvolvimento  
**COMPLEXIDADE:** ALTA  
**REQUISITOS:** Conhecimento de WebSockets, Networking, Game Development

