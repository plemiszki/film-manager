import React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

// One film in an In Theaters section. With more than one film in the section it can
// be dragged by its handle (see InTheatersSection in in-theaters.jsx).
export default function InTheatersIndexItem({
  film,
  renderHandle,
  clickXButton,
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: film.id, disabled: !renderHandle });

  return (
    <>
      <tr
        ref={setNodeRef}
        className={isDragging ? "dragging" : undefined}
        style={{ transform: CSS.Translate.toString(transform), transition }}
        data-test-film={film.film}
      >
        <td className="indent">
          <div>{film.film}</div>
          {renderHandle && (
            <img
              ref={setActivatorNodeRef}
              className="handle"
              src={Images.handle}
              alt={`Drag to reorder ${film.film}`}
              {...attributes}
              {...listeners}
            />
          )}
          <div
            className="x-gray-circle"
            onClick={clickXButton}
            data-id={film.id}
          ></div>
        </td>
      </tr>
      <style jsx>{`
        tr {
          position: relative;
        }
        tr.dragging {
          z-index: 1;
          background-color: #ced8f6;
        }
        td {
          position: relative;
          padding-top: 10px;
          padding-left: 10px;
          padding-bottom: 10px;
        }
        .indent {
          color: #5f5f5f;
        }
        .handle {
          position: absolute;
          top: 12px;
          right: 50px;
          cursor: grab;
          touch-action: none;
        }
        tr.dragging .handle {
          cursor: grabbing;
        }
        .x-gray-circle {
          display: inline-block;
          position: absolute;
          right: 0;
          top: 10px;
          margin-right: 10px;
          background-size: contain;
          width: 17px;
          height: 17px;
          cursor: pointer;
        }
      `}</style>
    </>
  );
}
