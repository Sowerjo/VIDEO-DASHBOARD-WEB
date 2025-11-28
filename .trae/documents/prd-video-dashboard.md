## 1. Product Overview
Dashboard completo para gerenciamento de vídeos do YouTube com categorização e playlists aninhadas. Permite aos usuários organizar seus vídeos favoritos de forma hierárquica e visual.

O produto resolve o problema de organização de conteúdo do YouTube, permitindo que criadores, educadores e usuários comuns criem suas próprias bibliotecas personalizadas de vídeos com categorias e estruturas de playlists complexas.

## 2. Core Features

### 2.1 User Roles
| Role | Registration Method | Core Permissions |
|------|---------------------|------------------|
| Usuário Comum | Email/Social Login | Criar/editar/excluir próprios vídeos, categorias e playlists |
| Usuário Premium | Upgrade via pagamento | Limite aumentado de vídeos e playlists, exportação de dados |

### 2.2 Feature Module
Nosso dashboard de vídeos consiste nos seguintes elementos principais:
1. **Dashboard principal**: visualização geral, navegação lateral, cards de vídeos e playlists
2. **Modal de vídeo**: player do YouTube em modal fullscreen com controles
3. **Gerenciamento de categorias**: criar/editar/excluir categorias com cores e ícones
4. **Playlist Manager**: criar playlists aninhadas, arrastar e soltar para reorganizar
5. **Adicionar vídeo**: formulário com URL do YouTube, seleção de categoria e playlist

### 2.3 Page Details
| Page Name | Module Name | Feature description |
|-----------|-------------|---------------------|
| Dashboard principal | Header | Exibir logo, barra de busca global, botão de adicionar vídeo, menu de usuário |
| Dashboard principal | Sidebar Navigation | Listar categorias, playlists raiz, estatísticas rápidas |
| Dashboard principal | Video Cards Grid | Cards responsivos com thumbnail, título, duração, categoria, botão play |
| Dashboard principal | Playlist Cards | Cards de playlists com contador de itens, ícone de pasta, preview de conteúdo |
| Modal de vídeo | YouTube Player | Player embebido do YouTube com controles padrão, botão fullscreen |
| Modal de vídeo | Video Info | Título, descrição, categoria, data de adição, botões de ação (editar, excluir) |
| Gerenciar categorias | Category Form | Campo nome, seletor de cor, ícone, lista de categorias existentes |
| Gerenciar categorias | Category Actions | Editar nome/cor/ícone, excluir (com confirmação), reordenar drag-and-drop |
| Playlist Manager | Playlist Tree | Visualização hierárquica de playlists com expandir/recolher |
| Playlist Manager | Nested Playlists | Arrastar playlists para dentro de outras, criar sub-níveis ilimitados |
| Adicionar vídeo | URL Input | Validação automática de URLs do YouTube, preview de thumbnail |
| Adicionar vídeo | Metadata Selection | Dropdown de categorias, árvore de playlists para seleção |

## 3. Core Process
### Fluxo do Usuário Comum:
1. Usuário acessa o dashboard e vê seus vídeos organizados por categoria
2. Clica em "Adicionar Vídeo" e insere URL do YouTube
3. Sistema valida URL e busca metadados automaticamente
4. Usuário seleciona categoria e playlist desejada
5. Vídeo aparece no dashboard com thumbnail e informações
6. Clicar no vídeo abre modal com player do YouTube
7. Usuário pode criar playlists e organizar vídeos hierarquicamente

### Fluxo de Gerenciamento de Playlists:
1. Usuário clica em "Nova Playlist" no sidebar
2. Digita nome e escolhe cor/ícone
3. Pode arrastar vídeos existentes para dentro da playlist
4. Pode criar sub-playlists arrastando uma playlist para dentro de outra
5. Sistema mantém estrutura hierárquica visual com indentação

```mermaid
graph TD
  A[Dashboard Principal] --> B[Adicionar Vídeo]
  B --> C[Validar URL YouTube]
  C --> D[Selecionar Categoria/Playlist]
  D --> E[Vídeo Adicionado]
  E --> A
  A --> F[Modal de Vídeo]
  A --> G[Gerenciar Playlists]
  G --> H[Criar Playlist]
  H --> I[Adicionar à Playlist]
  I --> A
```

## 4. User Interface Design

### 4.1 Design Style
- **Cores primárias**: Azul escuro (#1a1a2e) para header, branco (#ffffff) para cards
- **Cores secundárias**: Roxo (#6c5ce7) para botões primários, cinza claro (#f8f9fa) para fundo
- **Botões**: Estilo arredondado com sombra suave, hover effects smooth
- **Tipografia**: Inter para headers, Roboto para body text
- **Tamanhos**: Headers 24-32px, body 14-16px, captions 12px
- **Ícones**: Material Design Icons, estilo outline
- **Layout**: Card-based com grid responsivo, sidebar fixa

### 4.2 Page Design Overview
| Page Name | Module Name | UI Elements |
|-----------|-------------|-------------|
| Dashboard principal | Header | Logo à esquerda, search bar central (300px), avatar usuário direita, fundo escuro gradiente |
| Dashboard principal | Video Cards | Cards 280px largura, thumbnail 16:9, título em negrito, badges de categoria coloridas, hover scale 1.02 |
| Dashboard principal | Playlist Cards | Cards com ícone de pasta, contador badge circular, preview horizontal de 3 thumbnails miniaturas |
| Modal de vídeo | Overlay | Fundo escuro semi-transparente, modal centralizado 80% viewport, borda arredondada 12px |
| Modal de vídeo | YouTube Player | Player responsivo 16:9, controles padrão YouTube, botão fechar no canto superior direito |
| Gerenciar categorias | Color Picker | Paleta de cores predefinidas em grid 4x4, ícones em grid scrollable horizontal |
| Playlist Manager | Tree View | Indentação visual por nível (20px por nível), linhas conectando nós, ícones de expandir/recolher |

### 4.3 Responsiveness
- **Desktop-first**: Otimizado para telas 1200px+, máximo 1400px container
- **Mobile-adaptive**: Menu hamburger para <768px, cards em coluna única
- **Touch optimization**: Cards com área de toque mínima 44px, swipe para ações em mobile
- **Breakpoints**: 320px, 768px, 1024px, 1200px, 1400px