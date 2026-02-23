# SpeedRec - Rede Social de Recordes de Videogame

Plataforma para compartilhar speedruns, conquistas e recordes. PWA instalável, 100% gratuita (Vercel + Supabase free tier).

## Setup Rápido

### 1. Supabase

1. Crie um projeto em [supabase.com](https://supabase.com) (free tier)
2. Vá em **SQL Editor** e cole o conteúdo de `supabase-schema.sql` — execute
3. Em **Settings > API**, copie:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Em **Authentication > URL Configuration**, adicione `http://localhost:3000/auth/callback` nos redirect URLs

### 2. Projeto

```bash
cp .env.local.example .env.local
# Edite .env.local com suas chaves do Supabase

npm install
npm run dev
```

Acesse http://localhost:3000

### 3. Deploy (Vercel)

1. Push para GitHub
2. Importe no [vercel.com](https://vercel.com)
3. Adicione as env vars `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy!
5. Atualize o redirect URL no Supabase para `https://seu-dominio.vercel.app/auth/callback`

## Stack

- **Next.js 15** (App Router)
- **Supabase** (Auth + PostgreSQL + RLS)
- **Tailwind CSS**
- **Lucide React** (ícones)
- **PWA** instalável

## Funcionalidades

- Login/cadastro com email
- Perfis editáveis
- Postar recordes (jogo, categoria, tempo/score, link de vídeo)
- Feed cronológico
- Leaderboard por jogo/categoria
- Likes e comentários
- Anti-cheat: vídeo obrigatório + report/flag da comunidade (auto-reject com 5+ flags)
- Categorias: speedrun (Any%, 100%, Glitchless), highscore, challenge
