import { Plus, SlidersHorizontal } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import PetCard from "../components/PetCard";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";

const filters = ["Todos", "🐶 Cachorro", "🐱 Gato", "🐾 Filhote", "Urgente"];

export default function Pets() {
  const [pets, setPets] = useState([]);
  const [activeFilter, setActiveFilter] = useState("Todos");

  const { user } = useAuth();
  const canCreatePet = ["ong_admin", "admin"].includes(user?.role);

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
    <AppLayout withTop={false} title="Encontre seu pet" subtitle={`${filteredPets.length} pets disponíveis para adoção`}>
      <button className="filter-floating" aria-label="Filtros">
        <SlidersHorizontal size={18} />
      </button>

      {canCreatePet && (
        <div className="admin-actions-row">
          <Link to="/app/pets/novo" className="primary-button">
            <Plus size={18} />
            Cadastrar animal
          </Link>
        </div>
      )}

      <div className="filter-row">
        {filters.map((filter) => (
          <button
            key={filter}
            className={activeFilter === filter ? "filter-chip active" : "filter-chip"}
            onClick={() => setActiveFilter(filter)}
          >
            {filter}
          </button>
        ))}
      </div>

      <div className="pet-grid">
        {filteredPets.map((pet) => (
          <PetCard pet={pet} key={pet.id} basePath="/app/pets" />
        ))}
      </div>
    </AppLayout>
  );
}