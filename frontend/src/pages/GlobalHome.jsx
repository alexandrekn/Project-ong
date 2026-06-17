import { ArrowRight, BadgeCheck, CalendarHeart, HandHeart, HeartHandshake, PawPrint, Sparkles, Stethoscope, Store, UsersRound } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import ImagePlaceholder from "../components/ImagePlaceholder";
import PublicLayout from "../components/PublicLayout";
import { api } from "../services/api";

export default function GlobalHome() {
  const [pets, setPets] = useState([]);
  const [ongs, setOngs] = useState([]);
  const [campaigns, setCampaigns] = useState([]);

  useEffect(() => {
    Promise.all([api.getPets({ featured: "true" }), api.getOngs(), api.getCampaigns()]).then(([petsData, ongsData, campaignsData]) => {
      setPets(petsData || []);
      setOngs(ongsData || []);
      setCampaigns(campaignsData || []);
    });
  }, []);

  const rescued = useMemo(() => ongs.reduce((sum, ong) => sum + Number(ong.rescued_count || 0), 0), [ongs]);
  const mainCampaign = campaigns[0];

  return (
    <PublicLayout>
      <section className="global-hero campaign-hero-public">
        <div className="hero-copy">
          <span className="eyebrow"><Sparkles size={16} /> Campanha em destaque</span>
          <h1>Superlotação não espera. Um lar muda tudo.</h1>
          <p>
            O PetConecta aproxima pessoas, ONGs e animais resgatados. Conheça cães e gatos disponíveis,
            acompanhe campanhas de apoio e ajude a AUJUDE e a Focinhos de Restinga Sêca a seguirem salvando vidas.
          </p>
          <div className="hero-actions-global">
            <Link to="/pets" className="primary-button">Ver animais para adoção <ArrowRight size={18} /></Link>
            <Link to="/doacoes" className="secondary-button">Ajudar com doação</Link>
          </div>
          <div className="global-stats">
            <strong>{pets.length || "500+"}<small>animais divulgados</small></strong>
            <strong>{ongs.length || 2}<small>ONGs parceiras</small></strong>
            <strong>{rescued || "660+"}<small>resgates apoiados</small></strong>
          </div>
        </div>

        <div className="campaign-photo-panel">
          {mainCampaign?.image_url ? (
            <img className="main-campaign-photo" src={mainCampaign.image_url} alt="Campanha de adoção" />
          ) : (
            <ImagePlaceholder
              type="campaign"
              label="Imagem da campanha em breve"
              className="main-campaign-photo"
            />
          )}
          <div className="campaign-floating-card">
            <PawPrint size={26} />
            <span>
              <b>{mainCampaign?.title || "Mutirão de adoção responsável"}</b>
              <small>{mainCampaign?.goal_text || "Encontrar famílias para animais resgatados"}</small>
            </span>
          </div>
          <div className="campaign-photo-grid">
            {pets.slice(0, 3).map((pet) =>
              pet.image_url ? (
                <img key={pet.id} src={pet.image_url} alt={pet.name} />
              ) : (
                <ImagePlaceholder key={pet.id} type="pet" label={pet.name} />
              )
            )}
          </div>
        </div>
      </section>

      <section className="highlight-band">
        <div>
          <span><HeartHandshake size={18} /> Campanha principal</span>
          <h2>{mainCampaign?.title || "Mutirão de adoção responsável"}</h2>
          <p>{mainCampaign?.description || "Divulgação de animais que precisam de um lar e apoio às ONGs que estão com superlotação."}</p>
        </div>
        <Link to="/campanhas">Ver campanha <ArrowRight size={18} /></Link>
      </section>

      <section className="global-section">
        <div className="global-title-row">
          <span>Como ajudar</span>
          <h2>Escolha uma forma de participar da rede PetConecta.</h2>
        </div>
        <div className="global-campaign-grid">
          <Link to="/pets" className="global-campaign-card clickable"><CalendarHeart size={26} /><h3>Adote um animal</h3><p>Veja animais disponíveis e encontre um novo companheiro com adoção responsável.</p></Link>
          <Link to="/doacoes" className="global-campaign-card clickable"><HandHeart size={26} /><h3>Faça uma doação</h3><p>Ajude com ração, remédios, cobertores, castrações e cuidados básicos.</p></Link>
          <Link to="/parceiros" className="global-campaign-card clickable"><Stethoscope size={26} /><h3>Apoie como veterinário</h3><p>Clínicas e profissionais podem apoiar consultas, vacinas e pós-adoção.</p></Link>
          <Link to="/parceiros" className="global-campaign-card clickable"><Store size={26} /><h3>Seja loja parceira</h3><p>Pet shops e lojas podem oferecer descontos, cupons e apoio às campanhas.</p></Link>
        </div>
      </section>

      <section className="global-section">
        <div className="global-title-row">
          <span>ONGs parceiras</span>
          <h2>Conheça as histórias, os resgates e as formas de ajudar cada ONG.</h2>
        </div>
        <div className="global-ong-grid">
          {ongs.map((ong) => (
            <article className="global-ong-card" key={ong.id}>
              {ong.image_url ? (
                <img src={ong.image_url} alt={ong.name} className="ong-logo-img" />
              ) : (
                <ImagePlaceholder type="ong" label="Logo da ONG em breve" />
              )}
              <div>
                <h3>{ong.name}</h3>
                <p>{ong.description}</p>
                <small>📍 {ong.city}, {ong.state} • 🐾 {ong.rescued_count} resgatados</small>
                <Link to={`/ongs#${ong.slug}`}>Conhecer ONG</Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="global-section global-split">
        <div>
          <span className="eyebrow"><BadgeCheck size={16} /> Adoção responsável</span>
          <h2>Quando houver interesse, o contato com a ONG acontece com segurança.</h2>
          <p>
            O visitante pode conhecer os animais e as campanhas livremente. Para iniciar uma adoção, conversar com a ONG,
            acompanhar documentos ou participar da comunidade, basta criar uma conta gratuita.
          </p>
          <div className="flow-list">
            <span><BadgeCheck size={18} /> Fotos, vídeos e informações de cada animal</span>
            <span><BadgeCheck size={18} /> Solicitação de adoção com acompanhamento digital</span>
            <span><BadgeCheck size={18} /> Chat, documentos, voluntariado e suporte pós-adoção</span>
          </div>
        </div>
        <div className="partner-box">
          <UsersRound size={34} />
          <h3>Quer ajudar como parceiro?</h3>
          <p>Veterinários, clínicas, pet shops, lojas de ração e voluntários podem apoiar o ecossistema.</p>
          <Link to="/parceiros">Ver parcerias</Link>
        </div>
      </section>

      <section className="global-final-cta">
        <PawPrint size={38} />
        <h2>Uma adoção muda duas vidas.</h2>
        <p>Veja os animais disponíveis, compartilhe campanhas ou ajude uma ONG com doação.</p>
        <div>
          <Link to="/pets" className="primary-button">Ver animais</Link>
          <Link to="/doacoes" className="secondary-button">Fazer doação</Link>
        </div>
      </section>
    </PublicLayout>
  );
}
