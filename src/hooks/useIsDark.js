import { useEffect, useState } from "react";

// `dark` klassi <html> da (provider.jsx dagi ThemeSync qo'yadi) — tizim rejimini ham hisobga oladi.
export default function useIsDark() {
  const get = () => document.documentElement.classList.contains("dark");
  const [dark, setDark] = useState(get);
  useEffect(() => {
    const mo = new MutationObserver(() => setDark(get()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, []);
  return dark;
}
