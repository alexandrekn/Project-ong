import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Logo from "./Logo";

const publicLinks = [
  { to: "/campanhas", label: "Campanhas" },
  { to: "/ongs", label: "ONGs" },
  { to: "/pets", label: "Animais" },
  { to: "/doacoes", label: "Doações" },
  { to: "/parceiros", label: "Parceiros" },
  { to: "/forum", label: "Comunidade" },
];

export default function PublicLayout({ children }) {
  const { isAuthenticated, user, loading } = useAuth();

  return (
    <main className="global-home public-site">
      <header className="global-nav public-nav">
        <Link to="/">
          <Logo />
        </Link>

        <nav>
          {publicLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div>
          {loading ? (
            <span className="global-login">Carregando...</span>
          ) : isAuthenticated ? (
            <>
              <Link to="/app" className="global-login">
                Voltar ao sistema
              </Link>

              <Link to="/app/perfil" className="global-cta">
                {user?.full_name ? user.full_name.split(" ")[0] : "Meu perfil"}
              </Link>
            </>
          ) : (
            <>
              <Link to="/login" className="global-login">
                Entrar
              </Link>

              <Link to="/cadastro" className="global-cta">
                Criar conta
              </Link>
            </>
          )}
        </div>
      </header>

      {children}
    </main>
  );
}