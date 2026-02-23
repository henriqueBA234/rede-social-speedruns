-- =============================================
-- SpeedRun Social - Supabase Database Schema
-- =============================================
-- Execute este SQL no Supabase SQL Editor (Dashboard > SQL Editor)

-- 1. Profiles (estende auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique not null,
  display_name text,
  avatar_url text,
  bio text,
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Profiles visíveis publicamente" on public.profiles
  for select using (true);

create policy "Usuário edita próprio perfil" on public.profiles
  for update using (auth.uid() = id);

create policy "Usuário insere próprio perfil" on public.profiles
  for insert with check (auth.uid() = id);

-- 2. Games (catálogo de jogos)
create table public.games (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  slug text unique not null,
  cover_url text,
  created_at timestamptz default now()
);

alter table public.games enable row level security;
create policy "Games visíveis publicamente" on public.games for select using (true);
create policy "Usuários autenticados criam games" on public.games
  for insert with check (auth.role() = 'authenticated');

-- 3. Categories (tipos de run por jogo)
create table public.categories (
  id uuid default gen_random_uuid() primary key,
  game_id uuid references public.games on delete cascade not null,
  name text not null, -- ex: "Any%", "100%", "Glitchless"
  type text not null check (type in ('speedrun', 'highscore', 'challenge')),
  created_at timestamptz default now(),
  unique(game_id, name)
);

alter table public.categories enable row level security;
create policy "Categories visíveis publicamente" on public.categories for select using (true);
create policy "Usuários autenticados criam categories" on public.categories
  for insert with check (auth.role() = 'authenticated');

-- 4. Records (posts de recordes)
create table public.records (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles on delete cascade not null,
  game_id uuid references public.games on delete cascade not null,
  category_id uuid references public.categories on delete cascade not null,
  title text not null,
  description text,
  time_ms bigint, -- tempo em milissegundos (para speedruns)
  score bigint,   -- pontuação (para highscores)
  video_url text not null,
  video_duration_seconds int, -- duração extraída do vídeo
  status text default 'verified' check (status in ('verified', 'rejected')),
  flag_count int default 0,
  likes_count int default 0,
  comments_count int default 0,
  created_at timestamptz default now()
);

alter table public.records enable row level security;
create policy "Records visíveis publicamente" on public.records for select using (true);
create policy "Usuário cria próprios records" on public.records
  for insert with check (auth.uid() = user_id);
create policy "Usuário edita próprios records" on public.records
  for update using (auth.uid() = user_id);
create policy "Usuário deleta próprios records" on public.records
  for delete using (auth.uid() = user_id);

-- 5. Likes
create table public.likes (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles on delete cascade not null,
  record_id uuid references public.records on delete cascade not null,
  created_at timestamptz default now(),
  unique(user_id, record_id)
);

alter table public.likes enable row level security;
create policy "Likes visíveis publicamente" on public.likes for select using (true);
create policy "Usuário dá like" on public.likes
  for insert with check (auth.uid() = user_id);
create policy "Usuário remove like" on public.likes
  for delete using (auth.uid() = user_id);

-- 6. Comments
create table public.comments (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles on delete cascade not null,
  record_id uuid references public.records on delete cascade not null,
  body text not null,
  created_at timestamptz default now()
);

alter table public.comments enable row level security;
create policy "Comments visíveis publicamente" on public.comments for select using (true);
create policy "Usuário cria comments" on public.comments
  for insert with check (auth.uid() = user_id);
create policy "Usuário deleta próprios comments" on public.comments
  for delete using (auth.uid() = user_id);

-- 7. Flags (reports anti-cheat da comunidade)
create table public.flags (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles on delete cascade not null,
  record_id uuid references public.records on delete cascade not null,
  reason text not null,
  created_at timestamptz default now(),
  unique(user_id, record_id)
);

alter table public.flags enable row level security;
create policy "Flags visíveis publicamente" on public.flags for select using (true);
create policy "Usuário cria flag" on public.flags
  for insert with check (auth.uid() = user_id);

-- 8. Funções auxiliares

-- Incrementar/decrementar likes_count no record
create or replace function public.handle_like_insert()
returns trigger as $$
begin
  update public.records set likes_count = likes_count + 1 where id = new.record_id;
  return new;
end;
$$ language plpgsql security definer;

create or replace function public.handle_like_delete()
returns trigger as $$
begin
  update public.records set likes_count = likes_count - 1 where id = old.record_id;
  return old;
end;
$$ language plpgsql security definer;

create trigger on_like_insert after insert on public.likes
  for each row execute function public.handle_like_insert();

create trigger on_like_delete after delete on public.likes
  for each row execute function public.handle_like_delete();

-- Incrementar/decrementar comments_count
create or replace function public.handle_comment_insert()
returns trigger as $$
begin
  update public.records set comments_count = comments_count + 1 where id = new.record_id;
  return new;
end;
$$ language plpgsql security definer;

create or replace function public.handle_comment_delete()
returns trigger as $$
begin
  update public.records set comments_count = comments_count - 1 where id = old.record_id;
  return old;
end;
$$ language plpgsql security definer;

create trigger on_comment_insert after insert on public.comments
  for each row execute function public.handle_comment_insert();

create trigger on_comment_delete after delete on public.comments
  for each row execute function public.handle_comment_delete();

-- Incrementar flag_count
create or replace function public.handle_flag_insert()
returns trigger as $$
begin
  update public.records set flag_count = flag_count + 1 where id = new.record_id;
  -- Auto-reject se tiver 5+ flags
  update public.records set status = 'rejected' where id = new.record_id and flag_count >= 5;
  return new;
end;
$$ language plpgsql security definer;

create trigger on_flag_insert after insert on public.flags
  for each row execute function public.handle_flag_insert();

-- Auto-criar perfil quando usuário se registra
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- 9. Indexes para performance
create index idx_records_game on public.records(game_id);
create index idx_records_category on public.records(category_id);
create index idx_records_user on public.records(user_id);
create index idx_records_created on public.records(created_at desc);
create index idx_comments_record on public.comments(record_id);
create index idx_likes_record on public.likes(record_id);
create index idx_categories_game on public.categories(game_id);

-- 10. Seed data (jogos populares de exemplo)
insert into public.games (name, slug, cover_url) values
  ('Super Mario 64', 'super-mario-64', 'https://images.igdb.com/igdb/image/upload/t_cover_big/co5vmg.webp'),
  ('The Legend of Zelda: Ocarina of Time', 'zelda-oot', 'https://images.igdb.com/igdb/image/upload/t_cover_big/co3nlb.webp'),
  ('Celeste', 'celeste', 'https://images.igdb.com/igdb/image/upload/t_cover_big/co3byy.webp'),
  ('Dark Souls', 'dark-souls', 'https://images.igdb.com/igdb/image/upload/t_cover_big/co1x78.webp'),
  ('Minecraft', 'minecraft', 'https://images.igdb.com/igdb/image/upload/t_cover_big/co49x5.webp'),
  ('Hollow Knight', 'hollow-knight', 'https://images.igdb.com/igdb/image/upload/t_cover_big/co1rgi.webp'),
  ('Elden Ring', 'elden-ring', 'https://images.igdb.com/igdb/image/upload/t_cover_big/co4jni.webp'),
  ('Portal', 'portal', 'https://images.igdb.com/igdb/image/upload/t_cover_big/co1x7d.webp');

-- Categorias de exemplo
do $$
declare
  g record;
begin
  for g in select id from public.games loop
    insert into public.categories (game_id, name, type) values
      (g.id, 'Any%', 'speedrun'),
      (g.id, '100%', 'speedrun'),
      (g.id, 'Glitchless', 'speedrun'),
      (g.id, 'High Score', 'highscore');
  end loop;
end $$;
