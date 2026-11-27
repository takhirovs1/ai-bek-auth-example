import { Navigate, Route, Routes } from "react-router";
import AppLayout from "layouts/AppLayout";
import NotFound from "modules/NotFound";
import Onboard from "modules/Onboard";
import Showcase from "modules/Showcase";

// "/" — taqdimot (chapda tavsif, o'ngda telefon mockup); "/app" — ilovaning o'zi (mockup iframe'i yoki telefonda to'liq ekran).
export default function Router() {
  return (
    <Routes>
      <Route path="/" element={<Showcase />} />
      <Route
        path="/app"
        element={
          <AppLayout>
            <Onboard />
          </AppLayout>
        }
      />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
