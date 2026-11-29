import { Route, Routes } from "react-router";
import AppLayout from "layouts/AppLayout";
import App from "modules/App";
import NotFound from "modules/NotFound";
import Showcase from "modules/Showcase";

// "/" — taqdimot (chapda tavsif, o'ngda telefon mockup); "/app" — ilovaning o'zi.
export default function Router() {
  return (
    <Routes>
      <Route path="/" element={<Showcase />} />
      <Route path="/app" element={<AppLayout><App /></AppLayout>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
