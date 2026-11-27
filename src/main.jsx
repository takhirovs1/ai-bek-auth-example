import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { QueryClientProvider } from "@tanstack/react-query";
import queryClient from "api/queryClient";
import { Provider } from "components/ui/provider";
import Router from "router";
import { isEmbedded } from "utils";
import "scss/main.scss";

if (isEmbedded()) document.documentElement.classList.add("embedded");
document.addEventListener("visibilitychange", () =>
  document.documentElement.classList.toggle("paused", document.hidden)
);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <Provider>
        <BrowserRouter>
          <Router />
        </BrowserRouter>
      </Provider>
    </QueryClientProvider>
  </StrictMode>
);
