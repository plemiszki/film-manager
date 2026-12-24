import React, { Component } from "react";
import {
  Common,
  sendRequest,
  Button,
  Spinner,
  GrayedOut,
} from "handy-components";
import Modal from "react-modal";

export default class CurrentUserDropDown extends Component {
  constructor(props) {
    super(props);
    this.state = {
      autoRenewFilms: [],
      autoRenewModalOpen: false,
      autoRenewModalPage: 1,
    };
  }

  componentDidMount() {
    const { hasAutoRenewApproval } = this.props;
    if (hasAutoRenewApproval) {
      sendRequest("/api/films/auto_renew").then((response) => {
        const { films } = response;
        this.setState({
          autoRenewFilms: films,
        });
      });
    }
  }

  clickIcon() {
    const { autoRenewModalOpen } = this.state;
    this.setState({
      autoRenewModalOpen: !autoRenewModalOpen,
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
    const { autoRenewFilms } = this.state;
    return (
      <>
        <div className="current-user-dropdown">
          {!!autoRenewFilms.length && (
            <div className="icon" onClick={this.clickIcon.bind(this)}></div>
          )}
          {this.renderModal()}
        </div>
        <style jsx>{`
          .current-user-dropdown {
            position: absolute; /* top-right corner of the sidebar */
            top: 12px;
            right: 12px;
          }
          .icon {
            display: block;
            background: url(${Images.attention});
            width: 32px;
            height: 32px;
            background-size: cover;
            cursor: pointer;
          }
        `}</style>
      </>
    );
  }

  renderModal() {
    const { autoRenewFilms, autoRenewModalOpen, spinner, autoRenewModalPage } =
      this.state;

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
          isOpen={autoRenewModalOpen}
          onRequestClose={Common.closeModals.bind(this)}
          contentLabel="Modal"
          style={modalStyles}
        >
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
