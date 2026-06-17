import { Link } from "react-router-dom";
import AppLayout from "../components/AppLayout";

export default function NotFound() {
  return (
    <AppLayout withTop={false}>
      <section className="empty-state">
        <h1>Página não encontrada</h1>
        <p>Esse caminho ainda não existe no PetConecta.</p>
        <Link to="/" className="primary-button wide">Voltar para o início</Link>
      </section>
    </AppLayout>
  );
}
