import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";

export default function Configurateur() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [components, setComponents] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selected, setSelected] = useState([]);
  const [configName, setConfigName] = useState("");
  const [success, setSuccess] = useState("");
  const [detailComp, setDetailComp] = useState(null);

  useEffect(() => {
    api.get("/categories").then((r) => setCategories(r.data));
    api.get("/components").then((r) => setComponents(r.data));
  }, []);

  const filtered = selectedCategory
    ? components.filter((c) => c.category?._id === selectedCategory)
    : components;

  const toggle = (c) => {
    setSelected((prev) =>
      prev.find((s) => s._id === c._id)
        ? prev.filter((s) => s._id !== c._id)
        : [...prev, c]
    );
  };

  const total = selected.reduce((sum, c) => sum + (c.price || 0), 0);

  const handleSave = async () => {
    if (!configName) return alert("Donne un nom à ta configuration !");
    if (selected.length === 0) return alert("Sélectionne au moins un composant !");
    try {
      await api.post("/configurations", {
        name: configName,
        components: selected.map((c) => c._id),
      });
      setSuccess("Configuration sauvegardée !");
      setTimeout(() => navigate("/mes-configurations"), 1500);
    } catch (err) {
      alert("Erreur lors de la sauvegarde");
    }
  };

  return (
    <div style={styles.page}>
      {/* Header */}
      <div style={styles.header}>
        <span style={styles.brand}>🖥️ ConfigurateurPC</span>
        <div style={styles.headerRight}>
          <span style={styles.username}>👤 {user?.name}</span>
          <button style={styles.btnNav} onClick={() => navigate("/mes-configurations")}>Mes configs</button>
          <button style={styles.btnLogout} onClick={() => { logout(); navigate("/login"); }}>Déconnexion</button>
        </div>
      </div>

      <div style={styles.container}>
        <h1>🔧 Configurateur PC</h1>
        {success && <div style={styles.success}>{success}</div>}

        {/* Filtres catégories */}
        <div style={styles.catBar}>
          <button style={{ ...styles.catBtn, background: !selectedCategory ? "#3498db" : "#eee", color: !selectedCategory ? "white" : "#333" }} onClick={() => setSelectedCategory("")}>Tous</button>
          {categories.map((c) => (
            <button key={c._id} style={{ ...styles.catBtn, background: selectedCategory === c._id ? "#3498db" : "#eee", color: selectedCategory === c._id ? "white" : "#333" }} onClick={() => setSelectedCategory(c._id)}>{c.name}</button>
          ))}
        </div>

        <div style={styles.layout}>
          {/* Liste composants */}
          <div style={styles.componentList}>
            {filtered.length === 0 && <p style={{ color: "#999" }}>Aucun composant disponible</p>}
            {filtered.map((c) => {
              const isSelected = selected.find((s) => s._id === c._id);
              const bestPrice = c.partnerPrices?.length > 0
                ? Math.min(...c.partnerPrices.map((p) => p.price))
                : null;
              return (
                <div key={c._id} style={{ ...styles.componentCard, border: isSelected ? "2px solid #3498db" : "2px solid transparent" }}>
                  <div style={styles.componentInfo} onClick={() => toggle(c)}>
                    <div style={styles.componentName}>{c.name}</div>
                    <div style={styles.componentMeta}>{c.brand} — {c.category?.name}</div>
                    {c.description && <div style={styles.componentDesc}>{c.description}</div>}
                    {/* Prix partenaires résumé */}
                    {c.partnerPrices?.length > 0 && (
                      <div style={styles.partnerSummary}>
                        🛒 Dispo chez {c.partnerPrices.length} marchand(s) — à partir de <strong>{bestPrice} €</strong>
                      </div>
                    )}
                  </div>
                  <div style={styles.componentRight}>
                    <div style={styles.componentPrice}>{c.price ? `${c.price} €` : "N/A"}</div>
                    <div style={{ ...styles.badge, background: isSelected ? "#3498db" : "#ddd", color: isSelected ? "white" : "#666" }} onClick={() => toggle(c)}>
                      {isSelected ? "✓ Ajouté" : "+ Ajouter"}
                    </div>
                    {c.partnerPrices?.length > 0 && (
                      <div style={styles.btnCompare} onClick={() => setDetailComp(detailComp?._id === c._id ? null : c)}>
                        {detailComp?._id === c._id ? "▲ Fermer" : "🔍 Comparer"}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Récap */}
          <div style={styles.recap}>
            <h3>🛒 Ma configuration</h3>
            {selected.length === 0 && <p style={{ color: "#999", fontSize: "14px" }}>Aucun composant sélectionné</p>}
            {selected.map((c) => (
              <div key={c._id} style={styles.recapItem}>
                <span style={{ fontSize: "13px" }}>{c.name}</span>
                <span style={{ fontWeight: "bold" }}>{c.price ? `${c.price} €` : "-"}</span>
              </div>
            ))}
            <div style={styles.totalLine}>
              <span>Total</span>
              <span style={styles.totalPrice}>{total} €</span>
            </div>
            <input style={styles.input} placeholder="Nom de la configuration" value={configName} onChange={(e) => setConfigName(e.target.value)} />
            <button style={styles.btnSave} onClick={handleSave}>💾 Sauvegarder</button>
          </div>
        </div>

        {/* Panel comparaison prix partenaires */}
        {detailComp && (
          <div style={styles.partnerPanel}>
            <div style={styles.partnerPanelHeader}>
              <h3 style={{ margin: 0 }}>🛒 Prix partenaires — {detailComp.name}</h3>
              <button style={styles.btnClose} onClick={() => setDetailComp(null)}>✕</button>
            </div>
            <div style={styles.partnerList}>
              {detailComp.partnerPrices
                .sort((a, b) => a.price - b.price)
                .map((pp, i) => (
                  <div key={i} style={{ ...styles.partnerRow, background: i === 0 ? "#e8f8f0" : "white" }}>
                    <div>
                      <strong>{pp.partner?.name || "Partenaire"}</strong>
                      {i === 0 && <span style={styles.bestDeal}>🏆 Meilleur prix</span>}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <span style={styles.partnerPrice}>{pp.price} €</span>
                      {pp.url && (
                        <a href={pp.url} target="_blank" rel="noreferrer" style={styles.btnBuy}>
                          Acheter →
                        </a>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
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
  btnNav: { padding: "7px 14px", background: "#3498db", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "13px" },
  btnLogout: { padding: "7px 14px", background: "#e74c3c", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "13px" },
  container: { maxWidth: "1200px", margin: "0 auto", padding: "30px 20px" },
  success: { background: "#d4edda", color: "#155724", padding: "12px", borderRadius: "8px", marginBottom: "20px" },
  catBar: { display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "20px" },
  catBtn: { padding: "8px 16px", border: "none", borderRadius: "20px", cursor: "pointer", fontSize: "14px" },
  layout: { display: "grid", gridTemplateColumns: "1fr 320px", gap: "20px" },
  componentList: { display: "flex", flexDirection: "column", gap: "12px" },
  componentCard: { background: "white", borderRadius: "10px", padding: "15px 20px", display: "flex", justifyContent: "space-between", alignItems: "flex-start", boxShadow: "0 2px 8px rgba(0,0,0,0.07)" },
  componentInfo: { flex: 1, cursor: "pointer" },
  componentName: { fontWeight: "bold", fontSize: "15px", marginBottom: "4px" },
  componentMeta: { color: "#7f8c8d", fontSize: "13px", marginBottom: "4px" },
  componentDesc: { color: "#999", fontSize: "12px", marginBottom: "4px" },
  partnerSummary: { fontSize: "12px", color: "#27ae60", marginTop: "4px" },
  componentRight: { textAlign: "right", marginLeft: "20px", display: "flex", flexDirection: "column", gap: "6px", alignItems: "flex-end" },
  componentPrice: { fontWeight: "bold", color: "#2c3e50", fontSize: "16px" },
  badge: { padding: "4px 10px", borderRadius: "12px", fontSize: "12px", fontWeight: "bold", cursor: "pointer" },
  btnCompare: { padding: "4px 10px", borderRadius: "12px", fontSize: "12px", background: "#f0f0f0", cursor: "pointer", color: "#555" },
  recap: { background: "white", borderRadius: "10px", padding: "20px", boxShadow: "0 2px 8px rgba(0,0,0,0.07)", height: "fit-content", position: "sticky", top: "20px" },
  recapItem: { display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #eee" },
  totalLine: { display: "flex", justifyContent: "space-between", padding: "12px 0", marginTop: "8px" },
  totalPrice: { fontSize: "20px", fontWeight: "bold", color: "#3498db" },
  input: { width: "100%", padding: "10px", border: "1px solid #ddd", borderRadius: "8px", fontSize: "14px", marginTop: "15px", boxSizing: "border-box" },
  btnSave: { width: "100%", padding: "12px", background: "#2ecc71", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontSize: "15px", marginTop: "10px", fontWeight: "bold" },
  partnerPanel: { background: "white", borderRadius: "10px", padding: "20px", marginTop: "20px", boxShadow: "0 2px 8px rgba(0,0,0,0.07)" },
  partnerPanelHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px" },
  btnClose: { background: "none", border: "none", fontSize: "18px", cursor: "pointer", color: "#999" },
  partnerList: { display: "flex", flexDirection: "column", gap: "10px" },
  partnerRow: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 15px", borderRadius: "8px", border: "1px solid #eee" },
  bestDeal: { background: "#2ecc71", color: "white", fontSize: "11px", padding: "2px 8px", borderRadius: "10px", marginLeft: "8px" },
  partnerPrice: { fontSize: "18px", fontWeight: "bold", color: "#2c3e50" },
  btnBuy: { padding: "7px 14px", background: "#3498db", color: "white", borderRadius: "6px", textDecoration: "none", fontSize: "13px" },
};