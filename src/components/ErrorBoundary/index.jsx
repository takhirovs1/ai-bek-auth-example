import { Component } from "react";

// Ekran xatoga uchrasa oq ekran o'rniga tushunarli xabar va "Qayta yuklash" tugmasi.
// Yangi deploy'dan keyin eski fayl topilmasa (chunk xatosi) — sahifa bir marta o'zi yangilanadi.
export default class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error) {
    const chunk = /Loading chunk|dynamically imported module|Importing a module script failed/i.test(String(error?.message));
    if (chunk && !sessionStorage.getItem("aibek_reloaded")) {
      sessionStorage.setItem("aibek_reloaded", "1");
      window.location.reload();
    }
    console.error(error);
  }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div style={{ height: "100%", display: "grid", placeItems: "center", padding: 32, textAlign: "center", fontFamily: "-apple-system, system-ui, sans-serif" }}>
        <div>
          <div style={{ fontSize: 40 }}>😕</div>
          <div style={{ fontSize: 18, fontWeight: 700, margin: "12px 0 6px" }}>Nimadir xato ketdi</div>
          <div style={{ fontSize: 14, opacity: 0.6, marginBottom: 16 }}>Sahifani qayta yuklab ko'ring</div>
          <button type="button" onClick={() => { this.setState({ error: null }); window.location.href = "/app"; }}
            style={{ padding: "12px 22px", borderRadius: 999, border: 0, background: "#0A0A0B", color: "#fff", fontWeight: 700, cursor: "pointer" }}>
            Qayta yuklash
          </button>
        </div>
      </div>
    );
  }
}
