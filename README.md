# Syntax Eater

Um jogo web de sobrevivência inspirado em Vampire Survivors, desenvolvido com JavaScript vanilla e Canvas API.

## 📋 Descrição

Syntax Eater é um jogo de ação onde você controla um personagem que deve sobreviver contra ondas infinitas de inimigos. Colete XP, suba de nível, escolha upgrades e sobreviva o máximo de tempo possível.

## 🚀 Como Executar

### Opção 1: Servidor HTTP Simples

1. Certifique-se de ter o Node.js instalado
2. Instale as dependências:
```bash
npm install
```

3. Execute um servidor HTTP local. Você pode usar:
   - Live Server (extensão do VS Code)
   - Python: `python -m http.server 8000`
   - Node.js: `npx http-server`

4. Acesse `http://localhost:8000` no navegador

### Opção 2: Usando nginx

Consulte o arquivo `config/nginx.conf` para configuração do servidor.

## 🎮 Controles

- **WASD**: Movimentar
- **SPACE**: Dash
- **Q**: Brute Force
- **E**: Root Access
- **R**: Overclock
- **T**: Blue Screen
- **Y**: Kernel Panic
- **U**: Quantum Entanglement

## 📁 Estrutura do Projeto

```
.
├── assets/          # Recursos do jogo
│   ├── images/      # Imagens e sprites
│   ├── audio/       # Sons e música
│   └── fonts/       # Fontes personalizadas
├── css/             # Estilos CSS
│   └── style.css
├── docs/            # Documentação
│   └── PLANO_MULTIPLAYER.md
├── js/              # Código JavaScript
│   ├── core/        # Sistemas core do jogo
│   │   ├── background.js
│   │   ├── camera.js
│   │   ├── input.js
│   │   └── SoundManager.js
│   ├── entities/    # Entidades do jogo
│   │   ├── enemy.js
│   │   ├── loot.js
│   │   ├── player.js
│   │   └── projectile.js
│   ├── systems/     # Sistemas de jogo
│   │   ├── collision.js
│   │   ├── combo.js
│   │   ├── floatingtext.js
│   │   ├── GarbageCollector.js
│   │   ├── particles.js
│   │   ├── spawner.js
│   │   └── upgrade.js
│   ├── ui/          # Interface do usuário
│   │   ├── icons.js
│   │   └── translations.js
│   └── main.js      # Loop principal do jogo
├── index.html       # Página principal
├── package.json     # Dependências do projeto
└── README.md        # Documentação do projeto
```

## 📚 Documentação

- [Arquitetura do Projeto](docs/ARQUITETURA.md) - Estrutura detalhada do código
- [Plano Multiplayer](docs/PLANO_MULTIPLAYER.md) - Planejamento para funcionalidades multiplayer

## 🛠️ Tecnologias

- JavaScript (Vanilla)
- HTML5 Canvas
- CSS3
- Express (para servidor)
- Socket.io (para futuras funcionalidades multiplayer)

## 📝 Licença

ISC

## 👨‍💻 Autor

Projeto desenvolvido como jogo de sobrevivência web.

