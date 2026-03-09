import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";

export default function MesConfigurations() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [configs, setConfigs] = useState([]);
  const [expanded, setExpanded] = useState(null);

  const fetchConfigs = async () => {
    const res = await api.get("/configurations");
    setConfigs(res.data);
  };

  useEffect(() => { fetchConfigs(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Supprimer cette configuration ?")) return;
    await api.delete(`/configurations/${id}`);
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

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <span style={styles.brand}>🖥️ ConfigurateurPC</span>
        <div style={styles.headerRight}>
          <span style={styles.username}>👤 {user?.name}</span>
          <button style={styles.btnNav} onClick={() => navigate("/configurateur")}>+ Nouvelle config</button>
          <button style={styles.btnLogout} onClick={() => { logout(); navigate("/login"); }}>Déconnexion</button>
        </div>
      </div>

      <div style={styles.container}>
        <h1>💾 Mes Configurations</h1>

        {configs.length === 0 && (
          <div style={styles.empty}>
            <p>Aucune configuration sauvegardée</p>
            <button style={styles.btnNew} onClick={() => navigate("/configurateur")}>🔧 Créer ma première config</button>
          </div>
        )}

        <div style={styles.grid}>
          {configs.map((c) => (
            <div key={c._id} style={styles.card}>
              <div style={styles.cardHeader}>
                <div style={styles.cardTitle}>{c.name}</div>
                <div style={styles.cardPrice}>{c.totalPrice} €</div>
              </div>
              <div style={styles.cardMeta}>
                {c.components?.length} composant(s) • {new Date(c.createdAt).toLocaleDateString("fr-FR")}
              </div>

              {expanded === c._id && (
                <div style={styles.componentList}>
                  {c.components?.map((comp) => (
                    <div key={comp._id} style={styles.compItem}>
                      <span>{comp.name}</span>
                      <span>{comp.price ? `${comp.price} €` : "-"}</span>
                    </div>
                  ))}
                </div>
              )}

              <div style={styles.cardActions}>
                <button style={styles.btnDetail} onClick={() => setExpanded(expanded === c._id ? null : c._id)}>
                  {expanded === c._id ? "▲ Masquer" : "▼ Détails"}
                </button>
                <button style={styles.btnExport} onClick={() => handleExport(c._id, c.name)}>📄 Télécharger PDF</button>
                <button style={styles.btnDelete} onClick={() => handleDelete(c._id)}>🗑️</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: "100vh", background: "#f0f2f5" },
  header: { background: "#2c3e50", color: "white", padding: "0 20px", height: "60px", display: "flex", alignItems: "center", justifyContent: "space-between" },
  brand: { fontWeight: "bold", fontSize: "18px" },
  headerRight: { display: "flex", alignItems: "center", gap: "12px" },
  username: { fontSize: "14px" },
  btnNav: { padding: "7px 14px", background: "#2ecc71", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "13px" },
  btnLogout: { padding: "7px 14px", background: "#e74c3c", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "13px" },
  container: { maxWidth: "1000px", margin: "0 auto", padding: "30px 20px" },
  empty: { textAlign: "center", padding: "60px", color: "#999" },
  btnNew: { padding: "12px 24px", background: "#3498db", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontSize: "15px", marginTop: "10px" },
  grid: { display: "flex", flexDirection: "column", gap: "15px" },
  card: { background: "white", borderRadius: "10px", padding: "20px", boxShadow: "0 2px 8px rgba(0,0,0,0.07)" },
  cardHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" },
  cardTitle: { fontWeight: "bold", fontSize: "18px" },
  cardPrice: { fontSize: "22px", fontWeight: "bold", color: "#3498db" },
  cardMeta: { color: "#999", fontSize: "13px", marginBottom: "12px" },
  componentList: { background: "#f9f9f9", borderRadius: "8px", padding: "10px", marginBottom: "12px" },
  compItem: { display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #eee", fontSize: "14px" },
  cardActions: { display: "flex", gap: "8px" },
  btnDetail: { padding: "7px 14px", background: "#ecf0f1", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "13px" },
  btnExport: { padding: "7px 14px", background: "#3498db", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "13px" },
  btnDelete: { padding: "7px 12px", background: "#e74c3c", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "13px" },
};