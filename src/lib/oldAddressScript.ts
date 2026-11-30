// The old site used hash addresses, such as /portfolio/#/aboutMe. The browser never sends
// the part after "#" to the server, so those links always load the home page, and only a
// script can move the reader on (plan section 3.5, "Old addresses").
//
// It runs before React loads. #/aboutMe goes to Experience and #/projects to Projects. Any
// other #/ address, such as #/articles or #/cv, stays on the home page without the hash.

const base = import.meta.env.BASE_URL;

export const oldAddressScript = `(function () {
  var hash = location.hash;
  if (location.pathname !== "${base}" || hash.indexOf("#/") !== 0) return;
  var page = { "#/aboutMe": "experience/", "#/projects": "projects/" }[hash];
  if (page) location.replace("${base}" + page);
  else history.replaceState(null, "", "${base}");
})();`;
