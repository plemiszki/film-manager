import React, { useEffect, useState } from "react";
import { useOutletContext } from "react-router";
import {
  sendRequest,
  Button,
  Spinner,
  GrayedOut,
  Table,
} from "handy-components";

// Films due for auto-renewal, with buttons to renew them one at a time or all at
// once. Only for users with auto-renew approval (see routes.jsx).
export default function Renewals() {
  // tells the layout whether to show the "films due" icon next to the menu link
  const { setFilmsDue } = useOutletContext();
  const [films, setFilms] = useState([]);
  const [spinner, setSpinner] = useState(true);

  // each endpoint responds with the films still due
  const request = (url) => {
    setSpinner(true);
    sendRequest(url).then((response) => {
      const { films } = response;
      setFilms(films);
      setFilmsDue(films.length > 0);
      setSpinner(false);
    });
  };

  useEffect(() => {
    request("/api/films/auto_renew");
  }, []);

  return (
    <div className="handy-component">
      <h1>Renewals</h1>
      {films.length > 0 && (
        <Button
          float
          text="Renew All"
          disabled={spinner}
          onClick={() => request("/api/films/auto_renew/all")}
        />
      )}
      <div className="white-box">
        {!spinner && films.length === 0 ? (
          <p className="none-due">No films are due for renewal.</p>
        ) : (
          <Table
            test="auto-renew-films"
            urlPrefix="films"
            columns={[
              { name: "title" },
              { name: "endDate", date: true, width: 150 },
              {
                name: "autoRenewDaysNotice",
                header: "Days Notice",
                width: 150,
              },
              { name: "autoRenewTerm", header: "Renewal Term", width: 150 },
              {
                isButton: true,
                buttonText: "Renew",
                bold: true,
                sortable: false,
                width: 100,
                clickButton: (film) => {
                  if (!spinner) {
                    request(`/api/films/auto_renew/${film.id}`);
                  }
                },
              },
            ]}
            rows={films}
          />
        )}
        <GrayedOut visible={spinner} />
        <Spinner visible={spinner} />
      </div>
      <style jsx>{`
        .none-due {
          font-size: 14px;
          text-align: center;
          margin: 0;
        }
      `}</style>
    </div>
  );
}
