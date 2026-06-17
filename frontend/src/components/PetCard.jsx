import { Heart, MapPin, Cake } from "lucide-react";
import "../styles/global.css";

const DEFAULT_PET_IMAGE = "/images/pet-placeholder.png";

function formatAge(ageText) {
  if (!ageText) return "Idade não informada";
  return ageText;
}

function getBadgeLabel(pet) {
  if (pet?.status === "urgent") return "Urgente";
  if (pet?.age_group) return pet.age_group;
  if (pet?.is_puppy) return "Filhote";
  return pet?.size_label || "Disponível";
}

export default function PetCard({ pet, onFavorite, isFavorite = false, onOpen }) {
  const imageUrl = pet?.image_url || DEFAULT_PET_IMAGE;
  const badgeLabel = getBadgeLabel(pet);

  return (
    <article className="pet-card" onClick={() => onOpen?.(pet)}>
      <div className="pet-card__image-wrapper">
        <img
          src={imageUrl}
          alt={pet?.name || "Pet"}
          className="pet-card__image"
        />

        <div className="pet-card__image-overlay" />

        {badgeLabel ? (
          <span className={`pet-card__badge ${pet?.status === "urgent" ? "urgent" : ""}`}>
            {badgeLabel}
          </span>
        ) : null}

        <button
          type="button"
          className={`pet-card__favorite ${isFavorite ? "active" : ""}`}
          onClick={(e) => {
            e.stopPropagation();
            onFavorite?.(pet);
          }}
          aria-label="Favoritar pet"
        >
          <Heart size={20} fill={isFavorite ? "currentColor" : "none"} />
        </button>
      </div>

      <div className="pet-card__content">
        <div className="pet-card__header">
          <div>
            <h3 className="pet-card__title">{pet?.name || "Sem nome"}</h3>
            <p className="pet-card__breed">{pet?.breed || pet?.species || "Sem raça definida"}</p>
          </div>

          {pet?.gender ? (
            <span className="pet-card__gender">{pet.gender}</span>
          ) : null}
        </div>

        <div className="pet-card__meta">
          <span>
            <Cake size={15} />
            {formatAge(pet?.age || pet?.age_label)}
          </span>

          <span>
            <MapPin size={15} />
            {[pet?.city, pet?.state].filter(Boolean).join(", ") || "Local não informado"}
          </span>
        </div>
      </div>
    </article>
  );
}