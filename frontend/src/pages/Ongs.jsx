import { ExternalLink, HeartHandshake, MapPin, PawPrint } from "lucide-react";
import { useEffect, useState } from "react";
import ImagePlaceholder from "../components/ImagePlaceholder";
import AppLayout from "../components/AppLayout";
import { api } from "../services/api";

export default function Ongs() {
  const [ongs, setOngs] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api.getOngs().then((items) => {
      setOngs(items);
      setSelected(items[0]);
    });
  }, []);

  if (!selected) return <AppLayout title="Área das ONGs"><div className="loading-screen">Carregando...</div></AppLayout>;

  return (
    <AppLayout withTop={false} title="Área da ONG" subtitle="Conheça, acompanhe e ajude diretamente.">
      <div className="ong-tabs">
        {ongs.map((ong) => (
          <button key={ong.id} className={selected.id === ong.id ? "active" : ""} onClick={() => setSelected(ong)}>
            {ong.name}
          </button>
        ))}
      </div>

      <section className="ong-profile-card" style={{ borderColor: selected.theme_color }}>
        {selected.image_url ? (
          <img src={selected.image_url} alt={selected.name} className="ong-logo-img" />
        ) : (
          <ImagePlaceholder type="ong" label="Logo da ONG em breve" />
        )}
        <div>
          <h2>{selected.name}</h2>
          <p><MapPin size={14} /> {selected.city}, {selected.state}</p>
          <strong><PawPrint size={16} /> {selected.rescued_count} animais resgatados</strong>
        </div>
      </section>

      <section className="about-card">
        <h2>História</h2>
        <p>{selected.history}</p>
        <p>{selected.description}</p>
      </section>

      <section className="impact-grid">
        <div><strong>{selected.rescued_count}</strong><small>resgates</small></div>
        <div><strong>24h</strong><small>campanhas ativas</small></div>
        <div><strong>100%</strong><small>adoção responsável</small></div>
      </section>

      <section className="ong-actions-card">
        <h2>Ajude a {selected.name}</h2>
        <p>Doe, compartilhe campanhas, seja voluntário ou indique um possível adotante.</p>
        <div>
          <a href={`https://wa.me/${selected.whatsapp}`} target="_blank" rel="noreferrer" className="primary-button wide"><ExternalLink size={17} /> Conversar no WhatsApp</a>
          <a href={`mailto:${selected.pix_key}`} className="soft-action"><HeartHandshake size={17} /> Doar direto</a>
        </div>
      </section>
    </AppLayout>
  );
}
