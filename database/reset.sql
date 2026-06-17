-- ATENÇÃO: apaga tudo e recria o banco do PetConecta.
drop table if exists video_calls cascade;
drop table if exists adoption_trace_steps cascade;
drop table if exists event_logs cascade;
drop table if exists volunteer_signups cascade;
drop table if exists volunteer_slots cascade;
drop table if exists notifications cascade;
drop table if exists messages cascade;
drop table if exists conversations cascade;
drop table if exists forum_comments cascade;
drop table if exists forum_posts cascade;
drop table if exists favorites cascade;
drop table if exists donations cascade;
drop table if exists adoption_documents cascade;
drop table if exists adoption_requests cascade;
drop table if exists partners cascade;
drop table if exists campaigns cascade;
drop table if exists pet_media cascade;
drop table if exists pets cascade;
drop table if exists ongs cascade;
drop table if exists users cascade;
drop function if exists set_updated_at cascade;
\i schema.sql
\i seed.sql
