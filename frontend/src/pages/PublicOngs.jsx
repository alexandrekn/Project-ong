import { ExternalLink, HeartHandshake, MapPin, PawPrint } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ImagePlaceholder from "../components/ImagePlaceholder";
import PublicLayout from "../components/PublicLayout";
import { api } from "../services/api";

export default function PublicOngs() {
  const [ongs, setOngs] = useState([]);

  useEffect(() => {
    api.getOngs().then(setOngs);
  }, []);

  return (
    <PublicLayout>
      <section className="public-page-hero">
        <span className="eyebrow"><PawPrint size={16} /> Área das ONGs</span>
        <h1>Conheça quem faz os resgates acontecerem.</h1>
        <p>História, impacto, contato e formas de ajudar diretamente a AUJUDE e a Focinhos de Restinga Sêca.</p>
      </section>

      <section className="public-list-section">
        {ongs.map((ong) => (
          <article className="public-ong-detail" id={ong.slug} key={ong.id} style={{ borderColor: ong.theme_color }}>
            {ong.image_url ? (
              <img src={ong.image_url} alt={ong.name} className="ong-logo-img" />
            ) : (
              <ImagePlaceholder type="ong" label="Logo da ONG em breve" />
            )}
            <div>
              <small><MapPin size={14} /> {ong.city}, {ong.state}</small>
              <h2>{ong.name}</h2>
              <p>{ong.history}</p>
              <p>{ong.description}</p>
              <div className="public-metrics-row">
                <strong>{ong.rescued_count}<span>animais resgatados</span></strong>
                <strong>100%<span>adoção responsável</span></strong>
                <strong>Pix<span>{ong.pix_key}</span></strong>
              </div>
              <div className="public-card-actions">
                <a href={`https://wa.me/${ong.whatsapp}`} target="_blank" rel="noreferrer" className="primary-button"><ExternalLink size={17} /> Conversar no WhatsApp</a>
                <Link to="/doacoes" className="secondary-button"><HeartHandshake size={17} /> Doar para ONG</Link>
              </div>
            </div>
          </article>
        ))}
      </section>
    </PublicLayout>
  );
}
