import { Bell, CalendarDays, Gift, LogOut, Medal, PawPrint } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import AppLayout from "../components/AppLayout";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";

function getInitials(name = "Usuário") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function formatCurrency(value) {
  return Number(value || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export default function Profile() {
  const { user, logout } = useAuth();

  const [summary, setSummary] = useState({
    donations: 0,
    totalDonated: 0,
    adoptions: 0,
    adoptionsInProgress: 0,
    favorites: 0,
    volunteerSignups: 0,
    notifications: 0,
    points: 0,
  });

  const displayName = user?.full_name || user?.user_metadata?.full_name || "Usuário";
  const email = user?.email || "";

  const initials = useMemo(() => getInitials(displayName), [displayName]);

  useEffect(() => {
    let active = true;

    async function loadSummary() {
      try {
        const data = await api.getProfileSummary();

        if (!active) return;

        setSummary({
          donations: Number(data?.donations || 0),
          totalDonated: Number(data?.totalDonated || data?.total_donated || 0),
          adoptions: Number(data?.adoptions || 0),
          adoptionsInProgress: Number(data?.adoptionsInProgress || data?.adoptions_in_progress || 0),
          favorites: Number(data?.favorites || 0),
          volunteerSignups: Number(data?.volunteerSignups || data?.volunteer_signups || 0),
          notifications: Number(data?.notifications || 0),
          points: Number(data?.points || user?.points || 0),
        });
      } catch {
        setSummary((current) => ({
          ...current,
          points: Number(user?.points || 0),
        }));
      }
    }

    loadSummary();

    return () => {
      active = false;
    };
  }, [user?.id, user?.points]);

  return (
    <AppLayout withTop={false} title="Perfil" subtitle="Sua área de adoção, doações e voluntariado.">
      <section className="profile-card">
        {user?.avatar_url ? (
          <img src={user.avatar_url} alt="Perfil" />
        ) : (
          <div className="profile-avatar-fallback">{initials}</div>
        )}

        <div>
          <h2>{displayName}</h2>
          <p>{email}</p>
          <span>
            <Medal size={15} /> {summary.points} pontos PetConecta
          </span>
        </div>
      </section>

      <section className="profile-grid">
        <div>
          <PawPrint />
          <strong>{summary.adoptionsInProgress}</strong>
          <small>Adoção em andamento</small>
        </div>

        <div>
          <Gift />
          <strong>{formatCurrency(summary.totalDonated)}</strong>
          <small>Total doado</small>
        </div>

        <div>
          <CalendarDays />
          <strong>{summary.volunteerSignups}</strong>
          <small>Dias voluntários</small>
        </div>

        <div>
          <Bell />
          <strong>{summary.notifications}</strong>
          <small>Lembretes ativos</small>
        </div>
      </section>

      <section className="about-card">
        <h2>Suporte pós-adoção</h2>
        <p>Receba lembretes de vacinas, dicas de alimentação, consultas, eventos e descontos de parceiros.</p>
        <button className="soft-action wide">Ativar notificações</button>
      </section>

      <section className="about-card">
        <h2>Voluntariado</h2>
        <p>Escolha dias para ajudar ONGs em mutirões, feiras, lares temporários e campanhas.</p>

        <div className="tag-list">
          <span>Sábado 9h</span>
          <span>Domingo 15h</span>
          <span>Feira de adoção</span>
        </div>
      </section>

      <button className="logout-button" onClick={logout}>
        <LogOut size={18} /> Sair da conta
      </button>
    </AppLayout>
  );
}