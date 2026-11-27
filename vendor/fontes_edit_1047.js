/* Carpe Diem pass 1047, carried unchanged into Clavis (build 132) but for one thing: Escape while editing stays in Fontes. */
/* PASS 1047: a saved source can be corrected. Edit fills the form with it; the main button
   then reads Save changes, and Cancel or Escape puts the form back. The source keeps its place,
   its id and everything the form does not show. */
var FO_FIELDS = { type: "f_type", author: "f_author", title: "f_title", container: "f_container", editor: "f_editor", city: "f_city", publisher: "f_pub",
  volume: "f_vol", issue: "f_iss", year: "f_year", pages: "f_pages", url: "f_url", accessed: "f_acc", tags: "f_tags", notes: "f_notes" };
var FO_CSL = { type: ["type"], author: ["author"], editor: ["editor"], title: ["title"], container: ["container-title"], publisher: ["publisher"],
  city: ["publisher-place"], volume: ["volume"], issue: ["issue"], pages: ["page"], year: ["issued"], url: ["URL"], accessed: ["accessed"] };
var foEdit = null;
(function () { try { var st = document.createElement("style"); st.textContent = ".src.editing{outline:2px solid var(--ink,#1B6B93);outline-offset:3px;border-radius:8px}#foCancel{margin-left:2px}"; document.head.appendChild(st); } catch (e) {} })();
function foSame(rec, ed) { if (!rec || !ed) return false; if (ed.id) return String(rec.id || "") === ed.id; return JSON.stringify(rec) === ed.sig; }
function foFind(a, ed) { for (var k = 0; k < a.length; k++) if (foSame(a[k], ed)) return k; return -1; }
function foSay(en, fr) { say(FR ? fr : en); }
function foStartEdit(s) {
  foEdit = { id: s.id ? String(s.id) : null, sig: JSON.stringify(s) };
  for (var k in FO_FIELDS) { var el = $(FO_FIELDS[k]); if (!el) continue; var v = s[k] == null ? "" : String(s[k]);
    if (k === "type") { var ok = false; for (var o = 0; o < el.options.length; o++) if (el.options[o].value === v) ok = true; if (!ok) continue; }
    el.value = v; }
  try { $("f_type").dispatchEvent(new Event("change")); } catch (e) {}
  $("addBtn").textContent = FR ? "Enregistrer les modifications" : "Save changes";
  var c = $("foCancel");
  if (!c) { c = document.createElement("button"); c.id = "foCancel"; c.type = "button"; c.className = "small"; c.onclick = function () { foEndEdit(); foSay("Left as it was.", "Laissée telle quelle."); }; $("addBtn").parentNode.insertBefore(c, $("addBtn").nextSibling); }
  c.textContent = FR ? "Annuler" : "Cancel"; c.style.display = "";
  render();
  try { $("f_title").scrollIntoView({ block: "center", behavior: "smooth" }); $("f_title").focus(); } catch (e) {}
  foSay("Editing: " + (s.title || "this source") + ". Change what you need, then Save changes.", "Modification : " + (s.title || "cette source") + ". Changez ce qu’il faut, puis Enregistrer les modifications.");
}
function foClearForm() { ["f_author","f_title","f_container","f_editor","f_city","f_pub","f_vol","f_iss","f_year","f_pages","f_url","f_acc","f_tags","f_notes"].forEach(function (id) { if ($(id)) $(id).value = ""; }); }
function foEndEdit() {
  foEdit = null; foClearForm();
  $("addBtn").textContent = L.add;
  var c = $("foCancel"); if (c) c.style.display = "none";
  render();
}
/* a source that came in from a DOI, an ISBN or BibTeX carries its imported record, and the
   formatted reference is drawn from that; the parts the edit touched are redrawn from the fields */
function foSyncCSL(r, changed) {
  var F = null; try { F = (window.parent && window.parent !== window) ? window.parent.FONTES : null; } catch (e) { F = null; }
  var touched = changed.filter(function (k) { return FO_CSL[k]; });
  if (!touched.length) return;
  if (!F || typeof F.toCSL !== "function") { delete r.csl; return; }
  var plain = {}; for (var k in r) if (k !== "csl") plain[k] = r[k];
  var fresh = F.toCSL(plain), c = r.csl;
  touched.forEach(function (f) { FO_CSL[f].forEach(function (ck) { if (fresh[ck] != null && fresh[ck] !== "") c[ck] = fresh[ck]; else delete c[ck]; }); });
  c.id = r.id;
}
$("addBtn").onclick = function () {
  if (!foEdit) return foAddNew();
  if (!$("f_title").value.trim()) { say(L.needTitle); return; }
  var a = load(), ix = foFind(a, foEdit);
  if (ix < 0) { foEndEdit(); foSay("That source is no longer in the well.", "Cette source n’est plus dans le puits."); return; }
  var r = JSON.parse(JSON.stringify(a[ix])), changed = [];
  for (var k in FO_FIELDS) { var el = $(FO_FIELDS[k]); if (!el) continue; var v = el.value; if (String(r[k] == null ? "" : r[k]) !== v) { changed.push(k); r[k] = v; } }
  if (!changed.length) { foEndEdit(); foSay("Nothing had changed.", "Rien n’avait changé."); return; }
  if (r.csl) foSyncCSL(r, changed);
  r.edited = Date.now();
  a[ix] = r; save(a);
  foEndEdit(); foSay("Source updated.", "Source mise à jour.");
};
document.addEventListener("keydown", function (e) { if (foEdit && e.key === "Escape") { e.preventDefault(); e.stopPropagation(); foEndEdit(); foSay("Left as it was.", "Laissée telle quelle."); } });
