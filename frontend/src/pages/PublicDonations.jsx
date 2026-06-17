import { Heart, Info } from "lucide-react";
import { useEffect, useState } from "react";
import PublicLayout from "../components/PublicLayout";
import OngCard from "../components/OngCard";
import { api } from "../services/api";

const donationValues = [10, 25, 50, 100];

export default function PublicDonations() {
  const [ongs, setOngs] = useState([]);
  const [selectedOng, setSelectedOng] = useState(null);
  const [selectedValue, setSelectedValue] = useState(25);
  const [customValue, setCustomValue] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    api.getOngs().then((items) => {
      setOngs(items);
      setSelectedOng(items[0]);
    });
  }, []);

  async function handleDonate() {
    const amount = Number(String(customValue || selectedValue).replace(",", "."));
    if (!amount || amount <= 0) return;
    await api.createDonation({ ong_id: selectedOng?.id, amount, donor_name: "Doador visitante", status: "pending" });
    setSuccess(`Doação de R$ ${amount.toFixed(2)} registrada para ${selectedOng?.name}. A ONG poderá confirmar o recebimento e dar continuidade ao contato.`);
  }

  return (
    <PublicLayout>
      <section className="public-page-hero donation-public-hero">
        <span className="eyebrow"><Heart size={16} /> Doações</span>
        <h1>Doe para manter ração, remédios e acolhimento.</h1>
        <p>Escolha uma ONG, selecione um valor e registre sua intenção de doação para apoiar os cuidados dos animais.</p>
      </section>

      <section className="public-donation-grid">
        <div className="public-donation-card">
          <h2>Escolha uma ONG</h2>
          <div className="ong-list">
            {ongs.map((ong) => <OngCard key={ong.id} ong={ong} selected={selectedOng?.id === ong.id} onClick={() => setSelectedOng(ong)} />)}
          </div>
        </div>
        <div className="public-donation-card">
          <h2>Valor da doação</h2>
          <div className="donation-values">
            {donationValues.map((value) => (
              <button key={value} className={selectedValue === value ? "active" : ""} onClick={() => { setSelectedValue(value); setCustomValue(""); }}>
                R${value}
              </button>
            ))}
          </div>
          <label>Ou digite outro valor:</label>
          <input value={customValue} onChange={(event) => setCustomValue(event.target.value)} placeholder="R$ 0,00" inputMode="decimal" />
          <button className="donate-button public" onClick={handleDonate}><Heart size={18} fill="currentColor" /> Doar Agora</button>
          {success && <p className="form-success"><Info size={15} /> {success}</p>}
        </div>
      </section>
    </PublicLayout>
  );
}
