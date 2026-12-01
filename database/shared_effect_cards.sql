begin;

insert into public.game_cards(id, category, title, prompt, mode) values
('C01', 'cotidiano', 'Lata de conserva', 'A folha de flandres tem um revestimento de símbolo Sn. Qual metal forma essa camada? Se acertar, avance uma casa.', 'text'),
('C02', 'cotidiano', 'Lata de bebida', 'O corpo desta lata é feito de um metal leve de símbolo Al. Qual é seu nome? Se acertar, avance uma casa.', 'text'),
('C03', 'cotidiano', 'Traço de lápis', 'A grafita deixa um traço escuro no papel. De qual elemento ela é formada? Se acertar, avance uma casa.', 'text'),
('C04', 'cotidiano', 'Na mesa', 'O sal de cozinha contém NaCl. Qual elemento dessa fórmula tem o símbolo Na? Se acertar, avance uma casa.', 'text'),
('C05', 'cotidiano', 'Balão de festa', 'Qual gás nobre, mais leve que o ar, pode manter um balão flutuando? Se acertar, avance uma casa.', 'text'),
('C06', 'cotidiano', 'No cacho', 'A banana contém um nutriente mineral de símbolo K. Qual é o seu nome? Se acertar, avance uma casa.', 'text'),
('C07', 'cotidiano', 'Dentro do chip', 'Qual elemento de símbolo Si é usado como semicondutor nos chips? Se acertar, avance uma casa.', 'text'),
('C08', 'cotidiano', 'Na escova', 'Este creme dental contém fluoreto de sódio (NaF). Qual elemento é representado por F? Se acertar, avance uma casa.', 'text'),
('C09', 'cotidiano', 'Da areia ao vidro', 'A sílica da areia tem fórmula SiO₂. Qual elemento aparece duas vezes em cada unidade dessa fórmula? Se acertar, avance uma casa.', 'text'),
('C10', 'cotidiano', 'Luz de letreiro', 'Neste letreiro, o gás de símbolo Ne emite luz alaranjada. Qual é seu nome? Se acertar, avance uma casa.', 'text'),
('C11', 'cotidiano', 'Risco no quadro', 'Este giz contém carbonato de cálcio. Qual é o símbolo do metal presente nesse composto? Se acertar, avance uma casa.', 'text'),
('C12', 'cotidiano', 'Sal iodado', 'O iodato de potássio (KIO₃) é usado no sal iodado. Qual elemento tem o símbolo I? Se acertar, avance uma casa.', 'text'),
('D01', 'desafio', 'Parentes na tabela', 'Sódio e potássio estão no grupo 1. Cite outro metal desse grupo. Se acertar, avance duas casas.', 'text'),
('D02', 'desafio', 'Vizinhos de linha', 'Entre Na, Mg e Ca, quais estão no mesmo período? Se acertar, avance duas casas.', 'text'),
('D03', 'desafio', 'O lugar vazio', 'Na sequência de números atômicos 6, 7 e 8, qual símbolo fica entre C e O? Se acertar, avance duas casas.', 'text'),
('D04', 'desafio', 'Primeira dupla', 'Quais são os dois elementos do primeiro período? Se acertar, avance duas casas.', 'text'),
('D05', 'desafio', 'Na mesma coluna', 'Qual pertence ao grupo do cloro: bromo ou argônio? Se acertar, avance duas casas.', 'text'),
('D06', 'desafio', 'Da esquerda à direita', 'No período 3, qual vem primeiro: silício ou fósforo? Se acertar, avance duas casas.', 'text'),
('D07', 'desafio', 'Sal em duas casas', 'No NaCl, qual elemento pertence ao grupo 17? Se acertar, avance duas casas.', 'text'),
('D08', 'desafio', 'Camada externa', 'Compare os átomos neutros. Qual tem dois elétrons na camada mais externa? Se acertar, avance duas casas.', 'text'),
('D09', 'desafio', 'Símbolo escondido', 'O símbolo do estanho vem do latim stannum. Como ele é escrito? Se acertar, avance duas casas.', 'text'),
('D10', 'desafio', 'O próximo gás nobre', 'Descendo o grupo 18 a partir do neônio, qual gás nobre vem logo depois? Se acertar, avance duas casas.', 'text'),
('D11', 'desafio', 'Ordem crescente', 'Ordene Li, C e Be do menor para o maior número atômico. Se acertar, avance duas casas.', 'text'),
('D12', 'desafio', 'Três pistas', 'Estou no período 3, no grupo 16 e meu símbolo tem uma letra. Quem sou? Se acertar, avance duas casas.', 'text'),
('A01', 'acontecimento', 'Atalho das raízes', 'Vá à casa de identificação mais próxima. Resolva uma carta B.', 'text'),
('A02', 'acontecimento', 'Folha ao vento', 'Avance uma casa e encerre o turno.', 'text'),
('A03', 'acontecimento', 'Galho bifurcado', 'Escolha: avance uma casa ou recue uma casa. Encerre o turno.', 'text'),
('A04', 'acontecimento', 'Reserva de sementes', 'Guarde esta carta de Acontecimento. Em um turno futuro, antes de revelar a carta, troque entre Identificação, Cotidiano e Desafio.', 'text'),
('A05', 'acontecimento', 'Trilha da samambaia', 'Permaneça nesta casa. Compre e resolva uma carta de Cotidiano.', 'text'),
('A06', 'acontecimento', 'Nó na raiz', 'Recue uma casa e encerre o turno.', 'text'),
('A07', 'acontecimento', 'Ponte de cipós', 'Avance duas casas e encerre o turno.', 'text'),
('A08', 'acontecimento', 'Ramos gêmeos', 'Escolha Cotidiano ou Desafio. Compre e resolva uma carta da pilha escolhida.', 'text'),
('A09', 'acontecimento', 'Broto em espiral', 'Permaneça nesta casa. Compre e resolva uma carta de Desafio.', 'text'),
('A10', 'acontecimento', 'Semente viajante', 'Vá à casa de Cotidiano mais próxima e resolva uma carta dessa pilha.', 'text'),
('A11', 'acontecimento', 'Tronco oco', 'Permaneça nesta casa. O mestre entrega uma carta B da sua missão para identificação.', 'text'),
('A12', 'acontecimento', 'Chamado da copa', 'Vá à casa de Desafio mais próxima e resolva uma carta dessa pilha.', 'text')
on conflict (id) do update set category=excluded.category, title=excluded.title, prompt=excluded.prompt, mode=excluded.mode, options='[]'::jsonb;

insert into game_private.card_keys(card_id,reference) values
('C01', 'Estanho (Sn)'),
('C02', 'Alumínio (Al)'),
('C03', 'Carbono (C)'),
('C04', 'Sódio (Na)'),
('C05', 'Hélio (He)'),
('C06', 'Potássio (K)'),
('C07', 'Silício (Si)'),
('C08', 'Flúor (F)'),
('C09', 'Oxigênio (O)'),
('C10', 'Neônio (Ne)'),
('C11', 'Ca'),
('C12', 'Iodo (I)'),
('D01', 'Li, Rb, Cs ou Fr'),
('D02', 'Na e Mg'),
('D03', 'N'),
('D04', 'H e He'),
('D05', 'Bromo (Br)'),
('D06', 'Silício (Si)'),
('D07', 'Cloro (Cl)'),
('D08', 'Magnésio (Mg)'),
('D09', 'Sn'),
('D10', 'Argônio (Ar)'),
('D11', 'Li, Be, C'),
('D12', 'Enxofre (S)'),
('A01', 'Vá à casa de identificação mais próxima. Resolva uma carta B.'),
('A02', 'Avance uma casa e encerre o turno.'),
('A03', 'Escolha: avance uma casa ou recue uma casa. Encerre o turno.'),
('A04', 'Guarde esta carta de Acontecimento. Em um turno futuro, antes de revelar a carta, troque entre Identificação, Cotidiano e Desafio.'),
('A05', 'Permaneça nesta casa. Compre e resolva uma carta de Cotidiano.'),
('A06', 'Recue uma casa e encerre o turno.'),
('A07', 'Avance duas casas e encerre o turno.'),
('A08', 'Escolha Cotidiano ou Desafio. Compre e resolva uma carta da pilha escolhida.'),
('A09', 'Permaneça nesta casa. Compre e resolva uma carta de Desafio.'),
('A10', 'Vá à casa de Cotidiano mais próxima e resolva uma carta dessa pilha.'),
('A11', 'Permaneça nesta casa. O mestre entrega uma carta B da sua missão para identificação.'),
('A12', 'Vá à casa de Desafio mais próxima e resolva uma carta dessa pilha.')
on conflict (card_id) do update set reference=excluded.reference, correct_index=null;

create or replace function game_private.move_pawn(p_room uuid,p_node integer)
returns integer language plpgsql security definer set search_path=''
as $$
declare
 v_room public.game_rooms%rowtype; v_player public.game_players%rowtype;
 v_old integer; v_remaining integer; v_category text; v_card text;
begin
 if auth.uid() is null then raise exception 'Autenticação necessária'; end if;
 select * into v_room from public.game_rooms where id=p_room for update;
 if not found or v_room.phase<>'moving' or v_room.remaining_steps<1 then
   raise exception 'Movimentação não permitida';
 end if;
 select * into v_player from public.game_players
   where room_id=p_room and seat=v_room.current_seat and active for update;
 if not found or v_player.user_id<>auth.uid() then raise exception 'Não é o seu turno'; end if;
 v_old:=v_player.node_id;
 if p_node is null or not exists(select 1 from game_private.board_edges e
   where (e.a=v_old and e.b=p_node) or (e.a=p_node and e.b=v_old))
 then raise exception 'Esse galho não está conectado à casa atual'; end if;
 v_remaining:=v_room.remaining_steps-1;
 update public.game_players set node_id=p_node where id=v_player.id;
 update public.game_rooms set remaining_steps=v_remaining,
  phase=case when v_remaining=0 then 'challenge' else 'moving' end,
  revision=revision+1,updated_at=now() where id=p_room;
 if v_remaining=0 then
   v_category:=case
     when (p_node*17)%48<20 then 'identificacao'
     when (p_node*17)%48<32 then 'cotidiano'
     when (p_node*17)%48<42 then 'desafio'
     else 'acontecimento' end;
   select id into v_card
     from public.game_cards c
     where c.category=v_category and (v_category='identificacao' or c.id ~ '^[CDA](0[1-9]|1[0-2])$')
       and (v_category<>'identificacao' or not exists(
         select 1 from public.game_claims cl where cl.room_id=p_room and cl.symbol=c.symbol
       ))
     order by md5(c.id||':'||p_room::text||':'||v_room.revision::text)
     limit 1;
   if v_card is null then
     select id into v_card from public.game_cards c where c.category=v_category and (v_category='identificacao' or c.id ~ '^[CDA](0[1-9]|1[0-2])$')
       order by md5(c.id||':'||p_room::text||':'||v_room.revision::text) limit 1;
   end if;
   if v_card is null then raise exception 'Baralho desta categoria está vazio'; end if;
   insert into public.game_room_challenges(room_id,turn_index,card_id,player_id,node_id)
     values(p_room,v_room.turn_index,v_card,v_player.user_id,p_node);
   insert into public.game_events(room_id,actor_id,kind,payload)
     values(p_room,auth.uid(),'card_opened',
       jsonb_build_object('card',v_card,'category',v_category,'turn',v_room.turn_index));
 end if;
 insert into public.game_events(room_id,actor_id,kind,payload)
   values(p_room,auth.uid(),'pawn_moved',jsonb_build_object('from',v_old,'to',p_node));
 return v_remaining;
end $$;

commit;
