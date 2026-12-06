create table public.quiz_results(id uuid primary key, name text not null, normalized_name text unique not null, answers integer[] not null, score integer not null, created_at timestamptz default now());
create table public.quiz_control(id boolean primary key default true check(id), accepting boolean not null default false);
insert into public.quiz_control values(true,false);
create table public.quiz_admins(id uuid primary key references auth.users(id));
alter table public.quiz_results enable row level security;
alter table public.quiz_control enable row level security;
alter table public.quiz_admins enable row level security;
create policy own_admin on public.quiz_admins for select to authenticated using(id=auth.uid());
create policy admin_read on public.quiz_results for select to authenticated using(exists(select 1 from public.quiz_admins where id=auth.uid()));
create policy admin_control on public.quiz_control for all to authenticated using(exists(select 1 from public.quiz_admins where id=auth.uid())) with check(exists(select 1 from public.quiz_admins where id=auth.uid()));
revoke all on public.quiz_results,public.quiz_control,public.quiz_admins from anon,authenticated;
grant select on public.quiz_results,public.quiz_admins to authenticated;
grant select,update on public.quiz_control to authenticated;
create function public.submit_quiz(p_id uuid,p_name text,p_answers integer[]) returns integer language plpgsql security definer set search_path='' as $$
declare n text; s integer; prior public.quiz_results%rowtype;
begin
n:=regexp_replace(trim(p_name),'\s+',' ','g');
if n is null or char_length(n) not between 2 and 100 or n ~ '^[=+@-]' or n ~ '[[:cntrl:]]' or p_id is null or p_answers is null or cardinality(p_answers)<>5 or exists(select 1 from unnest(p_answers) a where a is null or a not between 0 and 3) then raise exception 'ข้อมูลไม่ถูกต้อง'; end if;
perform pg_advisory_xact_lock(3920);
select * into prior from public.quiz_results where id=p_id;
if found then if prior.name=n and prior.answers=p_answers then return prior.score; else raise exception 'รายการซ้ำ'; end if; end if;
if not exists(select 1 from public.quiz_control where accepting) then raise exception 'ยังไม่เปิดรับคำตอบ'; end if;
if exists(select 1 from public.quiz_results where normalized_name=lower(n)) then raise exception 'พบชื่อซ้ำ กรุณาติดต่อผู้จัด'; end if;
s:=(select count(*) from unnest(p_answers,array[1,2,0,3,1]) as t(a,b) where a=b);
insert into public.quiz_results(id,name,normalized_name,answers,score) values(p_id,n,lower(n),p_answers,s);
return s;
end $$;
revoke all on function public.submit_quiz(uuid,text,integer[]) from public;
grant execute on function public.submit_quiz(uuid,text,integer[]) to anon,authenticated;
