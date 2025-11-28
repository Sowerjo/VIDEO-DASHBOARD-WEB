## 1. Architecture design

```mermaid
graph TD
  A[User Browser] --> B[React Frontend Application]
  B --> C[Supabase SDK]
  C --> D[Supabase Auth]
  C --> E[Supabase Database]
  C --> F[Supabase Storage]

  subgraph "Frontend Layer"
    B
  end

  subgraph "Service Layer (Supabase)"
    D
    E
    F
  end
```

## 2. Technology Description

* Frontend: React\@18 + tailwindcss\@3 + vite

* Initialization Tool: vite-init

* Backend: Supabase (BaaS)

* Database: PostgreSQL (via Supabase)

* Authentication: Supabase Auth

* Storage: Supabase Storage (para thumbnails customizadas)

## 3. Route definitions

| Route          | Purpose                                       |
| -------------- | --------------------------------------------- |
| /              | Dashboard principal, exibe vídeos e playlists |
| /auth/login    | Página de login com email/social              |
| /auth/register | Página de registro de novos usuários          |
| /video/add     | Formulário para adicionar novo vídeo          |
| /categories    | Gerenciamento de categorias                   |
| /playlists     | Visualização e edição de playlists            |
| /profile       | Perfil do usuário e configurações             |

## 4. API definitions

### 4.1 Core API

#### Autenticação de Usuário

```
POST /auth/v1/token
```

Request:

| Param Name | Param Type | isRequired | Description      |
| ---------- | ---------- | ---------- | ---------------- |
| email      | string     | true       | Email do usuário |
| password   | string     | true       | Senha do usuário |

#### Adicionar Vídeo

```
POST /rest/v1/videos
```

Request:

| Param Name     | Param Type | isRequired | Description             |
| -------------- | ---------- | ---------- | ----------------------- |
| youtube\_url   | string     | true       | URL completa do YouTube |
| title          | string     | true       | Título do vídeo         |
| category\_id   | uuid       | false      | ID da categoria         |
| playlist\_id   | uuid       | false      | ID da playlist pai      |
| thumbnail\_url | string     | false      | URL da thumbnail        |
| duration       | integer    | false      | Duração em segundos     |

#### Buscar Vídeos por Categoria

```
GET /rest/v1/videos?category_id=eq.{id}
```

#### Criar Playlist

```
POST /rest/v1/playlists
```

Request:

| Param Name | Param Type | isRequired | Description                           |
| ---------- | ---------- | ---------- | ------------------------------------- |
| name       | string     | true       | Nome da playlist                      |
| parent\_id | uuid       | false      | ID da playlist pai (para aninhamento) |
| color      | string     | false      | Cor em hexadecimal                    |
| icon       | string     | false      | Nome do ícone                         |

## 5. Server architecture diagram

```mermaid
graph TD
  A[Client / Frontend] --> B[Supabase Client SDK]
  B --> C[Supabase Auth Service]
  B --> D[Supabase Database]
  B --> E[Supabase Storage]
  B --> F[Row Level Security]

  subgraph "Client Side"
    A
    B
  end

  subgraph "Supabase Services"
    C
    D
    E
    F
  end
```

## 6. Data model

### 6.1 Data model definition

```mermaid
erDiagram
  USERS ||--o{ VIDEOS : creates
  USERS ||--o{ PLAYLISTS : creates
  USERS ||--o{ CATEGORIES : creates
  CATEGORIES ||--o{ VIDEOS : contains
  PLAYLISTS ||--o{ VIDEOS : contains
  PLAYLISTS ||--o{ PLAYLISTS : parent

  USERS {
    uuid id PK
    string email
    string name
    timestamp created_at
    timestamp updated_at
  }

  VIDEOS {
    uuid id PK
    uuid user_id FK
    uuid category_id FK
    uuid playlist_id FK
    string youtube_url
    string title
    string description
    string thumbnail_url
    integer duration
    timestamp created_at
    timestamp updated_at
  }

  CATEGORIES {
    uuid id PK
    uuid user_id FK
    string name
    string color
    string icon
    integer order_index
    timestamp created_at
  }

  PLAYLISTS {
    uuid id PK
    uuid user_id FK
    uuid parent_id FK
    string name
    string color
    string icon
    integer order_index
    timestamp created_at
    timestamp updated_at
  }
```

### 6.2 Data Definition Language

#### Tabela de Usuários (users)

```sql
-- create table users (gerenciado pelo Supabase Auth)
-- esta tabela é criada automaticamente, mas mostramos a estrutura para referência

-- create policies
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE USING (auth.uid() = id);
```

#### Tabela de Vídeos (videos)

```sql
-- create table
CREATE TABLE videos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  playlist_id UUID REFERENCES playlists(id) ON DELETE SET NULL,
  youtube_url VARCHAR(255) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  thumbnail_url VARCHAR(500),
  duration INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- create indexes
CREATE INDEX idx_videos_user_id ON videos(user_id);
CREATE INDEX idx_videos_category_id ON videos(category_id);
CREATE INDEX idx_videos_playlist_id ON videos(playlist_id);
CREATE INDEX idx_videos_created_at ON videos(created_at DESC);

-- create policies
CREATE POLICY "Users can view own videos" ON videos
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own videos" ON videos
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own videos" ON videos
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own videos" ON videos
  FOR DELETE USING (auth.uid() = user_id);
```

#### Tabela de Categorias (categories)

```sql
-- create table
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  color VARCHAR(7) DEFAULT '#6c5ce7',
  icon VARCHAR(50) DEFAULT 'folder',
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- create indexes
CREATE INDEX idx_categories_user_id ON categories(user_id);
CREATE INDEX idx_categories_order ON categories(order_index);

-- create policies
CREATE POLICY "Users can view own categories" ON categories
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own categories" ON categories
  FOR ALL USING (auth.uid() = user_id);
```

#### Tabela de Playlists (playlists)

```sql
-- create table
CREATE TABLE playlists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  parent_id UUID REFERENCES playlists(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  color VARCHAR(7) DEFAULT '#74b9ff',
  icon VARCHAR(50) DEFAULT 'playlist',
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- create indexes
CREATE INDEX idx_playlists_user_id ON playlists(user_id);
CREATE INDEX idx_playlists_parent_id ON playlists(parent_id);
CREATE INDEX idx_playlists_order ON playlists(order_index);

-- create policies
CREATE POLICY "Users can view own playlists" ON playlists
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own playlists" ON playlists
  FOR ALL USING (auth.uid() = user_id);

-- grant permissions
GRANT SELECT ON videos TO anon;
GRANT ALL PRIVILEGES ON videos TO authenticated;
GRANT SELECT ON categories TO anon;
GRANT ALL PRIVILEGES ON categories TO authenticated;
GRANT SELECT ON playlists TO anon;
GRANT ALL PRIVILEGES ON playlists TO authenticated;
```

