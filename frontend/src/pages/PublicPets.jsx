import { SlidersHorizontal } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import PublicLayout from "../components/PublicLayout";
import PetCard from "../components/PetCard";
import { api } from "../services/api";

const filters = ["Todos", "🐶 Cachorro", "🐱 Gato", "🐾 Filhote", "Urgente"];

export default function PublicPets() {
  const [pets, setPets] = useState([]);
  const [activeFilter, setActiveFilter] = useState("Todos");

  useEffect(() => {
    api.getPets().then(setPets);
  }, []);

  const filteredPets = useMemo(() => {
    if (activeFilter === "Todos") return pets;
    if (activeFilter.includes("Cachorro")) return pets.filter((pet) => pet.species === "Cachorro");
    if (activeFilter.includes("Gato")) return pets.filter((pet) => pet.species === "Gato");
    if (activeFilter.includes("Filhote")) return pets.filter((pet) => pet.status_label === "Filhote" || pet.age_years < 1);
    if (activeFilter === "Urgente") return pets.filter((pet) => pet.is_urgent || pet.status === "urgent");
    return pets;
  }, [activeFilter, pets]);

  return (
    <PublicLayout>
      <section className="public-page-hero">
        <span className="eyebrow"><SlidersHorizontal size={16} /> Animais para adoção</span>
        <h1>Encontre um novo amigo.</h1>
        <p>Veja fotos, histórico básico e características. Para iniciar adoção, o usuário cria conta e entra na área segura.</p>
      </section>
      <section className="public-list-section">
        <div className="filter-row public-filter-row">
          {filters.map((filter) => (
            <button key={filter} className={activeFilter === filter ? "filter-chip active" : "filter-chip"} onClick={() => setActiveFilter(filter)}>
              {filter}
            </button>
          ))}
        </div>
        <div className="pet-grid public-pet-grid">
          {filteredPets.map((pet) => <PetCard pet={pet} key={pet.id} />)}
        </div>
      </section>
    </PublicLayout>
  );
}
