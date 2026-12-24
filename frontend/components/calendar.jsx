import React, { useEffect, useState } from "react";
import { MONTHS, sendRequest, GrayedOut, Spinner } from "handy-components";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";

// [key in the API response, column header, data-test, bubbles start gray]
const CHANNELS = [
  ["theatricalReleases", "Theatrical", "theatrical", false],
  ["dvdReleases", "DVD", "dvd", true],
  ["tvodReleases", "TVOD/EST", "tvod", false],
  ["fmPlusReleases", "FM+", "fm-plus", true],
];

// one release: the day of the month (the row gives the month), then the title
const Release = ({ release, signedIn }) => (
  <div className={release.tentative ? "release tentative" : "release"}>
    <span className="day">{release.day}</span>
    <span className="title">
      {/* signed-out visitors (the public calendar) can't open film pages */}
      {signedIn ? (
        <a href={`/films/${release.filmId}`} target="_blank" rel="noreferrer">
          {release.title}
        </a>
      ) : (
        release.title
      )}
      {release.tentative && <span className="badge">Tentative</span>}
    </span>
    <style jsx>{`
      .release {
        display: flex;
        gap: 8px;
        padding: 4px 8px;
        border-radius: 6px;
        /* alternating; the column sets which color comes first */
        background: var(--bubble-odd);
        line-height: 1.4;
      }
      .release:nth-of-type(even) {
        background: var(--bubble-even);
      }
      .release:not(:last-of-type) {
        margin-bottom: 4px;
      }
      .day {
        flex-shrink: 0;
        width: 20px;
        text-align: right;
        font-variant-numeric: tabular-nums;
        color: rgba(0, 0, 0, 0.45);
      }
      .title {
        min-width: 0;
        color: rgba(0, 0, 0, 0.85);
      }
      .title a {
        color: inherit;
      }
      .title a:hover {
        text-decoration: underline;
      }
      .badge {
        display: inline-block;
        margin-left: 6px;
        padding: 1px 7px;
        border-radius: 10px;
        background: #fdf0d5;
        color: #9a6700;
        font-family: "TeachableSans-SemiBold";
        font-size: 10px;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        vertical-align: 1px;
      }
    `}</style>
  </div>
);

// Release dates by month for one year, in a column per channel. Public: also
// shown to signed-out visitors, without the admin layout.
export default function Calendar() {
  const signedIn = !!document.querySelector("meta.current-user");
  const [year, setYear] = useState(new Date().getFullYear());
  const [months, setMonths] = useState([]);
  const [spinner, setSpinner] = useState(true);

  useEffect(() => {
    setSpinner(true);
    sendRequest("/api/calendar", { data: { year } }).then((response) => {
      setMonths(response.months);
      setSpinner(false);
    });
  }, [year]);

  return (
    <div className="calendar">
      <div className="handy-component">
        <div className="header">
          <h1>Calendar</h1>
          <div className="year-switcher">
            <button
              type="button"
              aria-label="Previous year"
              title="Previous year"
              disabled={spinner}
              onClick={() => setYear(year - 1)}
            >
              <ChevronLeftIcon sx={{ fontSize: 22, display: "block" }} />
            </button>
            <span className="year">{year}</span>
            <button
              type="button"
              aria-label="Next year"
              title="Next year"
              disabled={spinner}
              onClick={() => setYear(year + 1)}
            >
              <ChevronRightIcon sx={{ fontSize: 22, display: "block" }} />
            </button>
          </div>
        </div>
        <div className="white-box">
          <table>
            <thead>
              <tr>
                <th className="month"></th>
                {CHANNELS.map(([key, header]) => (
                  <th key={key}>{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {months.map((month, index) => (
                <tr key={index}>
                  <td className="month">
                    {/* stays in view while the month's rows scroll by */}
                    <span>{MONTHS[index].slice(0, 3)}</span>
                  </td>
                  {CHANNELS.map(([key, , test, grayFirst]) => (
                    <td
                      key={key}
                      data-test={test}
                      className={grayFirst ? "gray-first" : undefined}
                    >
                      {month[key].map((release, i) => (
                        <Release
                          key={i}
                          release={release}
                          signedIn={signedIn}
                        />
                      ))}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <GrayedOut visible={spinner} />
          <Spinner visible={spinner} />
        </div>
      </div>
      <style jsx>{`
        .header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 20px;
        }
        .header h1 {
          margin: 0;
        }
        .year-switcher {
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .year {
          min-width: 44px;
          text-align: center;
          font-family: "TeachableSans-SemiBold";
          font-size: 16px;
          color: rgba(0, 0, 0, 0.9);
          font-variant-numeric: tabular-nums;
        }
        .year-switcher button {
          padding: 3px;
          border: none;
          border-radius: 4px;
          background: transparent;
          color: rgba(0, 0, 0, 0.9);
          cursor: pointer;
        }
        .year-switcher button:hover:not(:disabled) {
          background: rgba(0, 0, 0, 0.06);
        }
        .year-switcher button:disabled {
          color: rgba(0, 0, 0, 0.3);
          cursor: default;
        }
        table {
          width: 100%;
          table-layout: fixed;
          /* not collapse: collapsed borders belong to the table, so the header's
             bottom border wouldn't move with it when it sticks */
          border-collapse: separate;
          border-spacing: 0;
          font-size: 13px;
        }
        th {
          position: sticky;
          top: 0;
          z-index: 1;
          background: white;
          padding: 10px 12px;
          border-bottom: 1px solid rgba(0, 0, 0, 0.2);
          text-align: left;
          font-family: "TeachableSans-SemiBold";
          font-size: 11px;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: rgba(0, 0, 0, 0.5);
        }
        th.month {
          width: 70px;
        }
        td {
          padding: 14px 12px;
          border-bottom: 1px solid rgba(0, 0, 0, 0.08);
          vertical-align: top;
          text-align: left;
        }
        tbody tr:last-of-type td {
          border-bottom: none;
        }
        td.month {
          font-family: "TeachableSans-SemiBold";
          font-size: 12px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: rgba(0, 0, 0, 0.9);
        }
        /* above the sticky header (z-index 1) */
        .white-box :global(.grayed-out),
        .white-box :global(.spinner) {
          z-index: 2;
        }
        td {
          /* blue: a light tint of the highlighted menu item's color */
          --bubble-blue: color-mix(in srgb, var(--highlight-color) 10%, white);
          --bubble-gray: rgba(0, 0, 0, 0.05);
          --bubble-odd: var(--bubble-blue);
          --bubble-even: var(--bubble-gray);
        }
        td.gray-first {
          --bubble-odd: var(--bubble-gray);
          --bubble-even: var(--bubble-blue);
        }
        td.month span {
          display: block;
          position: sticky;
          top: 50px; /* below the sticky header */
        }
      `}</style>
    </div>
  );
}
