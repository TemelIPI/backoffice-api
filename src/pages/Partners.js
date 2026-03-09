import { useEffect, useState } from "react";
import api from "../api";
import Layout from "../components/Layout";

const empty = { name: "", url: "", logo: "", commissionRate: "", conditions: "", syncUrl: "", syncFrequency: "" };

export default function Partners() {
  const [partners, setPartners] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const fetchPartners = async () => {
    const res = await api.get("/partners");
    setPartners(res.data);
  };

  useEffect(() => { fetchPartners(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await api.put(`/partners/${editId}`, form);
        setEditId(null);
      } else {
        await api.post("/partners", form);
      }
      setForm(empty);
      setShowForm(false);
      fetchPartners();
    } catch (err) {
      alert("Erreur : " + (err.response?.data?.message || "Une erreur est survenue"));
    }
  };

  const handleEdit = (p) => {
    setEditId(p._id);
    setForm({
      name: p.name,
      url: p.url,
      logo: p.logo || "",
      commissionRate: p.commissionRate || "",
      conditions: p.conditions || "",
      syncUrl: p.syncUrl || "",
      syncFrequency: p.syncFrequency || "",
    });
    setShowForm(true);
    window.scrollTo(0, 0);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Supprimer ce partenaire ?")) return;
    await api.delete(`/partners/${id}`);
    fetchPartners();
  };

  return (
    <Layout>
      <div style={styles.topBar}>
        <h1 style={{ margin: 0 }}>🤝 Partenaires Marchands</h1>
        <button style={styles.btnAdd} onClick={() => { setForm(empty); setEditId(null); setShowForm(!showForm); }}>
          {showForm && !editId ? "✕ Fermer" : "+ Ajouter un partenaire"}
        </button>
      </div>

      {/* Formulaire */}
      {showForm && (
        <div style={styles.formCard}>
          <h3>{editId ? "✏️ Modifier le partenaire" : "➕ Nouveau partenaire"}</h3>
          <form onSubmit={handleSubmit}>
            <div style={styles.grid2}>

              <div>
                <label style={styles.label}>Nom du site *</label>
                <input style={styles.input} placeholder="ex: Amazon" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>

              <div>
                <label style={styles.label}>URL *</label>
                <input style={styles.input} placeholder="https://amazon.fr" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} required />
              </div>

              <div>
                <label style={styles.label}>Logo URL</label>
                <input style={styles.input} placeholder="https://..." value={form.logo} onChange={(e) => setForm({ ...form, logo: e.target.value })} />
              </div>

              <div>
                <label style={styles.label}>Taux de commission (%)</label>
                <input style={styles.input} placeholder="ex: 5" type="number" step="0.1" value={form.commissionRate} onChange={(e) => setForm({ ...form, commissionRate: e.target.value })} />
              </div>

              <div>
                <label style={styles.label}>URL de synchronisation des prix</label>
                <input style={styles.input} placeholder="https://api.partenaire.com/prices" value={form.syncUrl} onChange={(e) => setForm({ ...form, syncUrl: e.target.value })} />
              </div>

              <div>
                <label style={styles.label}>Fréquence de synchronisation</label>
                <select style={styles.input} value={form.syncFrequency} onChange={(e) => setForm({ ...form, syncFrequency: e.target.value })}>
                  <option value="">-- Choisir</option>
                  <option value="hourly">Toutes les heures</option>
                  <option value="daily">Quotidienne</option>
                  <option value="weekly">Hebdomadaire</option>
                  <option value="manual">Manuelle</option>
                </select>
              </div>

              <div style={{ gridColumn: "span 2" }}>
                <label style={styles.label}>Conditions du programme d'affiliation</label>
                <textarea style={{ ...styles.input, height: "80px", resize: "vertical" }} placeholder="Détails des conditions, exclusions, délais de paiement..." value={form.conditions} onChange={(e) => setForm({ ...form, conditions: e.target.value })} />
              </div>

            </div>
            <div style={{ display: "flex", gap: "10px", marginTop: "5px" }}>
              <button style={styles.btnSave} type="submit">{editId ? "💾 Sauvegarder" : "➕ Ajouter"}</button>
              <button style={styles.btnCancel} type="button" onClick={() => { setShowForm(false); setEditId(null); setForm(empty); }}>Annuler</button>
            </div>
          </form>
        </div>
      )}

      {/* Table */}
      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>Partenaire</th>
            <th style={styles.th}>URL</th>
            <th style={styles.th}>Commission</th>
            <th style={styles.th}>Sync prix</th>
            <th style={styles.th}>Conditions</th>
            <th style={styles.th}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {partners.map((p) => (
            <tr key={p._id}>
              <td style={styles.td}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  {p.logo && <img src={p.logo} alt={p.name} style={{ width: "30px", height: "30px", objectFit: "contain" }} onError={(e) => e.target.style.display = "none"} />}
                  <strong>{p.name}</strong>
                </div>
              </td>
              <td style={styles.td}><a href={p.url} target="_blank" rel="noreferrer" style={{ color: "#3498db" }}>{p.url}</a></td>
              <td style={styles.td}>{p.commissionRate ? <span style={styles.badge}>{p.commissionRate}%</span> : "-"}</td>
              <td style={styles.td}>
                {p.syncUrl ? (
                  <span style={{ fontSize: "12px" }}>
                    🔗 {p.syncFrequency || "manuel"}
                  </span>
                ) : "-"}
              </td>
              <td style={styles.td}><span style={styles.conditions}>{p.conditions || "-"}</span></td>
              <td style={styles.td}>
                <button style={styles.btnEdit} onClick={() => handleEdit(p)}>✏️ Modifier</button>
                <button style={styles.btnDelete} onClick={() => handleDelete(p._id)}>🗑️ Supprimer</button>
              </td>
            </tr>
          ))}
          {partners.length === 0 && (
            <tr><td colSpan={6} style={{ ...styles.td, textAlign: "center", color: "#999" }}>Aucun partenaire</td></tr>
          )}
        </tbody>
      </table>
    </Layout>
  );
}

const styles = {
  topBar: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" },
  formCard: { background: "white", padding: "25px", borderRadius: "10px", marginBottom: "20px", boxShadow: "0 2px 10px rgba(0,0,0,0.08)" },
  grid2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px", marginBottom: "10px" },
  label: { display: "block", fontSize: "13px", color: "#555", marginBottom: "5px", fontWeight: "bold" },
  input: { width: "100%", padding: "10px", border: "1px solid #ddd", borderRadius: "8px", fontSize: "14px", boxSizing: "border-box" },
  table: { width: "100%", borderCollapse: "collapse", background: "white", borderRadius: "10px", overflow: "hidden", boxShadow: "0 2px 10px rgba(0,0,0,0.08)" },
  th: { background: "#2c3e50", color: "white", padding: "12px 16px", textAlign: "left" },
  td: { padding: "12px 16px", borderBottom: "1px solid #eee", verticalAlign: "middle" },
  badge: { background: "#2ecc71", color: "white", padding: "3px 10px", borderRadius: "12px", fontSize: "12px", fontWeight: "bold" },
  conditions: { fontSize: "12px", color: "#777", maxWidth: "150px", display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  btnAdd: { padding: "10px 20px", background: "#2ecc71", color: "white", border: "none", borderRadius: "8px", cursor: "pointer" },
  btnSave: { padding: "10px 20px", background: "#2ecc71", color: "white", border: "none", borderRadius: "8px", cursor: "pointer" },
  btnCancel: { padding: "10px 20px", background: "#95a5a6", color: "white", border: "none", borderRadius: "8px", cursor: "pointer" },
  btnEdit: { padding: "6px 12px", background: "#f39c12", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", marginRight: "6px" },
  btnDelete: { padding: "6px 12px", background: "#e74c3c", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" },
};