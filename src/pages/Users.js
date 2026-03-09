import { useEffect, useState } from "react";
import api from "../api";
import Layout from "../components/Layout";

const empty = { name: "", email: "", password: "", role: "user" };

export default function Users() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const fetchUsers = async () => {
    const res = await api.get("/users");
    setUsers(res.data);
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await api.put(`/users/${editId}`, { name: form.name, email: form.email, role: form.role });
      } else {
        await api.post("/auth/register", form);
      }
      setForm(empty);
      setEditId(null);
      setShowForm(false);
      fetchUsers();
    } catch (err) {
      alert("Erreur : " + (err.response?.data?.message || "Une erreur est survenue"));
    }
  };

  const handleEdit = (u) => {
    setEditId(u._id);
    setForm({ name: u.name, email: u.email, password: "", role: u.role });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Supprimer cet utilisateur ?")) return;
    await api.delete(`/users/${id}`);
    fetchUsers();
  };

  const filtered = users.filter(
    (u) => u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout>
      <div style={styles.topBar}>
        <h1 style={{ margin: 0 }}>👥 Utilisateurs</h1>
        <button style={styles.btnAdd} onClick={() => { setForm(empty); setEditId(null); setShowForm(!showForm); }}>
          {showForm ? "✕ Fermer" : "+ Ajouter un utilisateur"}
        </button>
      </div>

      {/* Formulaire */}
      {showForm && (
        <div style={styles.formCard}>
          <h3>{editId ? "✏️ Modifier l'utilisateur" : "➕ Nouvel utilisateur"}</h3>
          <form onSubmit={handleSubmit} style={styles.grid2}>
            <input style={styles.input} placeholder="Nom *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <input style={styles.input} placeholder="Email *" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            {!editId && (
              <input style={styles.input} placeholder="Mot de passe *" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
            )}
            <select style={styles.input} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="user">user</option>
              <option value="admin">admin</option>
            </select>
            <div style={{ gridColumn: "span 2", display: "flex", gap: "10px" }}>
              <button style={styles.btnSave} type="submit">{editId ? "💾 Sauvegarder" : "➕ Créer"}</button>
              <button style={styles.btnCancel} type="button" onClick={() => { setShowForm(false); setEditId(null); setForm(empty); }}>Annuler</button>
            </div>
          </form>
        </div>
      )}

      {/* Recherche */}
      <input style={styles.search} placeholder="🔍 Rechercher par nom ou email..." value={search} onChange={(e) => setSearch(e.target.value)} />

      {/* Table */}
      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>Nom</th>
            <th style={styles.th}>Email</th>
            <th style={styles.th}>Rôle</th>
            <th style={styles.th}>Créé le</th>
            <th style={styles.th}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((u) => (
            <tr key={u._id}>
              <td style={styles.td}>{u.name}</td>
              <td style={styles.td}>{u.email}</td>
              <td style={styles.td}>
                <span style={{ ...styles.badge, background: u.role === "admin" ? "#e74c3c" : "#3498db" }}>
                  {u.role}
                </span>
              </td>
              <td style={styles.td}>{new Date(u.createdAt).toLocaleDateString("fr-FR")}</td>
              <td style={styles.td}>
                <button style={styles.btnEdit} onClick={() => handleEdit(u)}>✏️ Modifier</button>
                <button style={styles.btnDelete} onClick={() => handleDelete(u._id)}>🗑️</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Layout>
  );
}

const styles = {
  topBar: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" },
  formCard: { background: "white", padding: "20px", borderRadius: "10px", marginBottom: "20px", boxShadow: "0 2px 10px rgba(0,0,0,0.08)" },
  grid2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" },
  search: { width: "100%", padding: "12px", border: "1px solid #ddd", borderRadius: "8px", fontSize: "14px", marginBottom: "20px", boxSizing: "border-box" },
  input: { padding: "10px", border: "1px solid #ddd", borderRadius: "8px", fontSize: "14px", width: "100%", boxSizing: "border-box" },
  table: { width: "100%", borderCollapse: "collapse", background: "white", borderRadius: "10px", overflow: "hidden", boxShadow: "0 2px 10px rgba(0,0,0,0.08)" },
  th: { background: "#2c3e50", color: "white", padding: "12px 16px", textAlign: "left" },
  td: { padding: "12px 16px", borderBottom: "1px solid #eee" },
  badge: { color: "white", padding: "3px 10px", borderRadius: "12px", fontSize: "12px", fontWeight: "bold" },
  btnAdd: { padding: "10px 20px", background: "#2ecc71", color: "white", border: "none", borderRadius: "8px", cursor: "pointer" },
  btnSave: { padding: "10px 20px", background: "#2ecc71", color: "white", border: "none", borderRadius: "8px", cursor: "pointer" },
  btnCancel: { padding: "10px 20px", background: "#95a5a6", color: "white", border: "none", borderRadius: "8px", cursor: "pointer" },
  btnEdit: { padding: "6px 12px", background: "#f39c12", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", marginRight: "6px" },
  btnDelete: { padding: "6px 10px", background: "#e74c3c", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" },
};