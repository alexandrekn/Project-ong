import { Bell, Heart, PawPrint, Plus, Search } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import BottomNav from "./BottomNav";
import Logo from "./Logo";

const baseDesktopLinks = [
  { to: "/app", label: "Lar" },
  { to: "/", label: "Site" },
  { to: "/app/pets", label: "Pets" },
  { to: "/app/ongs", label: "ONGs" },
  { to: "/app/forum", label: "Fórum" },
  { to: "/app/doacoes", label: "Doações" },
];

export default function AppLayout({ children, withTop = true, title, subtitle }) {
  const { user } = useAuth();
  const location = useLocation();

  const canCreatePet = ["ong_admin", "admin"].includes(user?.role);

  const desktopLinks = canCreatePet
    ? [
        ...baseDesktopLinks.slice(0, 3),
        { to: "/app/pets/novo", label: "Cadastrar pet" },
        ...baseDesktopLinks.slice(3),
      ]
    : baseDesktopLinks;

  return (
    <div className="app-bg">
      <aside className="desktop-rail">
        <Logo />

        <p className="rail-text">
          Plataforma para adoção responsável, doações, voluntariado e apoio às ONGs da região.
        </p>

        <div className="rail-card">
          <PawPrint size={24} />
          <strong>Mais de 500 pets esperando</strong>
          <span>Ajude uma ONG, adote ou compartilhe uma campanha.</span>
        </div>
      </aside>

      <section className="app-shell">
        <header className="desktop-topbar">
          <nav>
            {desktopLinks.map((link) => (
              <Link key={link.to} to={link.to} className={location.pathname === link.to ? "active" : ""}>
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="desktop-actions">
            {canCreatePet && (
              <Link to="/app/pets/novo" className="pill-button">
                <Plus size={17} />
                Novo pet
              </Link>
            )}

            <Link to="/app/pets" className="pill-button">
              <Search size={17} />
              Buscar pet
            </Link>

            <Link to={user ? "/app/perfil" : "/login"} className="avatar-link">
              {user?.avatar_url ? (
                <img src={user.avatar_url} alt="Perfil" />
              ) : (
                <div className="avatar-emoji">👤</div>
              )}
            </Link>
          </div>
        </header>

        {withTop && (
          <header className="mobile-header">
            <div className="user-row">
              {user?.avatar_url ? (
                <img src={user.avatar_url} alt="Avatar" />
              ) : (
                <div className="avatar-emoji">👤</div>
              )}
              <div>
                <small>Olá, bem-vindo(a)! 👋</small>
                <strong>{user?.full_name || user?.user_metadata?.full_name || "Visitante"}</strong>
              </div>
            </div>

            <button className="icon-button" aria-label="Notificações">
              <Bell size={21} />
            </button>
          </header>
        )}

        {title && (
          <div className="page-title-row">
            <div>
              <h1>{title}</h1>
              {subtitle && <p>{subtitle}</p>}
            </div>

            <Link to="/app/pets" className="round-soft">
              <Heart size={18} />
            </Link>
          </div>
        )}

        <main className="content-area">{children}</main>

        <BottomNav />
      </section>
    </div>
  );
}