"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Status = "nouveau" | "contacte" | "devis" | "gagne" | "perdu";

type Prospect = {
  id: string;
  fotostudioId: string;
  nom: string;
  email: string;
  telephone: string;
  typeEvenement: string;
  dateEvenement: string;
  lieu: string;
  formule: string;
  budget: number;
  source: string;
  statut: Status;
  relance: string;
  notes: string;
  creeLe: string;
  majLe: string;
};

const STORAGE_KEY = "selfieberry.prospects.v1";

const STATUTS: { id: Status; label: string; color: string }[] = [
  { id: "nouveau", label: "Nouveau", color: "bg-indigo/10 text-indigo border-indigo/30" },
  { id: "contacte", label: "Contacté", color: "bg-purple/10 text-purple border-purple/30" },
  { id: "devis", label: "Devis envoyé", color: "bg-coral/15 text-[#b4502f] border-coral/40" },
  { id: "gagne", label: "Gagné", color: "bg-emerald-100 text-emerald-800 border-emerald-300" },
  { id: "perdu", label: "Perdu", color: "bg-gray-100 text-gray-600 border-gray-300" },
];

const TYPES = [
  "Mariage", "Anniversaire", "Entreprise", "Baptême", "Événement", "Salon / Foire",
  "Photo d'identité", "Portrait / Famille", "Autre",
];
const FORMULES = ["", "Essentiel (289 €)", "Signature (389 €)", "Héritage (489 €)", "Sur mesure"];
const SOURCES = [
  "Site web", "Google", "Instagram", "Facebook", "Bouche-à-oreille", "Salon", "Événement",
  "Concours Selfie Berry", "Fotostudio", "Autre",
];

const FOTOSTUDIO_CONTACT_URL = "https://www.fotostudio.io/app/contacts/";

/** Ajoute la valeur courante aux options si elle n'y figure pas (données importées). */
const withCurrent = (opts: string[], v: string) => (v && !opts.includes(v) ? [...opts, v] : opts);

const CSV_FIELDS: (keyof Prospect)[] = [
  "fotostudioId", "nom", "email", "telephone", "typeEvenement", "dateEvenement", "lieu",
  "formule", "budget", "source", "statut", "relance", "notes", "creeLe", "majLe",
];

const today = () => new Date().toISOString().slice(0, 10);
const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);

const empty = (): Prospect => ({
  id: "",
  fotostudioId: "",
  nom: "",
  email: "",
  telephone: "",
  typeEvenement: "Mariage",
  dateEvenement: "",
  lieu: "",
  formule: "",
  budget: 0,
  source: "Site web",
  statut: "nouveau",
  relance: "",
  notes: "",
  creeLe: today(),
  majLe: today(),
});

const euro = (n: number) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n || 0);

const frDate = (d: string) =>
  d ? new Date(d + "T00:00:00").toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" }) : "—";

function load(): Prospect[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Prospect[]).map((p) => ({ ...empty(), ...p })) : [];
  } catch {
    return [];
  }
}

function save(list: Prospect[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    /* stockage indisponible */
  }
}

function toCsv(list: Prospect[]) {
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  return [CSV_FIELDS.join(";"), ...list.map((p) => CSV_FIELDS.map((f) => esc(p[f])).join(";"))].join("\n");
}

function parseCsv(text: string): Prospect[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const sep = text.split("\n")[0].includes(";") ? ";" : ",";
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === sep) { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [header, ...data] = rows.filter((r) => r.some((v) => v.trim()));
  if (!header) return [];
  return data.map((r) => {
    const p = empty();
    header.forEach((h, i) => {
      const key = h.trim() as keyof Prospect;
      if (!CSV_FIELDS.includes(key)) return;
      const v = r[i] ?? "";
      if (key === "budget") p.budget = Number(v.replace(",", ".")) || 0;
      else if (key === "statut") p.statut = (STATUTS.some((s) => s.id === v) ? v : "nouveau") as Status;
      else (p as Record<string, unknown>)[key] = v;
    });
    p.id = uid();
    return p;
  }).filter((p) => p.nom.trim());
}

export default function ProspectsApp() {
  const [list, setList] = useState<Prospect[]>([]);
  const [ready, setReady] = useState(false);
  const [view, setView] = useState<"pipeline" | "liste">("pipeline");
  const [query, setQuery] = useState("");
  const [filtreStatut, setFiltreStatut] = useState<Status | "tous">("tous");
  const [filtreRelance, setFiltreRelance] = useState(false);
  const [editing, setEditing] = useState<Prospect | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setList(load());
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) save(list);
  }, [list, ready]);

  const now = today();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return list
      .filter((p) => filtreStatut === "tous" || p.statut === filtreStatut)
      .filter((p) => !filtreRelance || (p.relance && p.relance <= now && p.statut !== "gagne" && p.statut !== "perdu"))
      .filter((p) =>
        !q ||
        [p.nom, p.email, p.telephone, p.lieu, p.typeEvenement, p.notes, p.source].join(" ").toLowerCase().includes(q),
      )
      .sort((a, b) => (a.relance || "9999").localeCompare(b.relance || "9999"));
  }, [list, query, filtreStatut, filtreRelance, now]);

  const stats = useMemo(() => {
    const actifs = list.filter((p) => p.statut !== "gagne" && p.statut !== "perdu");
    const gagnes = list.filter((p) => p.statut === "gagne");
    const clos = gagnes.length + list.filter((p) => p.statut === "perdu").length;
    return {
      total: list.length,
      actifs: actifs.length,
      pipeline: actifs.reduce((s, p) => s + (p.budget || 0), 0),
      ca: gagnes.reduce((s, p) => s + (p.budget || 0), 0),
      conversion: clos ? Math.round((gagnes.length / clos) * 100) : 0,
      relances: actifs.filter((p) => p.relance && p.relance <= now).length,
    };
  }, [list, now]);

  function upsert(p: Prospect) {
    const stamped = { ...p, majLe: today() };
    setList((prev) =>
      stamped.id ? prev.map((x) => (x.id === stamped.id ? stamped : x)) : [{ ...stamped, id: uid() }, ...prev],
    );
    setEditing(null);
  }

  function remove(id: string) {
    if (!confirm("Supprimer ce prospect ?")) return;
    setList((prev) => prev.filter((p) => p.id !== id));
    setEditing(null);
  }

  function move(id: string, statut: Status) {
    setList((prev) => prev.map((p) => (p.id === id ? { ...p, statut, majLe: today() } : p)));
  }

  function exportCsv() {
    const blob = new Blob(["\ufeff" + toCsv(list)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `prospects-${today()}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  async function importCsv(file: File) {
    const imported = parseCsv((await file.text()).replace(/^\ufeff/, ""));
    if (!imported.length) return alert("Aucun prospect lisible dans ce fichier.");
    let added = 0;
    let updated = 0;
    const next = [...list];
    const nouveaux: Prospect[] = [];
    for (const imp of imported) {
      const email = imp.email.trim().toLowerCase();
      const i = next.findIndex(
        (p) =>
          (imp.fotostudioId && p.fotostudioId === imp.fotostudioId) ||
          (email && p.email.trim().toLowerCase() === email),
      );
      if (i === -1) {
        nouveaux.push(imp);
        added++;
      } else {
        // Coordonnées rafraîchies, suivi local (statut, relance, budget, notes) conservé.
        const cur = next[i];
        next[i] = {
          ...cur,
          fotostudioId: imp.fotostudioId || cur.fotostudioId,
          nom: imp.nom || cur.nom,
          email: imp.email || cur.email,
          telephone: imp.telephone || cur.telephone,
          dateEvenement: cur.dateEvenement || imp.dateEvenement,
          lieu: cur.lieu || imp.lieu,
          notes: cur.notes || imp.notes,
        };
        updated++;
      }
    }
    setList([...nouveaux, ...next]);
    alert(`${added} ajouté(s), ${updated} mis à jour.`);
  }

  return (
    <main className="min-h-screen bg-cream text-dark">
      <header className="sticky top-0 z-20 border-b border-dark/10 bg-cream/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3">
          <h1 className="font-display text-2xl text-indigo">Prospects</h1>
          <div className="ml-auto flex flex-wrap gap-2">
            <button onClick={() => fileRef.current?.click()} className="btn-ghost">Importer CSV</button>
            <button onClick={exportCsv} disabled={!list.length} className="btn-ghost disabled:opacity-40">Exporter CSV</button>
            <button onClick={() => setEditing(empty())} className="rounded-full bg-berry px-4 py-2 text-sm font-semibold text-white hover:bg-berry/90">
              + Nouveau prospect
            </button>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,text/csv"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) importCsv(f);
              e.target.value = "";
            }}
          />
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-6">
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <Stat label="Prospects" value={String(stats.total)} />
          <Stat label="En cours" value={String(stats.actifs)} />
          <Stat label="Pipeline" value={euro(stats.pipeline)} />
          <Stat label="CA signé" value={euro(stats.ca)} />
          <Stat label="Conversion" value={`${stats.conversion} %`} />
          <button onClick={() => setFiltreRelance((v) => !v)} className="text-left">
            <Stat label="Relances dues" value={String(stats.relances)} alert={stats.relances > 0} active={filtreRelance} />
          </button>
        </section>

        <section className="mt-6 flex flex-wrap items-center gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher (nom, email, lieu, notes…)"
            className="input w-full sm:w-72"
          />
          <select value={filtreStatut} onChange={(e) => setFiltreStatut(e.target.value as Status | "tous")} className="input w-auto">
            <option value="tous">Tous les statuts</option>
            {STATUTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
          {filtreRelance && (
            <button onClick={() => setFiltreRelance(false)} className="rounded-full bg-berry/10 px-3 py-1 text-sm text-berry">
              Relances dues ✕
            </button>
          )}
          <div className="ml-auto inline-flex rounded-full border border-dark/15 bg-white p-1 text-sm">
            {(["pipeline", "liste"] as const).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`rounded-full px-3 py-1 capitalize ${view === v ? "bg-indigo text-white" : "text-dark/70"}`}
              >
                {v}
              </button>
            ))}
          </div>
        </section>

        {ready && !list.length && (
          <div className="mt-10 rounded-2xl border border-dashed border-dark/20 bg-white p-10 text-center">
            <p className="font-display text-xl text-indigo">Aucun prospect pour l'instant</p>
            <p className="mt-2 text-sm text-dark/60">Ajoute ton premier contact ou importe un fichier CSV.</p>
            <button onClick={() => setEditing(empty())} className="mt-4 rounded-full bg-berry px-5 py-2 text-sm font-semibold text-white">
              + Nouveau prospect
            </button>
          </div>
        )}

        {!!list.length && view === "pipeline" && (
          <section className="mt-6 grid gap-4 overflow-x-auto pb-4 md:grid-cols-5">
            {STATUTS.filter((s) => filtreStatut === "tous" || s.id === filtreStatut).map((s) => {
              const col = filtered.filter((p) => p.statut === s.id);
              return (
                <div
                  key={s.id}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => move(e.dataTransfer.getData("text/plain"), s.id)}
                  className="min-h-40 rounded-2xl bg-white/60 p-3"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${s.color}`}>{s.label}</span>
                    <span className="text-xs text-dark/50">
                      {col.length} · {euro(col.reduce((t, p) => t + (p.budget || 0), 0))}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {col.map((p) => (
                      <Card key={p.id} p={p} now={now} onOpen={() => setEditing(p)} onMove={move} />
                    ))}
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {!!list.length && view === "liste" && (
          <section className="mt-6 overflow-x-auto rounded-2xl bg-white">
            <table className="w-full min-w-[800px] text-sm">
              <thead className="border-b border-dark/10 text-left text-xs uppercase tracking-wide text-dark/50">
                <tr>
                  <th className="p-3">Nom</th>
                  <th className="p-3">Contact</th>
                  <th className="p-3">Événement</th>
                  <th className="p-3">Budget</th>
                  <th className="p-3">Statut</th>
                  <th className="p-3">Relance</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id} onClick={() => setEditing(p)} className="cursor-pointer border-b border-dark/5 hover:bg-cream/60">
                    <td className="p-3 font-semibold">{p.nom}</td>
                    <td className="p-3 text-dark/70">
                      <div>{p.email}</div>
                      <div>{p.telephone}</div>
                    </td>
                    <td className="p-3">
                      {p.typeEvenement} · {frDate(p.dateEvenement)}
                      {p.lieu && <div className="text-dark/60">{p.lieu}</div>}
                    </td>
                    <td className="p-3">{euro(p.budget)}</td>
                    <td className="p-3" onClick={(e) => e.stopPropagation()}>
                      <select value={p.statut} onChange={(e) => move(p.id, e.target.value as Status)} className="input py-1">
                        {STATUTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                      </select>
                    </td>
                    <td className="p-3"><RelanceBadge p={p} now={now} /></td>
                  </tr>
                ))}
                {!filtered.length && (
                  <tr><td colSpan={6} className="p-6 text-center text-dark/50">Aucun résultat.</td></tr>
                )}
              </tbody>
            </table>
          </section>
        )}

        <p className="mt-8 text-xs text-dark/50">
          Données enregistrées dans ce navigateur uniquement. Exporte régulièrement en CSV pour garder une sauvegarde.
        </p>
      </div>

      {editing && <Editor p={editing} onSave={upsert} onDelete={remove} onClose={() => setEditing(null)} />}
    </main>
  );
}

function Stat({ label, value, alert, active }: { label: string; value: string; alert?: boolean; active?: boolean }) {
  return (
    <div className={`rounded-2xl border bg-white p-4 ${active ? "border-berry" : "border-transparent"}`}>
      <div className="text-xs uppercase tracking-wide text-dark/50">{label}</div>
      <div className={`mt-1 text-xl font-bold ${alert ? "text-berry" : "text-dark"}`}>{value}</div>
    </div>
  );
}

function RelanceBadge({ p, now }: { p: Prospect; now: string }) {
  if (!p.relance || p.statut === "gagne" || p.statut === "perdu") return <span className="text-dark/40">—</span>;
  const due = p.relance <= now;
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${due ? "bg-berry text-white" : "bg-indigo/10 text-indigo"}`}>
      {p.relance === now ? "Aujourd'hui" : frDate(p.relance)}
    </span>
  );
}

function Card({ p, now, onOpen, onMove }: { p: Prospect; now: string; onOpen: () => void; onMove: (id: string, s: Status) => void }) {
  const idx = STATUTS.findIndex((s) => s.id === p.statut);
  const next = STATUTS[idx + 1];
  return (
    <div
      draggable
      onDragStart={(e) => e.dataTransfer.setData("text/plain", p.id)}
      onClick={onOpen}
      className="cursor-pointer rounded-xl border border-dark/10 bg-white p-3 shadow-sm hover:border-indigo/40"
    >
      <div className="flex items-start justify-between gap-2">
        <span className="font-semibold leading-tight">{p.nom}</span>
        {p.budget > 0 && <span className="shrink-0 text-xs font-semibold text-indigo">{euro(p.budget)}</span>}
      </div>
      <div className="mt-1 text-xs text-dark/60">
        {p.typeEvenement} · {frDate(p.dateEvenement)}
        {p.fotostudioId && <span className="ml-1 rounded bg-indigo/10 px-1 text-[10px] font-semibold text-indigo">FS</span>}
      </div>
      <div className="mt-2 flex items-center justify-between gap-2">
        <RelanceBadge p={p} now={now} />
        {next && p.statut !== "gagne" && (
          <button
            onClick={(e) => { e.stopPropagation(); onMove(p.id, next.id); }}
            className="text-xs text-purple hover:underline"
            title={`Passer à « ${next.label} »`}
          >
            → {next.label}
          </button>
        )}
      </div>
    </div>
  );
}

function Editor({
  p, onSave, onDelete, onClose,
}: { p: Prospect; onSave: (p: Prospect) => void; onDelete: (id: string) => void; onClose: () => void }) {
  const [f, setF] = useState<Prospect>(p);
  const set = <K extends keyof Prospect>(k: K, v: Prospect[K]) => setF((x) => ({ ...x, [k]: v }));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center bg-dark/40 sm:items-center" onClick={onClose}>
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => { e.preventDefault(); if (f.nom.trim()) onSave(f); }}
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-white p-5 sm:rounded-2xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl text-indigo">{p.id ? "Modifier le prospect" : "Nouveau prospect"}</h2>
          <button type="button" onClick={onClose} className="text-2xl leading-none text-dark/40">×</button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Nom *" full>
            <input required autoFocus value={f.nom} onChange={(e) => set("nom", e.target.value)} className="input" />
          </Field>
          <Field label="Email">
            <input type="email" value={f.email} onChange={(e) => set("email", e.target.value)} className="input" />
          </Field>
          <Field label="Téléphone">
            <input type="tel" value={f.telephone} onChange={(e) => set("telephone", e.target.value)} className="input" />
          </Field>
          <Field label="Type d'événement">
            <select value={f.typeEvenement} onChange={(e) => set("typeEvenement", e.target.value)} className="input">
              {withCurrent(TYPES, f.typeEvenement).map((t) => <option key={t}>{t}</option>)}
            </select>
          </Field>
          <Field label="Date de l'événement">
            <input type="date" value={f.dateEvenement} onChange={(e) => set("dateEvenement", e.target.value)} className="input" />
          </Field>
          <Field label="Lieu">
            <input value={f.lieu} onChange={(e) => set("lieu", e.target.value)} className="input" />
          </Field>
          <Field label="Formule">
            <select
              value={f.formule}
              onChange={(e) => {
                const v = e.target.value;
                const m = v.match(/(\d+) €/);
                setF((x) => ({ ...x, formule: v, budget: m && !x.budget ? Number(m[1]) : x.budget }));
              }}
              className="input"
            >
              {FORMULES.map((t) => <option key={t} value={t}>{t || "—"}</option>)}
            </select>
          </Field>
          <Field label="Budget estimé (€)">
            <input type="number" min={0} value={f.budget || ""} onChange={(e) => set("budget", Number(e.target.value) || 0)} className="input" />
          </Field>
          <Field label="Source">
            <select value={f.source} onChange={(e) => set("source", e.target.value)} className="input">
              {withCurrent(SOURCES, f.source).map((t) => <option key={t}>{t}</option>)}
            </select>
          </Field>
          <Field label="Statut">
            <select value={f.statut} onChange={(e) => set("statut", e.target.value as Status)} className="input">
              {STATUTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </Field>
          <Field label="Prochaine relance">
            <div className="flex gap-2">
              <input type="date" value={f.relance} onChange={(e) => set("relance", e.target.value)} className="input" />
              {[3, 7].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    const x = new Date();
                    x.setDate(x.getDate() + d);
                    set("relance", x.toISOString().slice(0, 10));
                  }}
                  className="shrink-0 rounded-lg border border-dark/15 px-2 text-xs"
                >
                  +{d} j
                </button>
              ))}
            </div>
          </Field>
          <Field label="Notes / historique" full>
            <textarea rows={4} value={f.notes} onChange={(e) => set("notes", e.target.value)} className="input" />
          </Field>
        </div>

        {(f.email || f.telephone || f.fotostudioId) && (
          <div className="mt-4 flex flex-wrap gap-2 text-sm">
            {f.fotostudioId && (
              <a href={FOTOSTUDIO_CONTACT_URL + f.fotostudioId} target="_blank" rel="noreferrer" className="btn-ghost">
                Fiche Fotostudio ↗
              </a>
            )}
            {f.email && <a href={`mailto:${f.email}`} className="btn-ghost">✉ Écrire</a>}
            {f.telephone && <a href={`tel:${f.telephone.replace(/\s/g, "")}`} className="btn-ghost">☎ Appeler</a>}
            {f.telephone && (
              <a href={`sms:${f.telephone.replace(/\s/g, "")}`} className="btn-ghost">SMS</a>
            )}
          </div>
        )}

        <div className="mt-5 flex items-center gap-2 border-t border-dark/10 pt-4">
          {p.id && (
            <button type="button" onClick={() => onDelete(p.id)} className="text-sm text-red-600 hover:underline">
              Supprimer
            </button>
          )}
          <span className="ml-auto text-xs text-dark/40">{p.id && `Créé le ${frDate(p.creeLe)}`}</span>
          <button type="button" onClick={onClose} className="btn-ghost">Annuler</button>
          <button type="submit" className="rounded-full bg-indigo px-5 py-2 text-sm font-semibold text-white">Enregistrer</button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, full, children }: { label: string; full?: boolean; children: React.ReactNode }) {
  return (
    <label className={`block ${full ? "sm:col-span-2" : ""}`}>
      <span className="mb-1 block text-xs font-semibold text-dark/60">{label}</span>
      {children}
    </label>
  );
}
