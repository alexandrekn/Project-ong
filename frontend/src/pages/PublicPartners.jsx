import { BadgePercent, Handshake, Stethoscope, Store } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PublicLayout from "../components/PublicLayout";
import { api } from "../services/api";

export default function PublicPartners() {
  const [partners, setPartners] = useState([]);

  useEffect(() => {
    api.getPartners().then(setPartners);
  }, []);

  return (
    <PublicLayout>
      <section className="public-page-hero">
        <span className="eyebrow"><Handshake size={16} /> Parceiros</span>
        <h1>Veterinários, clínicas e lojas também podem fazer parte.</h1>
        <p>Profissionais e empresas podem apoiar consultas, vacinas, descontos, produtos pet e campanhas sociais.</p>
      </section>

      <section className="public-partner-grid">
        {partners.map((partner) => {
          const Icon = partner.partner_type === "veterinary" ? Stethoscope : Store;
          return (
            <article className="public-partner-card" key={partner.id}>
              <Icon size={34} />
              <h2>{partner.name}</h2>
              <p>{partner.description}</p>
              <small><BadgePercent size={15} /> {partner.discount_description}</small>
              <Link to="/cadastro" className="primary-button">Quero ser parceiro</Link>
            </article>
          );
        })}
      </section>
    </PublicLayout>
  );
}
