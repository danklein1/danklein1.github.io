/* menu.js: builds the menu, the sidebar and the footer on every page.
   Edit the settings below. Nothing else needs to change. */

/* ---------- YOUR DETAILS ---------- */
const SITE_NAME   = "Dan Klein";
const TITLE       = "Physics Education Researcher";
const AFFILIATION = "University of Somewhere";
const LOCATION    = "City, Country";
const EMAIL       = "dan.klein@weizmann.ac.il";
const PHOTO       = "photo_fit.jpg";   // a square photo in the same folder; use "" for initials instead

/* Links shown in the sidebar: [ text , web address , icon ]
   Delete a line to remove a link. Icons come from fontawesome.com (free set). */
const LINKS = [
  ["Google Scholar", "https://scholar.google.com/citations?user=1a9GKHoAAAAJ&hl=en", "fa-solid fa-graduation-cap"],
  ["ORCID",          "https://orcid.org/0000-0002-9663-5355",          "fa-brands fa-orcid"],
  ["LinkedIn",       "https://www.linkedin.com/in/dan-klein-762638248/",           "fa-brands fa-linkedin"],
];

/* Pages in the top menu: [ text , file name ] */
const PAGES = [
  ["CV",           "cv.html"],
  ["Research",     "research.html"],
  ["Publications", "publications.html"],
  ["Presentations", "presentations.html"],
  ["Teaching",     "teaching.html"],
];

/* ---------- You don't need to edit below this line ---------- */
{
  // Load the icon set once
  const fa = document.createElement("link");
  fa.rel = "stylesheet";
  fa.href = "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css";
  document.head.appendChild(fa);

  // Which page are we on?
  let here = location.pathname.split("/").pop();
  if (here === "") here = "index.html";

  /* --- Top menu --- */
  const links = PAGES.map(([label, file]) => {
    const cls = [];
    if (file === here) cls.push("current");
    if (file === "tutoring.html") cls.push("tut");
    return `<a href="${file}"${cls.length ? ` class="${cls.join(" ")}"` : ""}${file === here ? ' aria-current="page"' : ""}>${label}</a>`;
  }).join("");

  const menu = document.getElementById("menu");
  if (menu) menu.innerHTML = `<div class="wrap"><a class="me" href="index.html">${SITE_NAME}</a>${links}</div>`;

  /* --- Sidebar: placed automatically to the left of the page's <main> --- */
  const main = document.querySelector("main");
  if (main && !document.querySelector(".layout")) {
    const initials = SITE_NAME.split(" ").map(w => w[0]).join("").slice(0, 2);
    const photo = PHOTO
      ? `<img class="avatar" src="${PHOTO}" alt="${SITE_NAME}">`
      : `<div class="avatar">${initials}</div>`;

    const items = [
      EMAIL       && `<li><i class="fa-solid fa-envelope"></i><a href="mailto:${EMAIL}">${EMAIL}</a></li>`,
      ...LINKS.map(([label, url, icon]) => `<li><i class="${icon}"></i><a href="${url}">${label}</a></li>`)
    ].filter(Boolean).join("");

    const aside = document.createElement("aside");
    aside.className = "sidebar";
    aside.innerHTML = `${photo}
      <div class="who"><div class="name">${SITE_NAME}</div><div class="title">${TITLE}</div></div>
      <ul class="contact">${items}</ul>`;

    const layout = document.createElement("div");
    layout.className = "layout";
    main.parentNode.insertBefore(layout, main);
    layout.appendChild(aside);
    layout.appendChild(main);
  }

  /* --- Footer --- */
  const footer = document.getElementById("footer");
  if (footer) footer.innerHTML = `<div class="wrap"><span>© ${new Date().getFullYear()} ${SITE_NAME}</span></div>`;
}
