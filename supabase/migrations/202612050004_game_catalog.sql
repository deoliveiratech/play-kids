create table if not exists public.games (
  id text primary key check (id in ('shapes','animals','coloring','math','maze','robot','knowledge','flags','cities')),
  name text not null,
  description text not null,
  category text not null check (category in ('junior','explorer')),
  min_age smallint not null check (min_age between 1 and 18),
  recommended_max_age smallint not null check (recommended_max_age between min_age and 18),
  emoji text not null,
  skills text[] not null default '{}',
  enabled boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.games enable row level security;
create policy "game catalog is readable" on public.games
  for select to anon, authenticated using (true);
grant select on public.games to anon, authenticated;

insert into public.games (id,name,description,category,min_age,recommended_max_age,emoji,skills,enabled)
values
  ('shapes','Formas & Cores','Encontre cores e formas pelo caminho.','junior',3,6,'🔷',array['Reconhecimento visual','Coordenação motora'],true),
  ('animals','Animais & Sons','Descubra quem faz cada som.','junior',3,6,'🐮',array['Memória','Vocabulário'],true),
  ('coloring','Pintura Digital','Crie uma obra colorida do seu jeito.','junior',3,8,'🎨',array['Criatividade','Coordenação motora'],true),
  ('math','Aventura Matemática','Resolva desafios para explorar a ilha.','explorer',7,12,'🧭',array['Matemática','Resolução de problemas'],true),
  ('maze','Labirinto do Tesouro','Encontre a saída e descubra o tesouro.','explorer',7,12,'🗺️',array['Planejamento','Raciocínio lógico'],true),
  ('robot','Programe o Robô','Organize comandos e guie o robô.','explorer',7,12,'🤖',array['Algoritmos','Planejamento'],true),
  ('knowledge','Conhecimentos do Mundo','Explore continentes, oceanos e países.','explorer',7,12,'🌍',array['Geografia','Conhecimentos gerais','Leitura'],true),
  ('flags','Bandeiras do Mundo','Descubra bandeiras de países, estados e cidades.','explorer',7,12,'🚩',array['Geografia','Memória visual','Conhecimentos gerais'],true),
  ('cities','Capitais & Cidades','Explore capitais e cidades de vários países.','explorer',7,12,'🏙️',array['Geografia','Memória','Conhecimentos gerais'],true)
on conflict (id) do update set
  name = excluded.name,
  description = excluded.description,
  category = excluded.category,
  min_age = excluded.min_age,
  recommended_max_age = excluded.recommended_max_age,
  emoji = excluded.emoji,
  skills = excluded.skills,
  enabled = excluded.enabled,
  updated_at = now();
