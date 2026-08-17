import { Route, Routes } from "react-router-dom";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";

import Layout from "./components/Layout";
import ScrollManager from "./components/ScrollManager";
import Home from "./pages/Home";
import CaseStudies from "./pages/CaseStudies";
import ThankYou from "./pages/ThankYou";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import NotFound from "./pages/NotFound";

function App() {
  return (
    <>
      <ScrollManager />

      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="case-studies" element={<CaseStudies />} />
          <Route path="thank-you" element={<ThankYou />} />
          <Route path="privacy" element={<Privacy />} />
          <Route path="terms" element={<Terms />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>

      <Analytics />
      <SpeedInsights />
    </>
  );
}

export default App;
