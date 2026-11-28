/* pubs.js: builds the publication list from a BibTeX file.
   In publications.html:  <div id="publications"></div>  then  <script src="pubs.js"></script>
   To add a paper, add it to the .bib file and push. Nothing else changes. */

/* ---------- SETTINGS ---------- */
const BIB_FILE    = "publications.bib";   // your BibTeX file, in the same folder
const MY_LASTNAME = "Klein";              // your surname, shown in bold
const NEWEST_FIRST_NUMBERING = true;      // true: newest paper gets the highest number

/* Headings and which BibTeX entry types go under each. Delete or reorder freely. */
const SECTIONS = [
  ["Journal articles",       ["article"]],
  ["Conference proceedings", ["inproceedings", "conference", "proceedings"]],
  ["Book chapters",          ["incollection", "inbook"]],
  ["Books",                  ["book"]],
  ["Theses",                 ["phdthesis", "mastersthesis"]],
  ["Other",                  ["*"]],    // "*" catches every other type
];

/* ---------- You don't need to edit below this line ---------- */
{
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

  /* Read a .bib file into a list of {type, key, fields} */
  function parseBib(src) {
    const out = [];
    let i = 0;
    while ((i = src.indexOf("@", i)) !== -1) {
      const m = /^@\s*([a-zA-Z]+)\s*[{(]/.exec(src.slice(i));
      if (!m) { i++; continue; }
      const type = m[1].toLowerCase();
      i += m[0].length;
      if (["comment", "string", "preamble"].includes(type)) { i = skipBlock(src, i); continue; }
      const comma = src.indexOf(",", i);
      const key = src.slice(i, comma).trim();
      i = comma + 1;
      const fields = {};
      while (i < src.length) {
        while (/[\s,]/.test(src[i])) i++;
        if (src[i] === "}" || src[i] === ")") { i++; break; }
        const f = /^([a-zA-Z_\-]+)\s*=\s*/.exec(src.slice(i));
        if (!f) { i = skipBlock(src, i); break; }
        i += f[0].length;
        let val = "";
        if (src[i] === "{") { const end = matchBrace(src, i); val = src.slice(i + 1, end); i = end + 1; }
        else if (src[i] === '"') { let j = i + 1, d = 0; while (j < src.length && !(src[j] === '"' && d === 0)) { if (src[j] === "{") d++; if (src[j] === "}") d--; j++; } val = src.slice(i + 1, j); i = j + 1; }
        else { const b = /^[^,}\s]+/.exec(src.slice(i)); val = b ? b[0] : ""; i += val.length; }
        fields[f[1].toLowerCase()] = val;
      }
      out.push({ type, key, fields });
    }
    return out;
  }
  function matchBrace(s, i) { let d = 0; for (let j = i; j < s.length; j++) { if (s[j] === "{") d++; else if (s[j] === "}" && --d === 0) return j; } return s.length; }
  function skipBlock(s, i) { let d = 1; while (i < s.length && d > 0) { if (s[i] === "{" || s[i] === "(") d++; if (s[i] === "}" || s[i] === ")") d--; i++; } return i; }

  /* Turn LaTeX into plain text: accents, dashes, braces */
  const ACC = { "`": "̀", "'": "́", "^": "̂", '"': "̈", "~": "̃", "=": "̄", ".": "̇", "c": "̧", "v": "̌", "u": "̆", "H": "̋", "k": "̨", "r": "̊" };
  const SYM = { "ss": "ß", "o": "ø", "O": "Ø", "aa": "å", "AA": "Å", "ae": "æ", "AE": "Æ", "oe": "œ", "l": "ł", "L": "Ł", "i": "ı" };
  function clean(t) {
    if (!t) return "";
    return t
      .replace(/``/g, "“").replace(/(^|[^\\])''/g, "$1”")
      .replace(/\\([`'^"~=.])\s*\{?\\?([A-Za-z])\}?/g, (_, a, ch) => (ch === "i" ? "i" : ch) + ACC[a])
      .replace(/\\([cvuHkr])\s*\{\\?([A-Za-z])\}/g, (_, a, ch) => ch + ACC[a])
      .replace(/\\(ss|aa|AA|ae|AE|oe|o|O|l|L|i)(?![A-Za-z])\s*/g, (_, s) => SYM[s])
      .replace(/\\(textit|emph|textbf|textrm|textsc|mathrm|text)\s*\{([^{}]*)\}/g, "$2")
      .replace(/\\&/g, "&").replace(/\\%/g, "%").replace(/\\_/g, "_")
      .replace(/---/g, "—").replace(/--/g, "–").replace(/~/g, " ")
      .replace(/\$/g, "").replace(/[{}]/g, "").replace(/\\[a-zA-Z]+\s*/g, "")
      .replace(/\s+/g, " ").trim().normalize("NFC");
  }

  /* "Okafor, John A." or "John A. Okafor"  ->  {initials:"J. A.", last:"Okafor"} */
  function person(raw) {
    const n = clean(raw);
    let first, last;
    if (n.includes(",")) { [last, first] = n.split(",").map(s => s.trim()); }
    else {
      const w = n.split(" ");
      let k = w.length - 1;
      while (k > 0 && /^[a-z]/.test(w[k - 1])) k--;     // "van der Berg"
      first = w.slice(0, k).join(" "); last = w.slice(k).join(" ");
    }
    const initials = (first || "").split(/\s+/).filter(Boolean)
      .map(p => p.split("-").map(q => q[0] ? q[0].toUpperCase() + "." : "").join("-")).join(" ");
    return { initials, last };
  }

  function authorList(raw) {
    if (!raw) return "";
    const names = raw.split(/\s+and\s+/).map(person).map(p => {
      const s = esc((p.initials ? p.initials + " " : "") + p.last);
      return p.last.toLowerCase() === MY_LASTNAME.toLowerCase() ? `<b>${s}</b>` : s;
    });
    if (names.length <= 2) return names.join(" and ");
    return names.slice(0, -1).join(", ") + ", and " + names[names.length - 1];
  }

  function formatEntry(e) {
    const f = e.fields, c = k => clean(f[k]);
    const title = c("title").replace(/\.$/, "");
    const venue = c("journal") || c("booktitle") || c("publisher") || c("school") || c("howpublished");
    let where = venue ? `<i>${esc(venue)}</i>` : "";
    if (c("volume")) where += ` ${esc(c("volume"))}`;
    if (c("number") && e.type === "article") where += `(${esc(c("number"))})`;
    if (c("pages")) where += `, ${esc(c("pages").replace(/-+/g, "–"))}`;
    const links = [];
    if (f.doi) links.push(`<a href="https://doi.org/${esc(clean(f.doi).replace(/^https?:\/\/(dx\.)?doi\.org\//, ""))}">DOI</a>`);
    if (f.pdf) links.push(`<a href="${esc(clean(f.pdf))}">PDF</a>`);
    if (f.url && !f.doi) links.push(`<a href="${esc(clean(f.url))}">Link</a>`);
    if (f.eprint && /arxiv/i.test(f.archiveprefix || f.eprinttype || "")) links.push(`<a href="https://arxiv.org/abs/${esc(clean(f.eprint))}">arXiv</a>`);
    if (f.note) where += where ? `. ${esc(c("note"))}` : esc(c("note"));
    return `${authorList(f.author || f.editor)} (${esc(c("year") || "in press")}). ${esc(title)}.` +
           (where ? ` ${where}.` : "") + (links.length ? ` ${links.join(" · ")}` : "");
  }

  function render(entries) {
    entries.forEach((e, i) => e.order = i);
    entries.sort((a, b) => (parseInt(b.fields.year) || 9999) - (parseInt(a.fields.year) || 9999) || a.order - b.order);
    const named = SECTIONS.flatMap(s => s[1]).filter(t => t !== "*");
    return SECTIONS.map(([heading, types]) => {
      const list = entries.filter(e => types.includes("*") ? !named.includes(e.type) : types.includes(e.type));
      if (!list.length) return "";
      const items = list.map(e => `<li>${formatEntry(e)}</li>`).join("\n");
      return `<h2>${esc(heading)}</h2>\n<ol class="publist"${NEWEST_FIRST_NUMBERING ? " reversed" : ""}>\n${items}\n</ol>`;
    }).join("\n");
  }

  const box = document.getElementById("publications");
  if (box) {
    fetch(BIB_FILE)
      .then(r => { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(t => { box.innerHTML = render(parseBib(t)); })
      .catch(() => { box.innerHTML = `<p>The publication list could not be loaded. Check that <b>${esc(BIB_FILE)}</b> is in the same folder, and preview the page with Live Server rather than by double-clicking it.</p>`; });
  }
}
