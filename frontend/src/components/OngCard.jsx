import { MapPin, PawPrint } from "lucide-react";

export default function OngCard({ ong, selected, onClick }) {
  return (
    <button type="button" className={selected ? "ong-card selected" : "ong-card"} onClick={onClick}>
      <img src={ong.image_url} alt={ong.name} />
      <span>
        <strong>{ong.name}</strong>
        <small>{ong.description}</small>
        <em><MapPin size={12} /> {ong.city}, {ong.state} <PawPrint size={12} /> {ong.rescued_count} resgatados</em>
      </span>
    </button>
  );
}
