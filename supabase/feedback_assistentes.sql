-- Feedback Assistentes: tabela e funções no Supabase (projeto do feedback-integral).
-- Rode no SQL Editor do Supabase. ANTES, troque __SENHA_DO_PAINEL__ pela senha do painel
-- (a senha fica só no banco, nunca no repositório).

create table if not exists public.feedback_assistentes_respostas (
  email             text primary key,
  nome              text not null,
  respostas         int[] not null,
  total             int not null,
  material          text not null,
  compromisso       text[] not null default '{}',
  compromisso_outro text,
  enviado_em        timestamptz not null default now()
);

-- RLS ligada e nenhuma policy: ninguém lê ou grava a tabela direto pela API.
alter table public.feedback_assistentes_respostas enable row level security;
revoke all on public.feedback_assistentes_respostas from anon, authenticated;

-- Grava (ou atualiza) a resposta de uma assistente. Total e material são calculados aqui,
-- com as mesmas faixas de RANGES (dados.js): 18–35 · 36–48 · 49–62 · 63–66 · 67–72.
create or replace function public.feedback_assistentes_enviar(
  p_email text, p_nome text, p_respostas int[], p_compromisso text[], p_compromisso_outro text default null
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_email text := lower(trim(p_email));
  v_total int;
  v_material text;
  v_outro text := nullif(trim(coalesce(p_compromisso_outro, '')), '');
begin
  if v_email is null or v_email !~ '^[^@\s]+@maristabrasil\.org$' then
    raise exception 'E-mail inválido' using errcode = '22023';
  end if;
  if p_nome is null or length(trim(p_nome)) = 0 or length(p_nome) > 120 then
    raise exception 'Nome inválido' using errcode = '22023';
  end if;
  if p_respostas is null or coalesce(array_length(p_respostas, 1), 0) <> 18
     or exists (select 1 from unnest(p_respostas) r where r is null or r < 1 or r > 4) then
    raise exception 'Respostas inválidas: são 18 valores de 1 a 4' using errcode = '22023';
  end if;
  if coalesce(array_length(p_compromisso, 1), 0) > 10
     or exists (select 1 from unnest(p_compromisso) c where c is null or length(c) > 200) then
    raise exception 'Compromisso inválido' using errcode = '22023';
  end if;
  if length(v_outro) > 200 then
    raise exception 'Texto de "Outro" muito longo' using errcode = '22023';
  end if;
  if coalesce(array_length(p_compromisso, 1), 0) = 0 and v_outro is null then
    raise exception 'Marque pelo menos um compromisso' using errcode = '22023';
  end if;

  select sum(r) into v_total from unnest(p_respostas) r;
  v_material := case
    when v_total <= 35 then 'BORRACHA'
    when v_total <= 48 then 'GRAMPEADOR'
    when v_total <= 62 then 'LÁPIS DE COR'
    when v_total <= 66 then 'LAPISEIRA'
    else 'TINTA' end;

  insert into public.feedback_assistentes_respostas
    (email, nome, respostas, total, material, compromisso, compromisso_outro, enviado_em)
  values (v_email, trim(p_nome), p_respostas, v_total, v_material, coalesce(p_compromisso, '{}'), v_outro, now())
  on conflict (email) do update set
    nome = excluded.nome, respostas = excluded.respostas, total = excluded.total,
    material = excluded.material, compromisso = excluded.compromisso,
    compromisso_outro = excluded.compromisso_outro, enviado_em = excluded.enviado_em;
end $$;

-- Devolve todas as respostas para o painel, se a senha conferir.
create or replace function public.feedback_assistentes_painel(p_senha text)
returns setof public.feedback_assistentes_respostas
language plpgsql security definer set search_path = '' as $$
begin
  if p_senha is distinct from '__SENHA_DO_PAINEL__' then
    raise exception 'Senha incorreta' using errcode = '28P01';
  end if;
  return query select * from public.feedback_assistentes_respostas order by enviado_em;
end $$;

revoke all on function public.feedback_assistentes_enviar(text, text, int[], text[], text) from public;
revoke all on function public.feedback_assistentes_painel(text) from public;
grant execute on function public.feedback_assistentes_enviar(text, text, int[], text[], text) to anon;
grant execute on function public.feedback_assistentes_painel(text) to anon;
