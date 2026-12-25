import React from "react";
import Modal from "react-modal";
import {
  Common,
  setUpNiceSelect,
  ellipsis,
  pluralize,
  sendRequest,
  fetchEntities,
  fetchEntity,
  Button,
  SearchBar,
  Spinner,
  GrayedOut,
  Table,
  ConfirmModal,
} from "handy-components";
import FM from "../common.jsx";

const importModalStyles = {
  overlay: {
    background: "rgba(0, 0, 0, 0.50)",
  },
  content: {
    background: "#FFFFFF",
    margin: "auto",
    maxWidth: 540,
    height: 175,
    border: "solid 1px #5F5F5F",
    borderRadius: "6px",
    textAlign: "center",
    color: "#5F5F5F",
  },
};

const sendModalStyles = {
  overlay: {
    background: "rgba(0, 0, 0, 0.50)",
  },
  content: {
    background: "#FFFFFF",
    margin: "auto",
    maxWidth: 540,
    height: 140,
    border: "solid 1px #5F5F5F",
    borderRadius: "6px",
    textAlign: "center",
    color: "#5F5F5F",
  },
};

const filterByDaysDue = (reports, daysDue) => {
  if (daysDue === "all") {
    return reports;
  }
  return reports.filter((report) => report.days === Number(daysDue));
};

// M/D/YYYY
const formatDate = (date) =>
  `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}`;

const getQuarterFromMonth = (month) => {
  if (month >= 9) {
    return 4;
  } else if (month >= 6) {
    return 3;
  } else if (month >= 3) {
    return 2;
  } else {
    return 1;
  }
};

// statements are for the quarter that ended two months ago
const properStatementQuarter = (date) => {
  let month = date.getMonth();
  let year = date.getFullYear();
  month -= 2;
  if (month < 0) {
    year -= 1;
    month += 12;
  }
  return {
    quarter: getQuarterFromMonth(month),
    year,
  };
};

// a field of the hidden Sage upload form (UploadForm, rendered by the page)
const uploadField = (id) => document.querySelector(`#upload-form-sage #${id}`);

export default class ReportsIndex extends React.Component {
  constructor(props) {
    super(props);
    const { quarter, year } = properStatementQuarter(new Date());
    let job = {
      errorsText: "",
    };
    this.state = {
      spinner: true,
      sortBy: "title",
      searchText: "",
      quarter,
      year,
      reports: [],
      daysDue: "all",
      importModalOpen: false,
      errorsModalOpen: false,
      noErrorsModalOpen: false,
      jobModalOpen: !!job.id,
      sendModalOpen: false,
      job: job,
    };
  }

  componentDidMount() {
    setUpNiceSelect({
      selector: "select",
      func: (e) => {
        this.setState({ daysDue: e.target.value });
      },
    });
    uploadField("user_file").addEventListener(
      "change",
      this.pickFile.bind(this),
    );
    this.fetchReports();
    // job_id in the URL, or a Sage import that just redirected back here
    const jobId = FM.params.job_id || FM.takeFlash("sage_import_id") || null;
    if (jobId) {
      fetchEntity({
        id: jobId,
        directory: "jobs",
        entityName: "job",
      }).then((response) => {
        const { job } = response;
        this.setState({
          job,
          jobModalOpen: true,
        });
      });
    }
  }

  fetchReports() {
    const { quarter, year } = this.state;
    fetchEntities({
      data: {
        quarter,
        year,
      },
    }).then((response) => {
      const { reports } = response;
      this.setState({
        spinner: false,
        reports,
      });
    });
  }

  clickPrev() {
    var newQuarter = this.state.quarter - 1;
    var newYear = this.state.year;
    if (newQuarter === 0) {
      newYear -= 1;
      newQuarter = 4;
    }
    this.setState(
      {
        quarter: newQuarter,
        year: newYear,
        spinner: true,
      },
      () => {
        this.fetchReports();
      },
    );
  }

  clickNext() {
    var newQuarter = this.state.quarter + 1;
    var newYear = this.state.year;
    if (newQuarter === 5) {
      newYear += 1;
      newQuarter = 1;
    }
    this.setState(
      {
        quarter: newQuarter,
        year: newYear,
        spinner: true,
      },
      () => {
        this.fetchReports();
      },
    );
  }

  clickImportRevenue() {
    this.openSageFilePicker("revenue");
  }

  clickImportExpenses() {
    this.openSageFilePicker("expenses");
  }

  // fill in the hidden upload form, then let the user pick the file; picking it
  // submits the form (pickFile)
  openSageFilePicker(label) {
    uploadField("quarter").value = this.state.quarter;
    uploadField("year").value = this.state.year;
    uploadField("label").value = label;
    if (FM.env !== "test") {
      uploadField("user_file").click();
    }
  }

  pickFile() {
    this.setState(
      {
        importModalOpen: false,
        spinner: true,
      },
      () => {
        uploadField("submit-button-sage").click();
      },
    );
  }

  clickExport() {
    const { quarter, year, daysDue } = this.state;
    this.setState({
      spinner: true,
    });
    sendRequest("/api/royalty_reports/export_all", {
      method: "POST",
      data: {
        quarter,
        year,
        daysDue,
      },
    }).then((response) => {
      const { job } = response;
      this.setState({
        job,
        spinner: false,
        jobModalOpen: true,
      });
    });
  }

  clickErrorCheck() {
    const { quarter, year } = this.state;
    this.setState({
      spinner: true,
    });
    sendRequest("/api/royalty_reports/error_check", {
      method: "POST",
      data: {
        quarter,
        year,
      },
    }).then((response) => {
      const { job } = response;
      this.setState({
        job,
        spinner: false,
        jobModalOpen: true,
      });
    });
  }

  clickLicensorInvoices() {
    const { quarter, year, daysDue } = this.state;
    this.setState({
      spinner: true,
    });
    sendRequest("/api/royalty_reports/licensor_invoices", {
      method: "POST",
      data: {
        quarter,
        year,
        daysDue,
      },
    }).then((response) => {
      const { job } = response;
      this.setState({
        job,
        spinner: false,
        jobModalOpen: true,
      });
    });
  }

  clickTotals() {
    const { quarter, year, daysDue } = this.state;
    this.setState({
      spinner: true,
    });
    sendRequest("/api/royalty_reports/totals", {
      method: "POST",
      data: {
        quarter,
        year,
        daysDue,
      },
    }).then((response) => {
      const { job } = response;
      this.setState({
        job,
        spinner: false,
        jobModalOpen: true,
      });
    });
  }

  clickSummary() {
    const { quarter, year, daysDue } = this.state;
    this.setState({
      spinner: true,
    });
    sendRequest("/api/royalty_reports/summary", {
      data: {
        quarter,
        year,
        daysDue,
      },
    }).then((response) => {
      const { job } = response;
      this.setState({
        job,
        spinner: false,
        jobModalOpen: true,
      });
    });
  }

  clickConfirmSend() {
    const { quarter, year, daysDue } = this.state;
    this.setState({
      spinner: true,
      sendModalOpen: false,
    });
    sendRequest("/api/royalty_reports/send_all", {
      method: "POST",
      data: {
        quarter,
        year,
        daysDue,
      },
    }).then((response) => {
      const { job } = response;
      this.setState({
        job,
        spinner: false,
        jobModalOpen: true,
      });
    });
  }

  clickTitle(e) {
    this.setState({
      sortBy: "title",
    });
  }

  clickLicensor(e) {
    this.setState({
      sortBy: "licensor",
    });
  }

  fileDone() {
    this.setState({
      spinner: false,
    });
    window.location.pathname = "api/royalty_reports/zip";
  }

  redirect(id) {
    window.location.pathname = "royalty_reports/" + id;
  }

  sortReports(a, b) {
    if (this.state.sortBy === "title") {
      if (a.title.toLowerCase() < b.title.toLowerCase()) {
        return -1;
      } else if (a.title.toLowerCase() > b.title.toLowerCase()) {
        return 1;
      } else {
        return 0;
      }
    } else {
      if (a.licensor.toLowerCase() < b.licensor.toLowerCase()) {
        return -1;
      } else if (a.licensor.toLowerCase() > b.licensor.toLowerCase()) {
        return 1;
      } else {
        if (a.title.toLowerCase() < b.title.toLowerCase()) {
          return -1;
        } else if (a.title.toLowerCase() > b.title.toLowerCase()) {
          return 1;
        } else {
          return 0;
        }
      }
    }
  }

  render() {
    const { spinner, daysDue, reports, searchText, job } = this.state;
    const sortedReports = filterByDaysDue(
      reports.sort(this.sortReports.bind(this)),
      daysDue,
    );

    return (
      <>
        <div>
          <div className="handy-component">
            <h1>
              Statements - Q{this.state.quarter}, {this.state.year}
            </h1>
            <div className="buttons">
              <Button
                square
                text="<<"
                style={{ marginRight: 15 }}
                disabled={spinner}
                onClick={this.clickPrev.bind(this)}
              />
              <Button
                square
                text=">>"
                style={{ marginRight: 15 }}
                disabled={spinner}
                onClick={this.clickNext.bind(this)}
              />
              <Button
                square
                text="Import"
                style={{ marginRight: 15 }}
                disabled={spinner}
                onClick={Common.changeState.bind(this, "importModalOpen", true)}
              />
              <Button
                square
                text="Error Check"
                style={{ marginRight: 15 }}
                disabled={spinner || reports.length === 0}
                onClick={() => {
                  this.clickErrorCheck();
                }}
              />
              <Button
                square
                text="Totals"
                style={{ marginRight: 15 }}
                disabled={spinner || reports.length === 0}
                onClick={() => {
                  this.clickTotals();
                }}
              />
              <Button
                square
                text="Summary"
                style={{ marginRight: 15 }}
                disabled={spinner || reports.length === 0}
                onClick={() => {
                  this.clickSummary();
                }}
              />
              <Button
                square
                text="Export All"
                style={{ marginRight: 15 }}
                disabled={spinner || daysDue === "all" || reports.length === 0}
                onClick={() => {
                  this.clickExport();
                }}
              />
              <Button
                square
                text="Send All"
                style={{ marginRight: 15 }}
                disabled={spinner || daysDue === "all" || reports.length === 0}
                onClick={Common.changeState.bind(this, "sendModalOpen", true)}
              />
              <Button
                square
                text="Licensor Invoices"
                onClick={() => this.clickLicensorInvoices()}
              />
            </div>
            <div className="white-box">
              <SearchBar
                onChange={FM.changeSearchText.bind(this)}
                value={searchText || ""}
                style={{ position: "absolute", right: "32px", top: "12px" }}
              />
              <select
                className="days-filter"
                onChange={(e) => {
                  this.setState({ daysDue: e.target.value });
                }}
                value={this.state.daysDue}
              >
                <option value="all">All</option>
                <option value="30">30 days</option>
                <option value="45">45 days</option>
                <option value="60">60 days</option>
              </select>
              <Table
                urlPrefix="royalty_reports"
                searchText={searchText}
                rows={sortedReports}
                columns={[
                  {
                    name: "title",
                    bold: true,
                    displayFunction: (report) => ellipsis(report.title, 42),
                    width: "40%",
                  },
                  { name: "licensor", width: "30%" },
                  {
                    header: "",
                    displayFunction: (report) => `${report.days} days`,
                    width: "15%",
                  },
                  {
                    header: "",
                    displayFunction: (report) => {
                      return report.sendReport
                        ? report.dateSent
                          ? formatDate(new Date(report.dateSent + " 0:00"))
                          : "Not Sent"
                        : "Do Not Send";
                    },
                    width: "15%",
                  },
                ]}
              />
              <Spinner visible={spinner} />
              <GrayedOut visible={spinner} />
            </div>
          </div>
          <Modal
            isOpen={this.state.importModalOpen}
            onRequestClose={Common.closeModals.bind(this)}
            contentLabel="Modal"
            style={importModalStyles}
          >
            <div className="handy-component admin-modal">
              <h1>Import File</h1>
              <Button
                onClick={() => {
                  this.clickImportRevenue();
                }}
                text="Import Revenue"
                style={{ marginTop: 30, marginRight: 20, marginLeft: 20 }}
              />
              <Button
                onClick={() => {
                  this.clickImportExpenses();
                }}
                text="Import Expenses"
                style={{ marginTop: 30, marginRight: 20, marginLeft: 20 }}
              />
            </div>
          </Modal>
          {this.renderSendModalHeader()}
          {Common.renderJobModal.call(this, job)}
        </div>
        <style jsx>{`
          h1 {
            margin-bottom: 10px;
          }
          .white-box {
            position: relative;
          }
          .days-filter {
            position: absolute;
            width: 100px;
            top: 14px;
            right: 300px;
          }
          .buttons {
            margin-bottom: 10px;
          }
        `}</style>
      </>
    );
  }

  renderSendModalHeader() {
    const { reports, daysDue, sendModalOpen } = this.state;
    const reportsDue = filterByDaysDue(reports, daysDue);
    const total = reportsDue.filter((report) => {
      return report.sendReport === true;
    }).length;
    const unsent = reportsDue.filter((report) => {
      return report.sendReport === true && report.dateSent === null;
    }).length;
    if (unsent === total) {
      return (
        <ConfirmModal
          isOpen={sendModalOpen}
          headerText={`Send all ${unsent} reports now?`}
          confirm={this.clickConfirmSend.bind(this)}
          cancel={Common.closeModals.bind(this)}
        />
      );
    } else if (unsent === 0) {
      return (
        <ConfirmModal
          isOpen={sendModalOpen}
          headerText="All reports have been sent."
          dismiss={Common.closeModals.bind(this)}
        />
      );
    } else {
      return (
        <ConfirmModal
          isOpen={sendModalOpen}
          headerText={`Send remaining ${unsent} ${pluralize("report", unsent)} now?`}
          confirm={this.clickConfirmSend.bind(this)}
          cancel={Common.closeModals.bind(this)}
        />
      );
    }
  }

  componentDidUpdate() {
    Common.updateJobModal.call(this, {
      ensureCallback: this.importCallback.bind(this),
    });
  }

  importCallback() {
    this.setState({
      spinner: true,
    });
    this.fetchReports();
  }
}
