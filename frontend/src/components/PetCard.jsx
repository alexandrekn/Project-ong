import { Heart, MapPin } from "lucide-react";
import { Link } from "react-router-dom";

export default function PetCard({ pet, compact = false, basePath = "/pets" }) {
  return (
    <Link to={`${basePath}/${pet.id || pet.slug}`} className={compact ? "pet-list-card compact" : "pet-list-card"}>
      <div className="pet-image-wrap">
        <img src={pet.image_url} alt={pet.name} />
        {!compact && <span className={pet.is_urgent ? "badge urgent" : "badge"}>{pet.status_label || "Adulto"}</span>}
        <span className="heart-button" aria-label="Favoritar"><Heart size={21} /></span>
      </div>
      <div className="pet-card-info">
        <div className="pet-title-line">
          <div>
            <h3>{pet.name}</h3>
            <p>{pet.breed}</p>
          </div>
          <span className="gender-pill">{pet.gender}</span>
        </div>
        <div className="pet-meta">
          <span>🎂 {pet.age_label}</span>
          <span><MapPin size={13} /> {pet.city}, {pet.state}</span>
        </div>
      </div>
    </Link>
  );
}
