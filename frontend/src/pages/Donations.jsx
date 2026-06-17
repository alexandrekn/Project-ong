import { Heart } from "lucide-react";
import { useEffect, useState } from "react";
import AppLayout from "../components/AppLayout";
import OngCard from "../components/OngCard";
import { api } from "../services/api";

const donationValues = [10, 25, 50, 100];

export default function Donations() {
  const [ongs, setOngs] = useState([]);
  const [selectedOng, setSelectedOng] = useState(null);
  const [selectedValue, setSelectedValue] = useState(25);
  const [customValue, setCustomValue] = useState("");

  useEffect(() => {
    api.getOngs().then((items) => {
      setOngs(items);
      setSelectedOng(items[0]);
    });
  }, []);

  async function handleDonate() {
    const amount = Number(customValue || selectedValue);
    await api.createDonation({ ong_id: selectedOng?.id, amount });
    alert(`Doação de R$ ${amount.toFixed(2)} registrada como pendente. Agora conectamos com o link/Pix real da ONG.`);
  }

  return (
    <AppLayout withTop={false}>
      <header className="donation-hero">
        <h1>Faça uma doação</h1>
        <p>Cada real ajuda a salvar uma vida 🐾</p>
      </header>

      <section className="section-block donation-content">
        <h2>Escolha uma ONG</h2>
        <div className="ong-list">
          {ongs.map((ong) => <OngCard key={ong.id} ong={ong} selected={selectedOng?.id === ong.id} onClick={() => setSelectedOng(ong)} />)}
        </div>
      </section>

      <section className="donation-box">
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
      </section>

      <button className="donate-button" onClick={handleDonate}><Heart size={18} fill="currentColor" /> Doar Agora</button>
    </AppLayout>
  );
}
