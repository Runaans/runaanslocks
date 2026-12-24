import { Route, Routes } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";

import Layout from "./components/Layout";
import ScrollManager from "./components/ScrollManager";
import WhopPixel from "./components/WhopPixel";
import Home from "./pages/Home";
import ThankYou from "./pages/ThankYou";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import NotFound from "./pages/NotFound";

function App() {
  return (
    // Anyone who asks their device for less motion gets none of the sliding
    <MotionConfig reducedMotion="user">
      <ScrollManager />
      <WhopPixel />

      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="thank-you" element={<ThankYou />} />
          <Route path="privacy" element={<Privacy />} />
          <Route path="terms" element={<Terms />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>

      <Analytics />
      <SpeedInsights />
    </MotionConfig>
  );
}

export default App;
