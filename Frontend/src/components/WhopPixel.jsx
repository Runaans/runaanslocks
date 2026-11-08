import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

/**
 * Sends a Whop Pixel page view on client-side route changes. The snippet in
 * index.html already tracks the first page load, so the initial render is
 * skipped here to avoid counting it twice.
 */
const WhopPixel = () => {
  const { pathname } = useLocation();
  const firstLoad = useRef(true);

  useEffect(() => {
    if (firstLoad.current) {
      firstLoad.current = false;
      return;
    }
    window.whop?.track("page");
  }, [pathname]);

  return null;
};

export default WhopPixel;
