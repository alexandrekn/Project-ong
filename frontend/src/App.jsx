import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import AdoptionProcess from "./pages/AdoptionProcess.jsx";
import Chat from "./pages/Chat.jsx";
import Donations from "./pages/Donations.jsx";
import Forum from "./pages/Forum.jsx";
import ManagePetCreate from "./pages/ManagePetCreate.jsx";
import GlobalHome from "./pages/GlobalHome.jsx";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import NotFound from "./pages/NotFound.jsx";
import Ongs from "./pages/Ongs.jsx";
import PetDetail from "./pages/PetDetail.jsx";
import Pets from "./pages/Pets.jsx";
import Profile from "./pages/Profile.jsx";
import PublicCampaigns from "./pages/PublicCampaigns.jsx";
import PublicDonations from "./pages/PublicDonations.jsx";
import PublicForum from "./pages/PublicForum.jsx";
import PublicOngs from "./pages/PublicOngs.jsx";
import PublicPartners from "./pages/PublicPartners.jsx";
import PublicPetDetail from "./pages/PublicPetDetail.jsx";
import PublicPets from "./pages/PublicPets.jsx";
import Register from "./pages/Register.jsx";

export default function App() {
  return (
    <Routes>
      {/* Site público */}
      <Route path="/" element={<GlobalHome />} />
      <Route path="/campanhas" element={<PublicCampaigns />} />
      <Route path="/ongs" element={<PublicOngs />} />
      <Route path="/parceiros" element={<PublicPartners />} />
      <Route path="/doacoes" element={<PublicDonations />} />
      <Route path="/forum" element={<PublicForum />} />
      <Route path="/pets" element={<PublicPets />} />
      <Route path="/pets/:id" element={<PublicPetDetail />} />

      {/* Autenticação */}
      <Route path="/login" element={<Login />} />
      <Route path="/cadastro" element={<Register />} />

      {/* Sistema logado */}
      <Route path="/app/pets/novo" element={<ProtectedRoute><ManagePetCreate /></ProtectedRoute>} />
      <Route path="/app" element={<ProtectedRoute><Home /></ProtectedRoute>} />
      <Route path="/app/pets" element={<ProtectedRoute><Pets /></ProtectedRoute>} />
      <Route path="/app/pets/:id" element={<ProtectedRoute><PetDetail /></ProtectedRoute>} />
      <Route path="/app/ongs" element={<ProtectedRoute><Ongs /></ProtectedRoute>} />
      <Route path="/app/forum" element={<ProtectedRoute><Forum /></ProtectedRoute>} />
      <Route path="/app/chat" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
      <Route path="/app/doacoes" element={<ProtectedRoute><Donations /></ProtectedRoute>} />
      <Route path="/app/adocao/:petId" element={<ProtectedRoute><AdoptionProcess /></ProtectedRoute>} />
      <Route path="/app/perfil" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

      {/* Compatibilidade */}
      <Route path="/home" element={<Navigate to="/app" replace />} />
      <Route path="/perfil" element={<Navigate to="/app/perfil" replace />} />
      <Route path="/chat" element={<Navigate to="/app/chat" replace />} />
      <Route path="/adocao/:petId" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
