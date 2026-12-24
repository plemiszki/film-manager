import React from "react";
import { createRoot } from "react-dom/client";
import ReactModal from "react-modal";
import { BrowserRouter } from "react-router";
import FM from "../common.jsx";
import AppRoutes, { PublicRoutes } from "../routes.jsx";

// Rails serves the same page for every URL; React Router renders the page itself.
document.addEventListener("DOMContentLoaded", () => {
  FM.initialize();
  ReactModal.setAppElement(document.body);
  const signedIn = document.querySelector("meta.current-user") !== null;
  createRoot(document.getElementById("app")).render(
    <BrowserRouter>{signedIn ? <AppRoutes /> : <PublicRoutes />}</BrowserRouter>,
  );
});
