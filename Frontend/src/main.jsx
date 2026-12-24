import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import "./index.css";
import App from "./App.jsx";
import ErrorBoundary from "./components/ErrorBoundary";

// Mirrors vite's `base` so routing works whether the app is served from the
// domain root or from a sub-path.
const basename = import.meta.env.BASE_URL.replace(/\/$/, "");

const root = document.getElementById("root");
const app = (
  <React.StrictMode>
    <ErrorBoundary>
      <BrowserRouter basename={basename || "/"}>
        <App />
      </BrowserRouter>
    </ErrorBoundary>
  </React.StrictMode>
);

// The build puts each page's HTML in the root. The dev server leaves it empty.
if (root.hasChildNodes()) ReactDOM.hydrateRoot(root, app);
else ReactDOM.createRoot(root).render(app);
