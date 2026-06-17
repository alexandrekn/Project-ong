import { Camera, CheckCircle, PawPrint } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";

const initialForm = {
  ong_id: "",

  name: "",
  species: "Cachorro",
  breed: "",
  gender: "Macho",
  age_years: "",
  age_months: "",
  size: "Médio",
  city: "Restinga Sêca",
  state: "RS",
  status_label: "",
  vaccinated: false,
  neutered: false,
  is_urgent: false,
  description: "",
  history: "",
  tags: "",
};

export default function ManagePetCreate() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [myOng, setMyOng] = useState(null);
  const [ongs, setOngs] = useState([]);
  const [loadingOng, setLoadingOng] = useState(true);
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const canCreatePet = useMemo(() => ["ong_admin", "admin"].includes(user?.role), [user]);
  const isSystemAdmin = user?.role === "admin";

  useEffect(() => {
    let active = true;

    async function loadOngs() {
      if (!canCreatePet) {
        setLoadingOng(false);
        return;
      }

      try {
        const allOngs = await api.getOngs();

        if (!active) return;

        const validOngs = Array.isArray(allOngs) ? allOngs : [];
        setOngs(validOngs);

        if (isSystemAdmin) {
          setForm((current) => ({
            ...current,
            ong_id: current.ong_id || validOngs[0]?.id || "",
            city: validOngs[0]?.city || current.city,
            state: validOngs[0]?.state || current.state,
          }));
        } else {
          const data = await api.getMyOng();

          if (!active) return;

          const ong = data?.ong || null;
          setMyOng(ong);

          if (ong?.id) {
            setForm((current) => ({
              ...current,
              ong_id: ong.id,
              city: ong.city || current.city,
              state: ong.state || current.state,
            }));
          }
        }
      } catch (err) {
        setError(err.message || "Não foi possível carregar os dados da ONG.");
      } finally {
        if (active) setLoadingOng(false);
      }
    }

    loadOngs();

    return () => {
      active = false;
    };
  }, [canCreatePet, isSystemAdmin]);

  function update(field, value) {
    setForm((current) => {
      const next = { ...current, [field]: value };

      if (field === "ong_id") {
        const selectedOng = ongs.find((ong) => ong.id === value);

        if (selectedOng) {
          next.city = selectedOng.city || current.city;
          next.state = selectedOng.state || current.state;
        }
      }

      return next;
    });
  }

  function handleFiles(event) {
    const selected = Array.from(event.target.files || []);

    previews.forEach((src) => URL.revokeObjectURL(src));

    setFiles(selected);
    setPreviews(selected.map((file) => URL.createObjectURL(file)));
  }

  function getSelectedOngId() {
    if (isSystemAdmin) {
      return form.ong_id;
    }

    if (!myOng?.id) {
      throw new Error("Sua conta não está vinculada a uma ONG.");
    }

    return myOng.id;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccessMessage("");
    setSaving(true);

    try {
      if (!canCreatePet) {
        throw new Error("Somente contas de ONG podem cadastrar animais.");
      }

      if (!form.name.trim()) {
        throw new Error("Informe o nome do animal.");
      }

      const ongId = getSelectedOngId();

      if (!ongId) {
        throw new Error("Selecione a ONG responsável pelo animal.");
      }

      const uploadedUrls = [];

      for (const file of files) {
        const uploaded = await api.uploadFile(file);
        if (uploaded?.url) uploadedUrls.push(uploaded.url);
      }

      const createdPet = await api.createPet({
        ong_id: ongId,
        name: form.name,
        species: form.species,
        breed: form.breed,
        gender: form.gender,
        age_years: form.age_years ? Number(form.age_years) : null,
        age_months: form.age_months ? Number(form.age_months) : null,
        size: form.size,
        city: form.city,
        state: form.state || "RS",
        status: "available",
        status_label: form.status_label || "Disponível",
        vaccinated: form.vaccinated,
        neutered: form.neutered,
        is_urgent: form.is_urgent,
        description: form.description,
        history: form.history,
        tags: form.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
        image_url: uploadedUrls[0] || "",
        media_urls: uploadedUrls,
      });

      setSuccessMessage("Animal cadastrado com sucesso. Ele já está disponível no site.");

      setTimeout(() => {
        navigate(`/app/pets/${createdPet.slug || createdPet.id}`);
      }, 700);
    } catch (err) {
      setError(err.message || "Não foi possível cadastrar o animal.");
    } finally {
      setSaving(false);
    }
  }

  if (!canCreatePet) {
    return (
      <AppLayout title="Cadastro de animais" subtitle="Área exclusiva para ONGs">
        <div className="manage-card">
          <PawPrint size={32} />
          <h2>Conta sem permissão de ONG</h2>
          <p>
            Para cadastrar animais, a conta precisa ser criada como representante de uma ONG.
            Contas de adotante podem visualizar, favoritar, doar e iniciar adoções.
          </p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Cadastrar animal" subtitle="Inclua fotos, dados e histórico do pet para adoção">
      <form className="manage-form" onSubmit={handleSubmit}>
        <section className="manage-card">
          <h2>Dados da ONG</h2>
          <p>Essas informações vinculam o animal à ONG responsável.</p>

          {loadingOng ? (
            <span className="muted-text">Carregando dados da ONG...</span>
          ) : (
            <div className="form-grid">
              <label className="form-field">
                ONG responsável
                <select
                  value={isSystemAdmin ? form.ong_id : myOng?.id || ""}
                  onChange={(e) => update("ong_id", e.target.value)}
                  disabled={!isSystemAdmin}
                  required
                >
                  {!isSystemAdmin && myOng ? (
                    <option value={myOng.id}>{myOng.name}</option>
                  ) : (
                    <>
                      <option value="">Selecione uma ONG</option>
                      {ongs.map((ong) => (
                        <option key={ong.id} value={ong.id}>
                          {ong.name}
                        </option>
                      ))}
                    </>
                  )}
                </select>
              </label>

              <label className="form-field">
                Cidade
                <input
                  value={form.city}
                  onChange={(e) => update("city", e.target.value)}
                  placeholder="Restinga Sêca"
                />
              </label>

              <label className="form-field">
                Estado
                <input
                  value={form.state}
                  onChange={(e) => update("state", e.target.value)}
                  maxLength={2}
                />
              </label>
            </div>
          )}
        </section>

        <section className="manage-card">
          <h2>Informações do animal</h2>

          <div className="form-grid">
            <label className="form-field">
              Nome do animal
              <input value={form.name} onChange={(e) => update("name", e.target.value)} required />
            </label>

            <label className="form-field">
              Espécie
              <select value={form.species} onChange={(e) => update("species", e.target.value)}>
                <option>Cachorro</option>
                <option>Gato</option>
                <option>Coelho</option>
                <option>Ave</option>
                <option>Outro</option>
              </select>
            </label>

            <label className="form-field">
              Raça
              <input
                value={form.breed}
                onChange={(e) => update("breed", e.target.value)}
                placeholder="Sem raça definida"
              />
            </label>

            <label className="form-field">
              Sexo
              <select value={form.gender} onChange={(e) => update("gender", e.target.value)}>
                <option>Macho</option>
                <option>Fêmea</option>
              </select>
            </label>

            <label className="form-field">
              Idade em anos
              <input
                type="number"
                min="0"
                value={form.age_years}
                onChange={(e) => update("age_years", e.target.value)}
              />
            </label>

            <label className="form-field">
              Idade em meses
              <input
                type="number"
                min="0"
                max="11"
                value={form.age_months}
                onChange={(e) => update("age_months", e.target.value)}
              />
            </label>

            <label className="form-field">
              Porte
              <select value={form.size} onChange={(e) => update("size", e.target.value)}>
                <option>Pequeno</option>
                <option>Médio</option>
                <option>Grande</option>
              </select>
            </label>

            <label className="form-field">
              Selo
              <input
                value={form.status_label}
                onChange={(e) => update("status_label", e.target.value)}
                placeholder="Filhote, Adulto, Urgente..."
              />
            </label>
          </div>

          <div className="check-grid">
            <label>
              <input
                type="checkbox"
                checked={form.vaccinated}
                onChange={(e) => update("vaccinated", e.target.checked)}
              />
              Vacinado
            </label>

            <label>
              <input
                type="checkbox"
                checked={form.neutered}
                onChange={(e) => update("neutered", e.target.checked)}
              />
              Castrado
            </label>

            <label>
              <input
                type="checkbox"
                checked={form.is_urgent}
                onChange={(e) => update("is_urgent", e.target.checked)}
              />
              Caso urgente
            </label>
          </div>
        </section>

        <section className="manage-card">
          <h2>Fotos do animal</h2>
          <p>As fotos aparecerão no perfil público do animal.</p>

          <label className="upload-box">
            <Camera size={24} />
            <strong>Selecionar fotos</strong>
            <span>PNG, JPG ou WEBP até 8MB cada</span>
            <input type="file" accept="image/*" multiple onChange={handleFiles} />
          </label>

          {previews.length > 0 && (
            <div className="preview-grid">
              {previews.map((src) => (
                <img key={src} src={src} alt="Prévia do animal" />
              ))}
            </div>
          )}
        </section>

        <section className="manage-card">
          <h2>História e características</h2>

          <label className="form-field form-field-full">
            Sobre o animal
            <textarea
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              placeholder="Conte como ele é, comportamento, cuidados e personalidade."
              rows={5}
            />
          </label>

          <label className="form-field form-field-full">
            Histórico
            <textarea
              value={form.history}
              onChange={(e) => update("history", e.target.value)}
              placeholder="Conte o histórico básico, resgate ou situação atual."
              rows={4}
            />
          </label>

          <label className="form-field form-field-full">
            Características
            <input
              value={form.tags}
              onChange={(e) => update("tags", e.target.value)}
              placeholder="Brincalhão, dócil, ama crianças, vermifugado"
            />
          </label>
        </section>

        {error && <div className="alert-error">{error}</div>}

        {successMessage && (
          <div className="alert-success">
            <CheckCircle size={18} />
            {successMessage}
          </div>
        )}

        <button className="primary-button wide" type="submit" disabled={saving}>
          {saving ? "Cadastrando..." : "Cadastrar animal"}
        </button>
      </form>
    </AppLayout>
  );
}