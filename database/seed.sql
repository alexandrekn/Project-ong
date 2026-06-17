-- PetConecta - dados iniciais para PostgreSQL local
-- Login de teste: maria@email.com / 123456

insert into users (id, full_name, email, password_hash, phone, city, state, role, avatar_url, points)
values
('00000000-0000-0000-0000-000000000001', 'Maria Silva', 'maria@email.com', 'scrypt$706574636f6e656374612d64656d6f2d73616c742d32303236$e282430b8bee86b364ad83647e24fdb6d4943ba1664e69a62bc8c24c12bfe607dd928374af7723e568d14bc6c04dc8ed1164a48db82f6cb1d535b74e55355685', '559999999999', 'Restinga Sêca', 'RS', 'adopter', '/assets/avatars/maria.jpg', 280)
on conflict (email) do nothing;

insert into ongs (id, name, slug, city, state, image_url, rescued_count, pix_key, whatsapp, description, history, theme_color)
values
('10000000-0000-0000-0000-000000000001', 'Focinhos de Restinga Sêca', 'focinhos-de-restinga', 'Restinga Sêca', 'RS', '/assets/ongs/focinhos.jpg', 248, 'focinhos@exemplo.org', '559999999999', 'Resgate e cuidado de animais abandonados na região central do RS.', 'A Focinhos de Restinga Sêca atua no acolhimento temporário, recuperação e encaminhamento responsável de animais resgatados.', '#F2D965'),
('10000000-0000-0000-0000-000000000002', 'AUJUDE', 'aujude', 'Santa Maria', 'RS', '/assets/ongs/aujude.jpg', 412, 'aujude@exemplo.org', '559999999998', 'Associação de proteção animal com foco em cães e gatos em situação de risco.', 'A AUJUDE organiza lares temporários, campanhas de arrecadação e adoções responsáveis.', '#929FC1')
on conflict (slug) do nothing;

insert into pets (id, ong_id, name, slug, species, breed, gender, age_years, size, city, state, image_url, status, status_label, is_featured, is_urgent, vaccinated, neutered, description, history, tags)
values
('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'Thor', 'thor', 'Cachorro', 'Golden Retriever', 'Macho', 2, 'Grande', 'Porto Alegre', 'RS', '/assets/pets/thor.jpg', 'available', 'Adulto', true, false, true, true, 'Thor é um Golden Retriever super carinhoso e brincalhão que adora crianças e outros animais.', 'Conhece comandos básicos e adora passear.', array['Brincalhão','Dócil','Ama crianças','Vacinado','Vermifugado']),
('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000002', 'Luna', 'luna', 'Gato', 'Gato Siamês', 'Fêmea', 1, 'Pequeno', 'Canoas', 'RS', '/assets/pets/luna.jpg', 'available', 'Filhote', true, false, true, false, 'Luna é tranquila, curiosa e muito companheira.', 'Está em lar temporário até encontrar adoção responsável.', array['Calma','Carinhosa','Vacinada']),
('20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000001', 'Bob', 'bob', 'Cachorro', 'Vira-lata', 'Macho', 1, 'Médio', 'Restinga Sêca', 'RS', '/assets/pets/bob.jpg', 'urgent', 'Urgente', true, true, true, false, 'Bob precisa de um lar temporário ou adoção responsável com urgência.', 'Foi resgatado em situação de abandono e está em recuperação.', array['Urgente','Carinhoso','Vacinado'])
on conflict (slug) do nothing;

insert into campaigns (id, ong_id, title, campaign_type, description, goal_text, image_url, is_active)
values
('30000000-0000-0000-0000-000000000001', null, 'Mutirão de adoção responsável', 'adoption', 'Campanha inicial para reduzir a superlotação das ONGs parceiras e divulgar pets prontos para adoção.', 'Encontrar famílias para cães e gatos resgatados', '/assets/pets/thor.jpg', true),
('30000000-0000-0000-0000-000000000002', null, 'Ração e cuidados básicos', 'donation', 'Arrecadação de ração, medicamentos, cobertores e produtos de limpeza para manter os resgates.', 'Ração, medicamentos e cobertores', '/assets/ongs/aujude.jpg', true),
('30000000-0000-0000-0000-000000000003', null, 'Veterinários parceiros', 'veterinary_partner', 'Busca por clínicas e profissionais que queiram apoiar consultas, castrações e suporte pós-adoção.', 'Consultas, vacinas e castrações com desconto social', '/assets/avatars/dra-ana.jpg', true)
on conflict do nothing;

insert into partners (id, name, partner_type, city, state, description, discount_description, contact_url)
values
('40000000-0000-0000-0000-000000000001', 'Clínica Veterinária Parceira', 'veterinary', 'Restinga Sêca', 'RS', 'Modelo de parceria para suporte pós-adoção, vacinas e avaliações iniciais.', 'Desconto para adotantes, doadores e voluntários com pontos PetConecta.', '#'),
('40000000-0000-0000-0000-000000000002', 'Loja Parceira Pet', 'petshop', 'Santa Maria', 'RS', 'Modelo de loja parceira para cupons de ração, brinquedos e itens básicos.', 'Campanhas de afiliados para gerar receita às ONGs.', '#')
on conflict do nothing;

insert into forum_posts (id, author_id, category, body, image_url)
values
('50000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Adoção', 'Meu cachorro foi adotado 💖 Depois de 3 meses aguardando, finalmente encontrou um lar!', '/assets/pets/thor.jpg')
on conflict do nothing;

-- Dados demonstrativos de observabilidade de negócio
insert into donations (id, user_id, ong_id, campaign_id, amount, payment_method, status, donor_name, donor_email, message)
values
('60000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000002', 25.00, 'pix', 'paid', 'Maria Silva', 'maria@email.com', 'Para ajudar na ração dos resgatados.')
on conflict (id) do nothing;

insert into adoption_requests (id, pet_id, adopter_id, ong_id, status, current_step, motivation, home_type, has_other_pets, has_children)
values
('70000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'analysis', 3, 'Quero oferecer um lar seguro e responsável.', 'Casa com pátio', true, false)
on conflict (id) do nothing;

insert into event_logs (id, trace_id, event_code, event_type, severity, user_id, user_name, action, entity_type, entity_id, entity_name, description, metadata, created_at)
values
('80000000-0000-0000-0000-000000000001', null, 'LOGIN', 'business', 'info', '00000000-0000-0000-0000-000000000001', 'Maria Silva', 'Login de usuário', 'user', '00000000-0000-0000-0000-000000000001', 'Maria Silva', 'Usuário entrou no sistema.', '{"origem":"seed"}', now() - interval '2 hours'),
('80000000-0000-0000-0000-000000000002', null, 'PET_VIEWED', 'adoption_trace', 'info', '00000000-0000-0000-0000-000000000001', 'Maria Silva', 'Usuário visualizou animal', 'pet', '20000000-0000-0000-0000-000000000001', 'Thor', 'Primeira etapa do interesse de adoção.', '{"rf":"fluxo_adocao"}', now() - interval '90 minutes'),
('80000000-0000-0000-0000-000000000003', null, 'RF002', 'business', 'info', '00000000-0000-0000-0000-000000000001', 'Maria Silva', 'Solicitou adoção', 'adoption_request', '70000000-0000-0000-0000-000000000001', 'Thor', 'Adotante iniciou o processo de adoção.', '{"animal":"Thor","rf":"RF002"}', now() - interval '70 minutes'),
('80000000-0000-0000-0000-000000000004', null, 'RF005', 'business', 'info', '00000000-0000-0000-0000-000000000001', 'Maria Silva', 'Doação realizada', 'donation', '60000000-0000-0000-0000-000000000001', 'Focinhos de Restinga Sêca', 'Doação PIX confirmada.', '{"valor":25,"rf":"RF005"}', now() - interval '45 minutes')
on conflict (id) do nothing;

insert into adoption_trace_steps (id, adoption_request_id, pet_id, ong_id, actor_user_id, trace_id, step_code, step_order, title, description, status, metadata, created_at)
values
('90000000-0000-0000-0000-000000000001', '70000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', null, 'PET_VIEWED', 1, 'Usuário visualizou animal', 'Maria visualizou o perfil do Thor.', 'completed', '{"pet_name":"Thor"}', now() - interval '90 minutes'),
('90000000-0000-0000-0000-000000000002', '70000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', null, 'ADOPTION_FORM_FILLED', 2, 'Formulário preenchido', 'Adotante enviou informações iniciais.', 'completed', '{"pet_name":"Thor"}', now() - interval '75 minutes'),
('90000000-0000-0000-0000-000000000003', '70000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', null, 'ONG_ANALYSIS_STARTED', 3, 'ONG analisa pedido', 'Solicitação está aguardando análise da ONG.', 'completed', '{"pet_name":"Thor"}', now() - interval '70 minutes')
on conflict (id) do nothing;
