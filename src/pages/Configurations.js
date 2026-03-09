import { useEffect, useState } from "react";
import api from "../api";
import Layout from "../components/Layout";

export default function Configurations() {
  const [configs, setConfigs] = useState([]);
  const [users, setUsers] = useState([]);
  const [filters, setFilters] = useState({ user: "", startDate: "", endDate: "" });
  const [detail, setDetail] = useState(null);
  const [editConfig, setEditConfig] = useState(null);
  const [allComponents, setAllComponents] = useState([]);

  const fetchConfigs = async () => {
    const params = {};
    if (filters.user) params.user = filters.user;
    if (filters.startDate) params.startDate = filters.startDate;
    if (filters.endDate) params.endDate = filters.endDate;
    const res = await api.get("/configurations/admin/all", { params });
    setConfigs(res.data);
  };

  useEffect(() => {
    fetchConfigs();
    api.get("/users").then((r) => setUsers(r.data));
    api.get("/components").then((r) => setAllComponents(r.data));
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Supprimer cette configuration ?")) return;
    await api.delete(`/configurations/${id}`);
    setDetail(null);
    fetchConfigs();
  };

  const handleExport = async (id, name) => {
    try {
      const res = await api.get(`/configurations/${id}/export-pdf`, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: "application/pdf" }));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `config-${name}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert("Erreur lors de l'export PDF");
    }
  };

  const handleSaveEdit = async () => {
    try {
      await api.put(`/configurations/${editConfig._id}`, {
        name: editConfig.name,
        components: editConfig.components.map((c) => c._id || c),
      });
      setEditConfig(null);
      setDetail(null);
      fetchConfigs();
    } catch (err) {
      alert("Erreur lors de la modification");
    }
  };

  const toggleComponent = (comp) => {
    const exists = editConfig.components.find((c) => (c._id || c) === comp._id);
    if (exists) {
      setEditConfig({ ...editConfig, components: editConfig.components.filter((c) => (c._id || c) !== comp._id) });
    } else {
      setEditConfig({ ...editConfig, components: [...editConfig.components, comp] });
    }
  };

  return (
    <Layout>
      <h1>💾 Configurations</h1>

      {/* Filtres */}
      <div style={styles.filterBar}>
        <select style={styles.input} value={filters.user} onChange={(e) => setFilters({ ...filters, user: e.target.value })}>
          <option value="">Tous les utilisateurs</option>
          {users.map((u) => <option key={u._id} value={u._id}>{u.name} ({u.email})</option>)}
        </select>
        <input style={styles.input} type="date" value={filters.startDate} onChange={(e) => setFilters({ ...filters, startDate: e.target.value })} />
        <input style={styles.input} type="date" value={filters.endDate} onChange={(e) => setFilters({ ...filters, endDate: e.target.value })} />
        <button style={styles.btnFilter} onClick={fetchConfigs}>🔍 Filtrer</button>
        <button style={styles.btnReset} onClick={() => { setFilters({ user: "", startDate: "", endDate: "" }); setTimeout(fetchConfigs, 0); }}>✕ Reset</button>
      </div>

      {/* Table */}
      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>Nom</th>
            <th style={styles.th}>Utilisateur</th>
            <th style={styles.th}>Composants</th>
            <th style={styles.th}>Prix total</th>
            <th style={styles.th}>Date</th>
            <th style={styles.th}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {configs.map((c) => (
            <tr key={c._id}>
              <td style={styles.td}>{c.name}</td>
              <td style={styles.td}>{c.user?.name}<br /><small style={{ color: "#999" }}>{c.user?.email}</small></td>
              <td style={styles.td}>{c.components?.length} composant(s)</td>
              <td style={styles.td}><strong>{c.totalPrice} €</strong></td>
              <td style={styles.td}>{new Date(c.createdAt).toLocaleDateString("fr-FR")}</td>
              <td style={styles.td}>
                <button style={styles.btnDetail} onClick={() => setDetail(c)}>🔍 Détails</button>
                <button style={styles.btnEdit} onClick={() => { setEditConfig({ ...c, components: c.components || [] }); setDetail(null); }}>✏️</button>
                <button style={styles.btnExport} onClick={() => handleExport(c._id, c.name)}>📄</button>
                <button style={styles.btnDelete} onClick={() => handleDelete(c._id)}>🗑️</button>
              </td>
            </tr>
          ))}
          {configs.length === 0 && (
            <tr><td colSpan={6} style={{ ...styles.td, textAlign: "center", color: "#999" }}>Aucune configuration trouvée</td></tr>
          )}
        </tbody>
      </table>

      {/* Modal Détail */}
      {detail && (
        <div style={styles.overlay} onClick={() => setDetail(null)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h2 style={{ margin: 0 }}>💾 {detail.name}</h2>
              <button style={styles.btnClose} onClick={() => setDetail(null)}>✕</button>
            </div>
            <p style={styles.modalMeta}>
              👤 {detail.user?.name} ({detail.user?.email})<br />
              📅 {new Date(detail.createdAt).toLocaleDateString("fr-FR")}
            </p>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Composant</th>
                  <th style={styles.th}>Marque</th>
                  <th style={styles.th}>Prix</th>
                </tr>
              </thead>
              <tbody>
                {detail.components?.map((c) => (
                  <tr key={c._id}>
                    <td style={styles.td}>{c.name}</td>
                    <td style={styles.td}>{c.brand || "-"}</td>
                    <td style={styles.td}>{c.price ? `${c.price} €` : "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={styles.totalLine}>
              <span>Total</span>
              <span style={styles.totalPrice}>{detail.totalPrice} €</span>
            </div>
            <div style={{ display: "flex", gap: "10px", marginTop: "15px" }}>
              <button style={styles.btnExportLarge} onClick={() => handleExport(detail._id, detail.name)}>📄 Télécharger PDF</button>
              <button style={styles.btnEditLarge} onClick={() => { setEditConfig({ ...detail, components: detail.components || [] }); setDetail(null); }}>✏️ Modifier</button>
              <button style={styles.btnDeleteLarge} onClick={() => handleDelete(detail._id)}>🗑️ Supprimer</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Modification */}
      {editConfig && (
        <div style={styles.overlay} onClick={() => setEditConfig(null)}>
          <div style={{ ...styles.modal, maxWidth: "700px" }} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h2 style={{ margin: 0 }}>✏️ Modifier la configuration</h2>
              <button style={styles.btnClose} onClick={() => setEditConfig(null)}>✕</button>
            </div>
            <input
              style={{ ...styles.input, width: "100%", marginBottom: "15px", boxSizing: "border-box" }}
              value={editConfig.name}
              onChange={(e) => setEditConfig({ ...editConfig, name: e.target.value })}
              placeholder="Nom de la configuration"
            />
            <h4>Composants sélectionnés :</h4>
            <div style={styles.compGrid}>
              {allComponents.map((comp) => {
                const isSelected = editConfig.components.find((c) => (c._id || c) === comp._id);
                return (
                  <div key={comp._id} style={{ ...styles.compChip, background: isSelected ? "#3498db" : "#eee", color: isSelected ? "white" : "#333" }} onClick={() => toggleComponent(comp)}>
                    {comp.name} {comp.price ? `— ${comp.price}€` : ""}
                  </div>
                );
              })}
            </div>
            <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
              <button style={styles.btnSave} onClick={handleSaveEdit}>💾 Sauvegarder</button>
              <button style={styles.btnCancel} onClick={() => setEditConfig(null)}>Annuler</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}

const styles = {
  filterBar: { display: "flex", gap: "10px", marginBottom: "20px", flexWrap: "wrap" },
  input: { padding: "10px", border: "1px solid #ddd", borderRadius: "8px", fontSize: "14px" },
  btnFilter: { padding: "10px 20px", background: "#3498db", color: "white", border: "none", borderRadius: "8px", cursor: "pointer" },
  btnReset: { padding: "10px 16px", background: "#95a5a6", color: "white", border: "none", borderRadius: "8px", cursor: "pointer" },
  table: { width: "100%", borderCollapse: "collapse", background: "white", borderRadius: "10px", overflow: "hidden", boxShadow: "0 2px 10px rgba(0,0,0,0.08)" },
  th: { background: "#2c3e50", color: "white", padding: "12px 16px", textAlign: "left" },
  td: { padding: "12px 16px", borderBottom: "1px solid #eee", verticalAlign: "middle" },
  btnDetail: { padding: "5px 10px", background: "#9b59b6", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", marginRight: "5px", fontSize: "12px" },
  btnEdit: { padding: "5px 10px", background: "#f39c12", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", marginRight: "5px", fontSize: "12px" },
  btnExport: { padding: "5px 10px", background: "#3498db", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", marginRight: "5px", fontSize: "12px" },
  btnDelete: { padding: "5px 10px", background: "#e74c3c", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "12px" },
  overlay: { position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 },
  modal: { background: "white", borderRadius: "12px", padding: "30px", width: "90%", maxWidth: "600px", maxHeight: "80vh", overflowY: "auto" },
  modalHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px" },
  modalMeta: { color: "#7f8c8d", fontSize: "14px", marginBottom: "15px" },
  btnClose: { background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#999" },
  totalLine: { display: "flex", justifyContent: "space-between", padding: "15px 0", borderTop: "2px solid #eee", marginTop: "10px" },
  totalPrice: { fontSize: "22px", fontWeight: "bold", color: "#3498db" },
  btnExportLarge: { padding: "10px 16px", background: "#3498db", color: "white", border: "none", borderRadius: "8px", cursor: "pointer" },
  btnEditLarge: { padding: "10px 16px", background: "#f39c12", color: "white", border: "none", borderRadius: "8px", cursor: "pointer" },
  btnDeleteLarge: { padding: "10px 16px", background: "#e74c3c", color: "white", border: "none", borderRadius: "8px", cursor: "pointer" },
  compGrid: { display: "flex", flexWrap: "wrap", gap: "8px" },
  compChip: { padding: "8px 14px", borderRadius: "20px", cursor: "pointer", fontSize: "13px" },
  btnSave: { padding: "10px 20px", background: "#2ecc71", color: "white", border: "none", borderRadius: "8px", cursor: "pointer" },
  btnCancel: { padding: "10px 20px", background: "#95a5a6", color: "white", border: "none", borderRadius: "8px", cursor: "pointer" },
};