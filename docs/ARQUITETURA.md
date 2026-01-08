# Arquitetura do Projeto

Este documento descreve a estrutura e organização do código do Syntax Eater.

## 📂 Estrutura de Diretórios

### `/js/core/`
Sistemas fundamentais do jogo que são carregados primeiro e não dependem de outros módulos do jogo.

- **background.js** - Sistema de renderização de fundo
- **camera.js** - Sistema de câmera que segue o jogador
- **input.js** - Gerenciamento de entrada (teclado, mouse, touch)
- **SoundManager.js** - Sistema de áudio e efeitos sonoros

### `/js/entities/`
Classes que representam entidades do jogo (objetos que existem no mundo do jogo).

- **player.js** - Classe do jogador
- **enemy.js** - Classe base dos inimigos
- **projectile.js** - Projéteis disparados
- **loot.js** - Sistema de itens coletáveis (Orbs, DataCaches)

### `/js/systems/`
Sistemas de jogo que gerenciam mecânicas e lógicas complexas.

- **collision.js** - Sistema de detecção e resolução de colisões
- **spawner.js** - Sistema de geração de inimigos
- **upgrade.js** - Sistema de upgrades e progressão
- **particles.js** - Sistema de partículas e efeitos visuais
- **floatingtext.js** - Sistema de textos flutuantes
- **combo.js** - Sistema de combos
- **GarbageCollector.js** - Sistema especial de obstáculos

### `/js/ui/`
Componentes relacionados à interface do usuário e localização.

- **translations.js** - Sistema de tradução (i18n)
- **icons.js** - Ícones SVG e recursos visuais da UI

### `/js/main.js`
Loop principal do jogo e inicialização. Deve ser carregado por último.

## 🔄 Ordem de Carregamento

Os scripts devem ser carregados na seguinte ordem no `index.html`:

1. **Core Systems** - Fundamentos do jogo
2. **Entities** - Entidades que serão usadas pelos sistemas
3. **Game Systems** - Sistemas que dependem das entidades
4. **UI** - Interface do usuário
5. **Main** - Loop principal

## 🎯 Dependências

```
main.js
├── core/ (todos)
├── entities/ (todos)
├── systems/ (todos)
└── ui/ (todos)

systems/collision.js
├── entities/player.js
├── entities/enemy.js
└── entities/loot.js

systems/spawner.js
└── entities/enemy.js

entities/loot.js
└── entities/player.js
```

## 📝 Convenções

- Cada arquivo contém uma classe principal ou um conjunto de classes relacionadas
- Nomes de classes seguem PascalCase
- Nomes de funções seguem camelCase
- Arquivos são nomeados em camelCase para corresponder à classe principal

## 🚀 Expansão Futura

Para adicionar novos recursos:

- **Novas entidades**: Adicione em `/js/entities/`
- **Novos sistemas**: Adicione em `/js/systems/`
- **Novos recursos visuais**: Adicione em `/assets/images/`
- **Novos sons**: Adicione em `/assets/audio/`
- **Novas traduções**: Atualize `/js/ui/translations.js`


