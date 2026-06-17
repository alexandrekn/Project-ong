import { Bell, ChevronRight, ListFilter, PawPrint, Search, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import { CATEGORIES } from "../data/mockData";
import { api } from "../services/api";

export default function Home() {
  const [pets, setPets] = useState([]);
  const featured = useMemo(() => pets.filter((pet) => pet.is_featured), [pets]);

  useEffect(() => {
    api.getPets({ featured: "true" }).then(setPets);
  }, []);

  return (
    <AppLayout>
      <section className="search-hero">
        <div className="search-box"><Search size={18} /><span>Buscar por raça, localização...</span></div>
        <Link to="/app/pets" className="yellow-pill"><ListFilter size={16} /> Ver pets</Link>
      </section>

      <section className="campaign-card">
        <div>
          <small><Sparkles size={13} /> Mais de 500 pets esperando</small>
          <h2>Adote um amigo!</h2>
          <p>Mude uma vida. Transforme a sua.</p>
          <Link to="/app/pets">Ver todos <ChevronRight size={16} /></Link>
        </div>
        <PawPrint className="campaign-paw" size={70} />
      </section>

      <section className="section-block">
        <div className="section-title"><h2>Categorias</h2></div>
        <div className="category-grid">
          {CATEGORIES.map((category) => (
            <Link to="/app/pets" className="category-card" key={category.id}>
              <strong>{category.emoji}</strong>
              <span>{category.label}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section-block">
        <div className="section-title">
          <h2>Em destaque</h2>
          <Link to="/app/pets">Ver todos →</Link>
        </div>
        <div className="featured-list">
          {featured.map((pet) => (
            <Link to={`/app/pets/${pet.id}`} className="featured-card" key={pet.id}>
              <img src={pet.image_url} alt={pet.name} />
              <span className="featured-info">
                <strong>{pet.name}</strong>
                <em>{pet.breed} • {pet.age_label}</em>
                <small>📍 {pet.city}, {pet.state}</small>
              </span>
              <span className={pet.is_urgent ? "mini-status urgent" : "mini-status"}>{pet.is_urgent ? "Urgente" : pet.status === "available" ? "Adote" : "Novo"}</span>
              <Bell className="feature-heart" size={20} />
            </Link>
          ))}
        </div>
      </section>
    </AppLayout>
  );
}
