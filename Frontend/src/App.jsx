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
import Record from "./pages/Record";
import Capper from "./pages/Capper";
import Props from "./pages/Props";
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
          <Route path="record" element={<Record />} />
          <Route path="runaans" element={<Capper key="runaans" id="runaans" />} />
          <Route path="gamba" element={<Capper key="gamba" id="gamba" />} />
          <Route path="free-player-props-discord" element={<Props />} />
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
