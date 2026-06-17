import { ArrowRight, CalendarHeart, HandHeart, Megaphone, Stethoscope, Store } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ImagePlaceholder from "../components/ImagePlaceholder";  
import PublicLayout from "../components/PublicLayout";
import { api } from "../services/api";

const typeInfo = {
  adoption: { icon: CalendarHeart, label: "Adoção" },
  donation: { icon: HandHeart, label: "Doação" },
  veterinary_partner: { icon: Stethoscope, label: "Veterinários" },
  store_partner: { icon: Store, label: "Lojas" },
};

export default function PublicCampaigns() {
  const [campaigns, setCampaigns] = useState([]);

  useEffect(() => {
    api.getCampaigns().then(setCampaigns);
  }, []);

  return (
    <PublicLayout>
      <section className="public-page-hero">
        <span className="eyebrow"><Megaphone size={16} /> Campanhas</span>
        <h1>Campanhas para adoção, doação e parcerias.</h1>
        <p>Acompanhe ações de adoção, arrecadações e chamados para parceiros que ajudam as ONGs a manter os resgates.</p>
      </section>

      <section className="public-campaign-list">
        {campaigns.map((campaign) => {
          const info = typeInfo[campaign.campaign_type] || { icon: Megaphone, label: "Campanha" };
          const Icon = info.icon;
          return (
            <article className="public-campaign-detail" key={campaign.id}>
              {campaign.image_url ? (
                  <img src={campaign.image_url} alt={campaign.title} />
                ) : (
                  <ImagePlaceholder type="campaign" label="Imagem da campanha em breve" />
                )}
              <div>
                <span><Icon size={16} /> {info.label}</span>
                <h2>{campaign.title}</h2>
                <p>{campaign.description}</p>
                <strong>Objetivo: {campaign.goal_text}</strong>
                <Link to={campaign.campaign_type === "donation" ? "/doacoes" : campaign.campaign_type === "adoption" ? "/pets" : "/parceiros"}>
                  Participar <ArrowRight size={17} />
                </Link>
              </div>
            </article>
          );
        })}
      </section>
    </PublicLayout>
  );
}
