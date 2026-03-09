import { useEffect, useState } from "react";
import api from "../api";
import Layout from "../components/Layout";

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [editId, setEditId] = useState(null);
  const [editName, setEditName] = useState("");

  const fetchCategories = async () => {
    const res = await api.get("/categories");
    setCategories(res.data);
  };

  useEffect(() => { fetchCategories(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    await api.post("/categories", { name });
    setName("");
    fetchCategories();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Supprimer cette catégorie ?")) return;
    await api.delete(`/categories/${id}`);
    fetchCategories();
  };

  const handleEdit = async (id) => {
    await api.put(`/categories/${id}`, { name: editName });
    setEditId(null);
    fetchCategories();
  };

  return (
    <Layout>
      <h1>📦 Catégories</h1>
      <form onSubmit={handleAdd} style={styles.form}>
        <input style={styles.input} value={name} onChange={(e) => setName(e.target.value)} placeholder="Nouvelle catégorie (ex: CPU)" required />
        <button style={styles.btnAdd} type="submit">+ Ajouter</button>
      </form>
      <table style={styles.table}>
        <thead><tr><th style={styles.th}>Nom</th><th style={styles.th}>Actions</th></tr></thead>
        <tbody>
          {categories.map((c) => (
            <tr key={c._id}>
              <td style={styles.td}>
                {editId === c._id
                  ? <input style={styles.input} value={editName} onChange={(e) => setEditName(e.target.value)} />
                  : c.name}
              </td>
              <td style={styles.td}>
                {editId === c._id ? (
                  <>
                    <button style={styles.btnSave} onClick={() => handleEdit(c._id)}>💾 Sauver</button>
                    <button style={styles.btnCancel} onClick={() => setEditId(null)}>Annuler</button>
                  </>
                ) : (
                  <>
                    <button style={styles.btnEdit} onClick={() => { setEditId(c._id); setEditName(c.name); }}>✏️ Modifier</button>
                    <button style={styles.btnDelete} onClick={() => handleDelete(c._id)}>🗑️ Supprimer</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Layout>
  );
}

const styles = {
  form: { display: "flex", gap: "10px", marginBottom: "20px" },
  input: { padding: "10px", border: "1px solid #ddd", borderRadius: "8px", fontSize: "14px", flex: 1 },
  table: { width: "100%", borderCollapse: "collapse", background: "white", borderRadius: "10px", overflow: "hidden", boxShadow: "0 2px 10px rgba(0,0,0,0.08)" },
  th: { background: "#2c3e50", color: "white", padding: "12px 16px", textAlign: "left" },
  td: { padding: "12px 16px", borderBottom: "1px solid #eee" },
  btnAdd: { padding: "10px 20px", background: "#2ecc71", color: "white", border: "none", borderRadius: "8px", cursor: "pointer" },
  btnEdit: { padding: "6px 12px", background: "#f39c12", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", marginRight: "8px" },
  btnDelete: { padding: "6px 12px", background: "#e74c3c", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" },
  btnSave: { padding: "6px 12px", background: "#2ecc71", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", marginRight: "8px" },
  btnCancel: { padding: "6px 12px", background: "#95a5a6", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" },
};