import { PawPrint } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";

export default function Register() {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    role: "adopter",
    ong_id: "",
    city: "",
    state: "RS",
  });

  const [ongs, setOngs] = useState([]);
  const [error, setError] = useState("");

  const { register } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api.getOngs().then((data) => {
      setOngs(Array.isArray(data) ? data : []);
    });
  }, []);

  function update(field, value) {
    setForm((current) => {
      const next = { ...current, [field]: value };

      if (field === "role" && value !== "ong_admin") {
        next.ong_id = "";
      }

      return next;
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (form.role === "ong_admin" && !form.ong_id) {
      setError("Selecione a ONG que você representa.");
      return;
    }

    const { error: registerError } = await register(form);

    if (registerError) {
      setError(registerError.message || "Não foi possível criar a conta.");
      return;
    }

    navigate("/app");
  }

  return (
    <main className="auth-page register-page">
      <section className="auth-brand">
        <div className="auth-logo">
          <PawPrint size={34} />
        </div>
        <h1>PetConecta</h1>
        <p>Crie sua conta para adotar, doar, ser voluntário ou representar uma ONG.</p>
      </section>

      <section className="auth-card register-card">
        <h2>Criar conta</h2>
        <p>Leva menos de um minuto 🐾</p>

        <form onSubmit={handleSubmit}>
          <label>Nome completo</label>
          <input
            value={form.fullName}
            onChange={(e) => update("fullName", e.target.value)}
            placeholder="Seu nome"
            required
          />

          <label>E-mail</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            placeholder="seu@email.com"
            required
          />

          <label>Senha</label>
          <input
            type="password"
            value={form.password}
            onChange={(e) => update("password", e.target.value)}
            placeholder="Mínimo 6 caracteres"
            required
          />

          <label>Cidade</label>
          <input
            value={form.city}
            onChange={(e) => update("city", e.target.value)}
            placeholder="Restinga Sêca"
          />

          <label>Quero usar a conta para</label>
          <select value={form.role} onChange={(e) => update("role", e.target.value)}>
            <option value="adopter">Adotar ou fazer doações</option>
            <option value="volunteer">Ser voluntário</option>
            <option value="ong_admin">Representar uma ONG</option>
            <option value="partner">Ser parceiro</option>
          </select>

          {form.role === "ong_admin" && (
            <>
              <label>ONG que você representa</label>
              <select
                value={form.ong_id}
                onChange={(e) => update("ong_id", e.target.value)}
                required
              >
                <option value="">Selecione uma ONG</option>

                {ongs.map((ong) => (
                  <option key={ong.id} value={ong.id}>
                    {ong.name}
                  </option>
                ))}
              </select>
            </>
          )}

          {error && <span className="form-error">{error}</span>}

          <button className="primary-button" type="submit">
            Criar Conta
          </button>

          <Link to="/login" className="secondary-button">
            Já tenho conta
          </Link>
        </form>
      </section>
    </main>
  );
}