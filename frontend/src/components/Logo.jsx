import { PawPrint } from "lucide-react";

export default function Logo({ compact = false }) {
  return (
    <div className={compact ? "brand-mini" : "brand-logo"}>
      <span className="brand-icon"><PawPrint size={compact ? 18 : 30} /></span>
      {!compact && (
        <span>
          <strong>PetConecta</strong>
          <small>Conectando vidas, criando lares.</small>
        </span>
      )}
    </div>
  );
}
