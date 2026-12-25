import React from "react";
import { Common, sendRequest } from "handy-components";

// a field of the hidden upload form (UploadForm), which isn't rendered in test
const uploadField = (id) =>
  document.querySelector(`#upload-form-inventory #${id}`);

export default class ImportInventory extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      errorsModalOpen: false,
      noErrorsModalOpen: false,
      jobModalOpen: false,
      checkedJobs: false,
    };
  }

  componentDidMount() {
    uploadField("user_file")?.addEventListener("change", this.pickFile);
    sendRequest("/api/purchase_orders/check_jobs").then((response) => {
      let { needToUpdate, job } = response;
      this.setState({
        needToUpdate,
        job,
        jobModalOpen: !!job,
      });
    });
  }

  componentDidUpdate() {
    Common.updateJobModal.call(this);
  }

  clickUpdateStock() {
    uploadField("user_file")?.click();
  }

  pickFile() {
    uploadField("submit-button-inventory")?.click();
  }

  render() {
    return (
      <>
        <div>
          <a onClick={this.clickUpdateStock.bind(this)}>
            <img
              className={this.state.needToUpdate ? "" : "hidden"}
              src={Images.attention}
            />
            Update Stock
          </a>
          {Common.renderJobModal.call(this, this.state.job)}
        </div>
        <style jsx>{`
          a {
            display: inline-block;
            position: relative;
            margin-right: 20px;
            color: white;
            background-color: var(--button-color);
            padding: 15px 40px;
            margin-bottom: 62px;
            border-radius: 100px;
            font-size: 12px;
            cursor: pointer;
          }
          a:hover {
            background-color: var(--highlight-color);
          }
          a img {
            position: absolute;
            top: -8px;
            right: -8px;
            width: 30px;
            height: 30px;
          }
        `}</style>
      </>
    );
  }
}
