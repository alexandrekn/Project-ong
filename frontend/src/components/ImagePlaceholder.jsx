import { Building2, HeartHandshake, ImageOff, PawPrint } from "lucide-react";

export default function ImagePlaceholder({
  type = "default",
  label = "Imagem em breve",
  className = "",
}) {
  const icons = {
    pet: <PawPrint size={34} />,
    campaign: <HeartHandshake size={34} />,
    ong: <Building2 size={34} />,
    default: <ImageOff size={34} />,
  };

  return (
    <div className={`image-placeholder image-placeholder-${type} ${className}`}>
      <div className="image-placeholder-icon">
        {icons[type] || icons.default}
      </div>

      <span>{label}</span>
    </div>
  );
}