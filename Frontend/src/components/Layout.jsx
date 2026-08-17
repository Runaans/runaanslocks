import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import StickyMobileCta from "./StickyMobileCta";

const Layout = () => (
  <div className="flex min-h-screen flex-col bg-surface-0">
    <a href="#main" className="skip-link btn btn-md btn-primary">
      Skip to content
    </a>

    <Navbar />

    <main id="main" className="flex-1">
      <Outlet />
    </main>

    {/* Clears the sticky mobile call-to-action bar */}
    <div aria-hidden="true" className="h-20 lg:hidden" />

    <Footer />
    <StickyMobileCta />
  </div>
);

export default Layout;
