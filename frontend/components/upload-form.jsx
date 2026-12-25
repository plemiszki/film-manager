import React from "react";

// A hidden file-upload form. Components find its fields by id to open the file
// picker and submit it, e.g. querySelector("#upload-form-sage #user_file").click().
// The browser posts it and the server redirects back. Field names match what
// form_for produced.
export default function UploadForm({ id, action, submitId, children }) {
  const csrfToken = document.querySelector('meta[name="csrf-token"]').content;
  return (
    <div id={id} className="hidden">
      <form action={action} method="post" encType="multipart/form-data">
        <input type="hidden" name="_method" value="patch" />
        <input type="hidden" name="authenticity_token" value={csrfToken} />
        <input type="file" name="user[file]" id="user_file" />
        {children}
        <input id={submitId} type="submit" />
      </form>
    </div>
  );
}
