import React from "react";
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
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import {
  restrictToParentElement,
  restrictToVerticalAxis,
} from "@dnd-kit/modifiers";
import InTheatersIndexItem from "./in-theaters-index-item.jsx";
import {
  Common,
  sendRequest,
  deleteEntity,
  createEntity,
  OutlineButton,
  Spinner,
  GrayedOut,
  ModalSelect,
} from "handy-components";

// The films in one section, reorderable by dragging their handles (or with the
// keyboard: focus a handle, Space, arrow keys, Space). Films stay in their section.
function InTheatersSection({ films, stateKey, clickXButton, updateFilms }) {
  const sensors = useSensors(
    // starts on press, so the row highlights and the cursor changes straight away
    // (only the handle starts a drag, so clicks elsewhere aren't affected)
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  // the grabbing cursor everywhere, not only over the handle, while dragging
  const dragStart = () => document.body.classList.add("dragging-film");
  const stopDragging = () => document.body.classList.remove("dragging-film");

  const dragEnd = ({ active, over }) => {
    stopDragging();
    if (!over || active.id === over.id) return;
    const reordered = arrayMove(
      films,
      films.findIndex((film) => film.id === active.id),
      films.findIndex((film) => film.id === over.id),
    ).map((film, order) => ({ ...film, order }));
    // show the new order straight away; the response then replaces it
    updateFilms({ [stateKey]: reordered });
    const newOrder = Object.fromEntries(
      reordered.map((film, order) => [order, film.id]),
    );
    sendRequest("/api/in_theaters/rearrange", {
      method: "POST",
      data: { new_order: newOrder },
    }).then((response) => {
      const { inTheaters, comingSoon, repertory } = response;
      updateFilms({ inTheaters, comingSoon, repertory });
    });
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[restrictToVerticalAxis, restrictToParentElement]}
      onDragStart={dragStart}
      onDragEnd={dragEnd}
      onDragCancel={stopDragging}
      // its screen-reader instructions and announcements are <div>s, which can't
      // go inside a <tbody>
      accessibility={{ container: document.body }}
    >
      <SortableContext
        items={films.map((film) => film.id)}
        strategy={verticalListSortingStrategy}
      >
        {films.map((film) => (
          <InTheatersIndexItem
            key={film.id}
            film={film}
            clickXButton={clickXButton}
            renderHandle={films.length > 1}
          />
        ))}
      </SortableContext>
    </DndContext>
  );
}

export default class InTheatersIndex extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      spinner: true,
      inTheaters: [],
      comingSoon: [],
      repertory: [],
      filmsModalOpen: false,
      films: [],
    };
  }

  componentDidMount() {
    sendRequest("/api/in_theaters").then((response) => {
      const { films, inTheaters, comingSoon, repertory } = response;
      this.setState({
        spinner: false,
        inTheaters,
        comingSoon,
        repertory,
        films,
      });
    });
  }

  clickX(e) {
    const id = e.target.dataset.id;
    this.setState({
      spinner: true,
    });
    deleteEntity({
      directory: "in_theaters",
      id,
    }).then((response) => {
      const { films, inTheaters, comingSoon, repertory } = response;
      this.setState({
        spinner: false,
        inTheaters,
        comingSoon,
        repertory,
        films,
      });
    });
  }

  clickAddComingSoonFilm() {
    this.setState({
      filmsModalOpen: true,
      addSection: "Coming Soon",
    });
  }

  clickAddInTheatersFilm() {
    this.setState({
      filmsModalOpen: true,
      addSection: "In Theaters",
    });
  }

  clickAddRepertoryFilm() {
    this.setState({
      filmsModalOpen: true,
      addSection: "Repertory",
    });
  }

  selectFilm(option) {
    const filmId = option.id;
    this.setState({
      filmsModalOpen: false,
      spinner: true,
    });
    createEntity({
      directory: "in_theaters",
      entityName: "film",
      entity: {
        filmId,
        section: this.state.addSection,
      },
    }).then((response) => {
      const { films, inTheaters, comingSoon, repertory } = response;
      this.setState({
        spinner: false,
        inTheaters,
        comingSoon,
        repertory,
        films,
      });
    });
  }

  updateFilms(obj) {
    this.setState(obj);
  }

  render() {
    const { spinner, inTheaters, films, filmsModalOpen } = this.state;
    return (
      <>
        <div className="handy-component">
          <h1>In Theaters</h1>
          <div className="white-box">
            <table className="no-hover no-highlight in-theaters">
              <thead>
                <tr>
                  <th>In Theaters</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td></td>
                </tr>
                <InTheatersSection
                  films={inTheaters}
                  stateKey="inTheaters"
                  clickXButton={this.clickX.bind(this)}
                  updateFilms={this.updateFilms.bind(this)}
                />
              </tbody>
            </table>
            <OutlineButton
              text="Add Film"
              onClick={() => this.clickAddInTheatersFilm()}
            />
            <hr />
            <table className="fm-admin-table no-hover no-highlight coming-soon">
              <thead>
                <tr>
                  <th>Coming Soon</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td></td>
                </tr>
                <InTheatersSection
                  films={this.state.comingSoon}
                  stateKey="comingSoon"
                  clickXButton={this.clickX.bind(this)}
                  updateFilms={this.updateFilms.bind(this)}
                />
              </tbody>
            </table>
            <OutlineButton
              text="Add Film"
              onClick={() => this.clickAddComingSoonFilm()}
            />
            <hr />
            <table className="fm-admin-table no-hover no-highlight repertory">
              <thead>
                <tr>
                  <th>Repertory</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td></td>
                </tr>
                <InTheatersSection
                  films={this.state.repertory}
                  stateKey="repertory"
                  clickXButton={this.clickX.bind(this)}
                  updateFilms={this.updateFilms.bind(this)}
                />
              </tbody>
            </table>
            <OutlineButton
              text="Add Film"
              onClick={() => this.clickAddRepertoryFilm()}
            />
            <Spinner visible={spinner} />
            <GrayedOut visible={spinner} />
          </div>
          <ModalSelect
            isOpen={filmsModalOpen}
            options={films}
            property="title"
            func={this.selectFilm.bind(this)}
            onClose={Common.closeModals.bind(this)}
          />
        </div>
        <style jsx>{`
          hr {
            margin-top: 30px;
          }
          table {
            width: 100%;
            user-select: none;
            margin-bottom: 11px;
          }
          thead {
            border-bottom: solid 1px #dadee2;
          }
          th {
            font-family: "TeachableSans-SemiBold";
            color: black;
            padding-bottom: 20px;
          }
          th:first-of-type {
            padding-left: 10px;
          }
          tr:first-child td {
            padding-top: 10px;
          }
          :global(body.dragging-film),
          :global(body.dragging-film *) {
            cursor: grabbing !important;
          }
        `}</style>
      </>
    );
  }
}
