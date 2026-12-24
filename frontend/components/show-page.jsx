import React, { useEffect, useState } from "react";
import { useLocation } from "react-router";
import FM from "../common.jsx";

// Wraps a details page. The server already checked that the record exists
// (AppController#show); if it doesn't, show the "... not found." message instead.
//
// backLink: { entity, href, text } adds the link below the page. href gets the
// entity from the API's JSON (GET /api/<pathname>) and returns the link's URL.
export default function ShowPage({ notFound, backLink, children }) {
  const { pathname } = useLocation();
  if (FM.recordMissingAt === pathname) {
    return notFound;
  }
  return (
    <>
      {children}
      {backLink && <BackLink {...backLink} />}
    </>
  );
}

function BackLink({ entity, href, text }) {
  const [record, setRecord] = useState(null);

  useEffect(() => {
    fetch(`/api${window.location.pathname}`, {
      headers: { Accept: "application/json" },
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((json) => setRecord(json && json[entity]));
  }, [entity]);

  if (!record) {
    return null;
  }
  return (
    <a className="standard-link" href={href(record)}>
      {text}
    </a>
  );
}
