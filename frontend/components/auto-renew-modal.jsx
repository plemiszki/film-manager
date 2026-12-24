import React, { Component } from "react";
import { sendRequest, Button, Spinner, GrayedOut } from "handy-components";
import Modal from "react-modal";

// The list of films due for auto-renewal, with buttons to renew them. The layout
// opens it from the "Renewals" menu item, and shows an icon there while films are
// due (onFilmsChange). Films are loaded on mount for users with auto-renew approval.
export default class AutoRenewModal extends Component {
  constructor(props) {
    super(props);
    this.state = {
      autoRenewFilms: [],
      autoRenewModalPage: 1,
    };
  }

  componentDidMount() {
    const { hasAutoRenewApproval } = this.props;
    if (hasAutoRenewApproval) {
      this.fetchFilms();
    }
  }

  componentDidUpdate(prevProps, prevState) {
    // let the layout know, for the icon next to its "Renewals" menu item
    const { onFilmsChange } = this.props;
    if (
      onFilmsChange &&
      this.state.autoRenewFilms !== prevState.autoRenewFilms
    ) {
      onFilmsChange(this.state.autoRenewFilms);
    }
    // refresh the list each time the modal opens
    if (this.props.modalOpen && !prevProps.modalOpen) {
      this.setState({ autoRenewModalPage: 1 });
      this.fetchFilms();
    }
  }

  fetchFilms() {
    sendRequest("/api/films/auto_renew").then((response) => {
      const { films } = response;
      this.setState({
        autoRenewFilms: films,
      });
    });
  }

  clickRenew(film) {
    this.setState({
      spinner: true,
    });
    sendRequest(`/api/films/auto_renew/${film.id}`).then((response) => {
      const { films } = response;
      this.setState({
        autoRenewFilms: films,
        spinner: false,
        autoRenewModalPage: 1,
      });
    });
  }

  clickRenewAll() {
    this.setState({
      spinner: true,
    });
    sendRequest("/api/films/auto_renew/all").then((response) => {
      const { films } = response;
      this.setState({
        autoRenewFilms: films,
        spinner: false,
        autoRenewModalPage: 1,
      });
    });
  }

  clickNextPage() {
    const { autoRenewModalPage } = this.state;
    this.setState({
      autoRenewModalPage: autoRenewModalPage + 1,
    });
  }

  clickPrevPage() {
    const { autoRenewModalPage } = this.state;
    this.setState({
      autoRenewModalPage: autoRenewModalPage - 1,
    });
  }

  render() {
    const { modalOpen, onCloseModal } = this.props;
    const { autoRenewFilms, spinner, autoRenewModalPage } = this.state;

    let modalStyles = {
      overlay: {
        background: "rgba(0, 0, 0, 0.50)",
      },
      content: {
        background: "white",
        margin: "auto",
        width: 1000,
        maxWidth: "90%",
        height: 535.5,
        border: "solid 1px black",
        borderRadius: "6px",
        color: "black",
        lineHeight: "30px",
      },
    };
    if (spinner) {
      modalStyles.content.overflow = "hidden";
    }

    const startIndex = 0 + (autoRenewModalPage - 1) * 10;
    const endIndex = startIndex + 10;

    return (
      <>
        <Modal
          isOpen={modalOpen}
          onRequestClose={onCloseModal}
          contentLabel="Modal"
          style={modalStyles}
        >
          {autoRenewFilms.length === 0 && (
            <p className="none-due">No films are due for renewal.</p>
          )}
          <table className="auto-renew-films">
            <thead>
              <tr>
                <th>Title</th>
                <th>End Date</th>
                <th>Days Notice</th>
                <th>Renewal Term</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {autoRenewFilms.slice(startIndex, endIndex).map((film, index) => {
                const { title, endDate, autoRenewDaysNotice, autoRenewTerm } =
                  film;
                return (
                  <tr key={index}>
                    <td>{title}</td>
                    <td>{endDate}</td>
                    <td>{autoRenewDaysNotice}</td>
                    <td>{autoRenewTerm}</td>
                    <td className="text-center">
                      <Button
                        text="Renew"
                        onClick={() => {
                          this.clickRenew(film);
                        }}
                        style={{
                          display: "inline",
                          padding: "8px 20px",
                        }}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {autoRenewFilms.length > 0 && (
            <Button
              text="Renew All"
              onClick={() => {
                this.clickRenewAll();
              }}
              style={{
                display: "block",
                position: "absolute",
                width: 175,
                left: "calc(50% - 87.5px)",
                bottom: 20,
              }}
            />
          )}
          {autoRenewFilms.slice(startIndex).length > 10 && (
            <a
              className="next-page page-nav"
              onClick={this.clickNextPage.bind(this)}
            ></a>
          )}
          {autoRenewModalPage > 1 && (
            <a
              className="prev-page page-nav"
              onClick={this.clickPrevPage.bind(this)}
            ></a>
          )}
          <GrayedOut visible={spinner} />
          <Spinner visible={spinner} />
        </Modal>
        <style jsx>{`
          table {
            width: 100%;
            margin-bottom: 30px;
          }
          th {
            font-size: 14px;
            line-height: 30px;
            padding-bottom: 5px;
            border-bottom: solid 1px lightgray;
          }
          th:nth-of-type(1) {
            width: 40%;
          }
          th:nth-of-type(2) {
            width: 15%;
          }
          th:nth-of-type(3) {
            width: 15%;
          }
          th:nth-of-type(4) {
            width: 15%;
          }
          th:nth-of-type(5) {
            width: 15%;
          }
          td {
            padding-top: 8px;
          }
          .none-due {
            font-size: 14px;
            text-align: center;
            margin-top: 30px;
          }
          a.page-nav {
            display: block;
            position: absolute;
            width: 30px;
            height: 30px;
            background: url(${Images.arrow});
            cursor: pointer;
            bottom: 30px;
          }
          a.next-page {
            left: 20px;
            transform: rotate(90deg);
          }
          a.prev-page {
            left: 50px;
            transform: rotate(270deg);
          }
        `}</style>
      </>
    );
  }
}
