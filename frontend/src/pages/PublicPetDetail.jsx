import { ArrowLeft, CalendarDays, Heart, Ruler, Share2, Syringe } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import PublicLayout from "../components/PublicLayout";
import { api } from "../services/api";

export default function PublicPetDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pet, setPet] = useState(null);

  useEffect(() => {
    api.getPetById(id).then(setPet);
  }, [id]);

  if (!pet) return <PublicLayout><div className="loading-screen">Carregando pet...</div></PublicLayout>;

  return (
    <PublicLayout>
      <section className="public-pet-detail-wrap">
        <article className="pet-detail public-detail">
          <section className="pet-hero" style={{ backgroundImage: `url(${pet.image_url})` }}>
            <button className="floating-icon left" onClick={() => navigate(-1)}><ArrowLeft size={22} /></button>
            <div className="hero-actions">
              <button className="floating-icon"><Share2 size={20} /></button>
              <button className="floating-icon"><Heart size={20} /></button>
            </div>
            <div className="hero-gradient">
              <h1>{pet.name}</h1>
              <p>📍 {pet.city}, {pet.state}</p>
            </div>
          </section>

          <section className="info-grid">
            <div className="info-tile"><span>🎂</span><small>Idade</small><strong>{pet.age_label}</strong></div>
            <div className="info-tile"><Ruler size={20} /><small>Porte</small><strong>{pet.size}</strong></div>
            <div className="info-tile"><Syringe size={20} /><small>Vacinado</small><strong>{pet.vaccinated ? "Sim ✓" : "Pendente"}</strong></div>
            <div className="info-tile"><span>✂️</span><small>Castrado</small><strong>{pet.neutered ? "Sim ✓" : "Pendente"}</strong></div>
          </section>

          <section className="about-card transparent">
            <h2>Sobre o {pet.name}</h2>
            <p>{pet.description}</p>
            <p>{pet.history}</p>
            <div className="tag-list">{pet.tags?.map((tag) => <span key={tag}>{tag}</span>)}</div>
          </section>

          <section className="detail-actions public-detail-actions">
            <Link to="/login" className="soft-action"><CalendarDays size={18} /> Agendar conversa</Link>
            <Link to="/login" className="primary-button wide">Entrar para iniciar adoção</Link>
          </section>
        </article>
      </section>
    </PublicLayout>
  );
}
