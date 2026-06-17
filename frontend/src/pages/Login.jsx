import { Eye, PawPrint } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [email, setEmail] = useState("maria@email.com");
  const [password, setPassword] = useState("123456");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const { login, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo = location.state?.from || "/app";

  useEffect(() => {
    if (!loading && isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [loading, isAuthenticated, navigate, redirectTo]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const { error: authError } = await login(email, password);

    if (authError) {
      setError(authError.message || "Não foi possível entrar.");
      return;
    }

    navigate(redirectTo, { replace: true });
  }

  if (loading) {
    return <div className="loading-screen">Carregando sessão...</div>;
  }

  if (isAuthenticated) {
    return <div className="loading-screen">Redirecionando...</div>;
  }

  return (
    <main className="auth-page">
      <div className="paw-bg paw-one" />
      <div className="paw-bg paw-two" />

      <section className="auth-brand">
        <div className="auth-logo">
          <PawPrint size={34} />
        </div>
        <h1>PetConecta</h1>
        <p>Conectando vidas, criando lares.</p>
      </section>

      <section className="auth-card">
        <h2>Bem-vindo ao PetConecta</h2>
        <p>Encontre seu novo melhor amigo 🐾</p>

        <form onSubmit={handleSubmit}>
          <label>E-mail</label>
          <input
            type="email"
            placeholder="seu@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Senha</label>
          <div className="password-input">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label="Mostrar senha"
            >
              <Eye size={17} />
            </button>
          </div>

          {error && <span className="form-error">{error}</span>}

          <button className="primary-button" type="submit">
            Entrar
          </button>

          <Link to="/cadastro" className="secondary-button">
            Criar Conta
          </Link>
        </form>
      </section>
    </main>
  );
}