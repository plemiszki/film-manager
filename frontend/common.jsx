var FM = {

  // URL query params, read fresh from the current URL (pages change without a reload)
  get params() {
    var params = {};
    var urlParamString = window.location.search.substring(1);
    if (urlParamString) {
      urlParamString.split('&').forEach(function(param) {
        var paramKeyValuePair = param.split('=');
        params[paramKeyValuePair[0]] = paramKeyValuePair[1];
      });
    }
    return params;
  },

  canIDrop: function($e) {
    var draggedIndex = $e[0].dataset.index;
    var dropZoneIndex = this.dataset.index;
    if ($e[0].dataset.section !== this.dataset.section) {
      return false;
    }
    var difference = Math.abs(draggedIndex - dropZoneIndex);
    if (difference >= 2) {
      return true;
    } else if (difference === 1 && draggedIndex < dropZoneIndex) {
      return true;
    }
    return false;
  },

  changeSearchText: function(event) {
    this.setState({
      searchText: event.target.value
    });
  },

  // called once on page load, before React renders
  initialize: function() {
    // not on the public calendar, which is shown signed out
    FM.user.id = +document.querySelector('#current-user #id')?.textContent;
    FM.user.access = document.querySelector('#current-user #access')?.textContent;
    FM.user.hasAdminAccess = ["admin", "super_admin"].indexOf(FM.user.access) > -1;
    FM.user.hasSuperAdminAccess = (FM.user.access === "super_admin");

    var appInfo = document.querySelector('meta.app-info').dataset;
    FM.env = appInfo.env;
    // the server checked that the record for this URL exists (AppController#show)
    FM.recordMissingAt = appInfo.recordMissing === 'true' ? window.location.pathname : null;

    var flashData = document.getElementById('flash-data');
    FM.flash = flashData ? JSON.parse(flashData.textContent) : {};
  },

  // a value the server passed through the flash after a redirect; returns it only once
  takeFlash: function(key) {
    var value = FM.flash[key];
    delete FM.flash[key];
    return value;
  },

  env: null,
  flash: {},
  recordMissingAt: null,
  user: {}
};

export default FM;
