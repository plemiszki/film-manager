import React, { useState } from "react";
import { Button } from "handy-components";

// The feature films index's filter (a DebouncedSearchIndex child, shown in its
// filter modal): films with all of the checked alternate lengths, audio tracks and
// subtitles. DebouncedSearchIndex passes the lists (from the films API's response),
// the applied `values` ({ alternateLengths: [...], ... }) and `onClose`. The checked
// boxes are local state, started from `values`; Update Filter passes them to `onClose`,
// which applies them to the index. Nothing is filtered by them yet.
const LISTS = [
  { header: "Alternate Lengths", key: "alternateLengths" },
  { header: "Alternate Audio Tracks", key: "alternateAudios" },
  { header: "Alternate Subtitles", key: "alternateSubs" },
];

export default function FilmsFilter(props) {
  const { onClose } = props;
  const [values, setValues] = useState(props.values || {});

  const toggle = (key, value) => {
    const checked = values[key] || [];
    setValues({
      ...values,
      [key]: checked.includes(value)
        ? checked.filter((v) => v !== value)
        : [...checked, value],
    });
  };

  return (
    <>
      <div className="handy-component admin-modal">
        <div className="row">
          {LISTS.map(({ header, key }) => (
            <div key={key} className="col-xs-4">
              <h2>{header}</h2>
              <div className="checkbox-list">
                {(props[key] || []).map((value) => {
                  const id = `${key}-${value}`;
                  return (
                    <div key={value} className="checkbox-container">
                      <input
                        id={id}
                        type="checkbox"
                        checked={(values[key] || []).includes(value)}
                        onChange={() => toggle(key, value)}
                      />
                      <label htmlFor={id}>{value}</label>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        <div className="row text-center">
          <Button text="Update Filter" onClick={() => onClose(values)} />
        </div>
      </div>
      <style jsx>{`
        .admin-modal {
          padding: 30px;
          background-color: white;
        }
        .checkbox-list {
          border: 1px solid #e4e9ed;
          border-radius: 3px;
          height: 253px;
          margin-bottom: 30px;
          overflow-y: scroll;
        }
        label {
          font-family: "TeachableSans-SemiBold";
          color: black;
          margin-right: 10px;
          margin-left: 20px;
        }
        [type="checkbox"] {
          margin-right: 10px;
          margin-left: 20px;
          margin-bottom: 15px;
        }
        .checkbox-container:first-of-type [type="checkbox"] {
          margin-top: 20px;
        }
        .checkbox-container:last-of-type [type="checkbox"] {
          margin-bottom: 20px;
        }
      `}</style>
    </>
  );
}
