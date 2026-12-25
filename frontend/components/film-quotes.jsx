import React, { useRef, useState } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import {
  restrictToParentElement,
  restrictToVerticalAxis,
} from "@dnd-kit/modifiers";
import { CSS } from "@dnd-kit/utilities";
import { sortArrayOfObjects } from "handy-components";
import FM from "../common.jsx";

// A film's quotes, sorted by `order`. Click a quote to open it. With more than one,
// reorder them by dragging their handles (or with the keyboard: focus a handle,
// Space, arrow keys, Space). `onReorder` gets the quotes in their new order, each
// with `order` set to its new index; the list shows that order until `quotes`
// changes.
export default function FilmQuotes({ quotes, onReorder }) {
  // the order after a drop, shown until the parent passes new quotes
  const [reordered, setReordered] = useState(null);
  const [previousQuotes, setPreviousQuotes] = useState(quotes);
  if (quotes !== previousQuotes) {
    setPreviousQuotes(quotes);
    setReordered(null);
  }
  const sortedQuotes = reordered || sortArrayOfObjects(quotes, "order");
  const reorderable = sortedQuotes.length > 1;

  // Releasing a drag over the quote that was picked up fires a click on it, which
  // would open it. This is set while dragging and until that click has passed.
  const dragging = useRef(false);

  const sensors = useSensors(
    // starts on press, so the quote highlights and the cursor changes straight away
    // (only the handle starts a drag, so clicks elsewhere aren't affected)
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const dragStart = () => {
    dragging.current = true;
    // the grabbing cursor everywhere, not only over the handle
    document.body.classList.add("dragging-quote");
  };

  const stopDragging = () => {
    document.body.classList.remove("dragging-quote");
    setTimeout(() => {
      dragging.current = false;
    });
  };

  const dragEnd = ({ active, over }) => {
    stopDragging();
    if (!over || active.id === over.id) return;
    const newQuotes = arrayMove(
      sortedQuotes,
      sortedQuotes.findIndex((quote) => quote.id === active.id),
      sortedQuotes.findIndex((quote) => quote.id === over.id),
    ).map((quote, order) => ({ ...quote, order }));
    setReordered(newQuotes);
    onReorder(newQuotes);
  };

  const openQuote = (quote) => {
    if (!dragging.current) {
      window.location = `/quotes/${quote.id}`;
    }
  };

  return (
    <>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        modifiers={[restrictToVerticalAxis, restrictToParentElement]}
        onDragStart={dragStart}
        onDragEnd={dragEnd}
        onDragCancel={stopDragging}
        accessibility={{ container: document.body }}
      >
        <SortableContext
          items={sortedQuotes.map((quote) => quote.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="quotes">
            {sortedQuotes.map((quote) => (
              <Quote
                key={quote.id}
                quote={quote}
                reorderable={reorderable}
                onClick={() => openQuote(quote)}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
      <style jsx>{`
        .quotes {
          display: flex;
          flex-direction: column;
          gap: 20px;
          padding: 20px 0;
        }
        :global(body.dragging-quote),
        :global(body.dragging-quote *) {
          cursor: grabbing !important;
        }
      `}</style>
    </>
  );
}

function Quote({ quote, reorderable, onClick }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: quote.id, disabled: !reorderable });

  const source = [quote.author, quote.publication].filter(Boolean).join(", ");

  return (
    <>
      <div
        ref={setNodeRef}
        className={isDragging ? "quote dragging" : "quote"}
        style={{ transform: CSS.Translate.toString(transform), transition }}
        onClick={onClick}
        data-id={quote.id}
      >
        <p>
          {FM.user.id === 1 ? <span>({quote.order})&nbsp;&nbsp;</span> : null}
          &quot;{quote.text}&quot;
        </p>
        <p>- {source}</p>
        {reorderable && (
          <div
            ref={setActivatorNodeRef}
            className="handle"
            aria-label={`Drag to reorder the quote from ${source || "this source"}`}
            onClick={(e) => e.stopPropagation()}
            {...attributes}
            {...listeners}
          ></div>
        )}
      </div>
      <style jsx>{`
        .quote {
          position: relative;
          border: solid 1px #e4e9ed;
          border-radius: 3px;
          padding: 15px;
          padding-right: 80px;
          background-color: white;
          cursor: pointer;
        }
        .quote.dragging {
          z-index: 1;
          background-color: #ced8f6;
        }
        p {
          font-family: "TeachableSans-Medium";
        }
        p:first-of-type {
          margin-bottom: 10px;
        }
        .handle {
          display: inline-block;
          position: absolute;
          top: calc(50% - 8px);
          right: 30px;
          background-position: 50%;
          background-size: 17px;
          background-repeat: no-repeat;
          width: 17px;
          height: 17px;
          cursor: grab;
          touch-action: none;
        }
        .quote.dragging .handle {
          cursor: grabbing;
        }
      `}</style>
    </>
  );
}
