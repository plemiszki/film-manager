import React, { useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";

// Shows a page Rails rendered itself (the layout puts it in a hidden #server-page)
// inside the React layout. mountId/component: a React component to mount into an
// element of that page, as the old entrypoint did.
export default function ServerRenderedPage({ mountId, component }) {
  const container = useRef(null);

  useEffect(() => {
    const serverPage = document.getElementById("server-page");
    if (!serverPage.hasChildNodes()) {
      // reached without a page load (e.g. the Back button), so there is nothing
      // from the server to show: load it
      window.location.reload();
      return undefined;
    }
    container.current.append(...serverPage.childNodes);
    const node = document.getElementById(mountId);
    const root = node && createRoot(node);
    if (root) {
      root.render(React.createElement(component));
    }
    return () => {
      // unmount after this render pass finishes, which React requires
      setTimeout(() => root && root.unmount());
    };
  }, [mountId, component]);

  return <div ref={container}></div>;
}
