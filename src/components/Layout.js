import Navbar from "./Navbar";

export default function Layout({ children }) {
  return (
    <div>
      <Navbar />
      <div style={{ padding: "30px", maxWidth: "1200px", margin: "0 auto" }}>
        {children}
      </div>
    </div>
  );
}