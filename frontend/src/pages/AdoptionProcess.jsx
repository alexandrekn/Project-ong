import { ArrowLeft, FileText, Upload } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import StepTimeline from "../components/StepTimeline";
import { ADOPTION_STEPS, PETS } from "../data/mockData";
import { api } from "../services/api";

export default function AdoptionProcess() {
  const { petId } = useParams();
  const [pet, setPet] = useState(null);
  const [request, setRequest] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    api.getPetById(petId).then((item) => setPet(item || PETS[0]));
  }, [petId]);

  async function handleStartRequest() {
    if (!pet) return;
    const result = await api.createAdoptionRequest({ pet_id: pet.id, current_step: 3, status: "analysis" });
    setRequest(result);
    setMessage("Processo registrado no banco. A ONG poderá acompanhar essa solicitação pelo painel/API.");
  }

  if (!pet) {
    return <AppLayout withTop={false}><div className="loading-screen">Carregando processo...</div></AppLayout>;
  }

  return (
    <AppLayout withTop={false}>
      <header className="process-header">
        <Link to={`/pets/${pet.id}`} className="back-soft"><ArrowLeft size={20} /></Link>
        <div>
          <h1>Processo de Adoção</h1>
          <p>{pet.name} • {pet.breed}</p>
        </div>
        <span>3 de 5 etapas</span>
        <div className="progress"><i style={{ width: "60%" }} /></div>
      </header>

      <section className="section-block process-content">
        <h2>Etapas do processo</h2>
        <StepTimeline steps={ADOPTION_STEPS} />
      </section>

      <section className="document-card">
        <h2>Documentos necessários</h2>
        <div className="doc-row done"><span>✓</span><p>RG ou CPF</p></div>
        <div className="doc-row done"><span>✓</span><p>Comprovante de residência</p></div>
        <div className="doc-row"><span><Upload size={15} /></span><p>Foto da residência</p><button>Enviar</button></div>
        <div className="doc-row"><span><Upload size={15} /></span><p>Termo de responsabilidade</p><button>Enviar</button></div>
      </section>

      <section className="next-box">
        <FileText size={20} />
        <div>
          <strong>Próximo passo</strong>
          <small>A ONG irá revisar seus dados e liberar a etapa final.</small>
        </div>
      </section>

      <button className="primary-button wide" onClick={handleStartRequest}>
        {request ? "Processo registrado" : "Registrar interesse no banco"}
      </button>
      {message && <p className="form-success">{message}</p>}
    </AppLayout>
  );
}
