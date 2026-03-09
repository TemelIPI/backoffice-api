import { useEffect, useState } from "react";
import api from "../api";
import Layout from "../components/Layout";

const empty = { name: "", brand: "", model: "", description: "", price: "", category: "", image: "" };

export default function Components() {
  const [components, setComponents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [partners, setPartners] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState({ category: "", brand: "" });
  const [priceModal, setPriceModal] = useState(null); // composant sélectionné pour les prix
  const [priceForm, setPriceForm] = useState({ partner: "", price: "", url: "" });

  const fetchComponents = async () => {
    const params = {};
    if (search.category) params.category = search.category;
    if (search.brand) params.brand = search.brand;
    const res = await api.get("/components", { params });
    setComponents(res.data);
  };

  useEffect(() => {
    fetchComponents();
    api.get("/categories").then((r) => setCategories(r.data));
    api.get("/partners").then((r) => setPartners(r.data));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editId) {
      await api.put(`/components/${editId}`, form);
      setEditId(null);
    } else {
      await api.post("/components", form);
    }
    setForm(empty);
    fetchComponents();
  };

  const handleEdit = (c) => {
    setEditId(c._id);
    setForm({ name: c.name, brand: c.brand || "", model: c.model || "", description: c.description || "", price: c.price || "", category: c.category?._id || "", image: c.image || "" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Supprimer ce composant ?")) return;
    await api.delete(`/components/${id}`);
    fetchComponents();
  };

  // Prix partenaires
  const openPriceModal = async (c) => {
    const res = await api.get(`/components/${c._id}`);
    setPriceModal(res.data);
    setPriceForm({ partner: "", price: "", url: "" });
  };

  const handleAddPrice = async (e) => {
    e.preventDefault();
    await api.post(`/components/${priceModal._id}/partner-prices`, priceForm);
    const res = await api.get(`/components/${priceModal._id}`);
    setPriceModal(res.data);
    setPriceForm({ partner: "", price: "", url: "" });
    fetchComponents();
  };

  const handleDeletePrice = async (priceId) => {
    if (!window.confirm("Supprimer ce prix partenaire ?")) return;
    await api.delete(`/components/${priceModal._id}/partner-prices/${priceId}`);
    const res = await api.get(`/components/${priceModal._id}`);
    setPriceModal(res.data);
    fetchComponents();
  };

  return (
    <Layout>
      <h1>🔧 Composants</h1>

      {/* Formulaire ajout/modif */}
      <div style={styles.formCard}>
        <h3>{editId ? "✏️ Modifier" : "➕ Ajouter"} un composant</h3>
        <form onSubmit={handleSubmit} style={styles.grid2}>
          <input style={styles.input} placeholder="Nom *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <input style={styles.input} placeholder="Marque" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
          <input style={styles.input} placeholder="Modèle" value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} />
          <input style={styles.input} placeholder="Prix de référence (€)" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
          <select style={styles.input} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required>
            <option value="">-- Catégorie *</option>
            {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
          <input style={styles.input} placeholder="URL image" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
          <textarea style={{ ...styles.input, gridColumn: "span 2" }} placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div style={{ gridColumn: "span 2", display: "flex", gap: "10px" }}>
            <button style={styles.btnAdd} type="submit">{editId ? "💾 Sauvegarder" : "➕ Ajouter"}</button>
            {editId && <button style={styles.btnCancel} type="button" onClick={() => { setEditId(null); setForm(empty); }}>Annuler</button>}
          </div>
        </form>
      </div>

      {/* Filtres */}
      <div style={styles.filters}>
        <select style={styles.input} value={search.category} onChange={(e) => setSearch({ ...search, category: e.target.value })}>
          <option value="">Toutes catégories</option>
          {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        <input style={styles.input} placeholder="Filtrer par marque..." value={search.brand} onChange={(e) => setSearch({ ...search, brand: e.target.value })} />
        <button style={styles.btnAdd} onClick={fetchComponents}>🔍 Filtrer</button>
      </div>

      {/* Table */}
      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>Nom</th>
            <th style={styles.th}>Catégorie</th>
            <th style={styles.th}>Marque</th>
            <th style={styles.th}>Prix réf.</th>
            <th style={styles.th}>Partenaires</th>
            <th style={styles.th}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {components.map((c) => (
            <tr key={c._id}>
              <td style={styles.td}>{c.name}</td>
              <td style={styles.td}>{c.category?.name}</td>
              <td style={styles.td}>{c.brand}</td>
              <td style={styles.td}>{c.price ? `${c.price} €` : "-"}</td>
              <td style={styles.td}>
                <span style={styles.partnerBadge} onClick={() => openPriceModal(c)}>
                  🛒 {c.partnerPrices?.length || 0} prix
                </span>
              </td>
              <td style={styles.td}>
                <button style={styles.btnEdit} onClick={() => handleEdit(c)}>✏️</button>
                <button style={styles.btnDelete} onClick={() => handleDelete(c._id)}>🗑️</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Modal Prix Partenaires */}
      {priceModal && (
        <div style={styles.overlay} onClick={() => setPriceModal(null)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h3 style={{ margin: 0 }}>🛒 Prix partenaires — {priceModal.name}</h3>
              <button style={styles.btnClose} onClick={() => setPriceModal(null)}>✕</button>
            </div>

            {/* Formulaire ajout prix */}
            <form onSubmit={handleAddPrice} style={styles.priceForm}>
              <select style={styles.input} value={priceForm.partner} onChange={(e) => setPriceForm({ ...priceForm, partner: e.target.value })} required>
                <option value="">-- Partenaire *</option>
                {partners.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
              </select>
              <input style={styles.input} placeholder="Prix (€) *" type="number" step="0.01" value={priceForm.price} onChange={(e) => setPriceForm({ ...priceForm, price: e.target.value })} required />
              <input style={styles.input} placeholder="URL du produit" value={priceForm.url} onChange={(e) => setPriceForm({ ...priceForm, url: e.target.value })} />
              <button style={styles.btnAdd} type="submit">➕ Ajouter</button>
            </form>

            {/* Liste prix existants */}
            {priceModal.partnerPrices?.length === 0 && (
              <p style={{ color: "#999", textAlign: "center" }}>Aucun prix partenaire</p>
            )}
            {priceModal.partnerPrices?.map((pp) => (
              <div key={pp._id} style={styles.priceRow}>
                <div>
                  <strong>{pp.partner?.name || "Partenaire"}</strong>
                  {pp.url && <a href={pp.url} target="_blank" rel="noreferrer" style={{ marginLeft: "8px", fontSize: "12px", color: "#3498db" }}>🔗 lien</a>}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <span style={styles.priceTag}>{pp.price} €</span>
                  <button style={styles.btnDelete} onClick={() => handleDeletePrice(pp._id)}>🗑️</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Layout>
  );
}

const styles = {
  formCard: { background: "white", padding: "20px", borderRadius: "10px", marginBottom: "20px", boxShadow: "0 2px 10px rgba(0,0,0,0.08)" },
  grid2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" },
  filters: { display: "flex", gap: "10px", marginBottom: "20px" },
  input: { padding: "10px", border: "1px solid #ddd", borderRadius: "8px", fontSize: "14px", width: "100%", boxSizing: "border-box" },
  table: { width: "100%", borderCollapse: "collapse", background: "white", borderRadius: "10px", overflow: "hidden", boxShadow: "0 2px 10px rgba(0,0,0,0.08)" },
  th: { background: "#2c3e50", color: "white", padding: "12px 16px", textAlign: "left" },
  td: { padding: "12px 16px", borderBottom: "1px solid #eee" },
  partnerBadge: { background: "#eaf4fd", color: "#3498db", padding: "4px 10px", borderRadius: "12px", fontSize: "12px", cursor: "pointer", fontWeight: "bold" },
  btnAdd: { padding: "10px 20px", background: "#2ecc71", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", whiteSpace: "nowrap" },
  btnEdit: { padding: "6px 10px", background: "#f39c12", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", marginRight: "6px" },
  btnDelete: { padding: "6px 10px", background: "#e74c3c", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" },
  btnCancel: { padding: "10px 20px", background: "#95a5a6", color: "white", border: "none", borderRadius: "8px", cursor: "pointer" },
  overlay: { position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 },
  modal: { background: "white", borderRadius: "12px", padding: "25px", width: "90%", maxWidth: "550px", maxHeight: "80vh", overflowY: "auto" },
  modalHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" },
  btnClose: { background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#999" },
  priceForm: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr auto", gap: "10px", marginBottom: "20px", alignItems: "end" },
  priceRow: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px", background: "#f9f9f9", borderRadius: "8px", marginBottom: "8px" },
  priceTag: { fontWeight: "bold", fontSize: "16px", color: "#2c3e50" },
};