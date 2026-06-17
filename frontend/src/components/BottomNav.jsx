import { Heart, Home, MessageCircle, UserRound } from "lucide-react";
import { NavLink } from "react-router-dom";

const items = [
  { to: "/app", label: "Lar", icon: Home },
  { to: "/app/forum", label: "Fórum", icon: MessageCircle },
  { to: "/app/doacoes", label: "Doações", icon: Heart },
  { to: "/app/perfil", label: "Perfil", icon: UserRound },
];

export default function BottomNav() {
  return (
    <nav className="bottom-nav">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink key={item.to} to={item.to} className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
            <span><Icon size={20} /></span>
            <small>{item.label}</small>
          </NavLink>
        );
      })}
    </nav>
  );
}
