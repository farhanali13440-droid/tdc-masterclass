import { createFileRoute } from "@tanstack/react-router";
import { Download, LogIn, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { WhatsAppIcon } from "@/components/tdc/event";
import { supabase } from "@/integrations/supabase/client";
import { listGiveawayApplications } from "@/lib/giveaway.functions";

export const Route = createFileRoute("/giveawaytdc")({
  head: () => ({
    meta: [{ title: "TDC Giveaway Applications" }, { name: "robots", content: "noindex" }],
  }),
  component: GiveawayAdminPage,
});

type Row = Awaited<ReturnType<typeof listGiveawayApplications>>[number];

const waLink = (n: string) => "https://wa.me/" + n.replace(/\D/g, "");

function GiveawayAdminPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [join, setJoin] = useState("All");
  const [open, setOpen] = useState<Row | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      setRows(await listGiveawayApplications());
    } catch {
      setError("Sign in with a Supabase administrator account to view giveaway applications.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void load();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter(
      (r) =>
        (join === "All" || r.join_if_not_winner === join) &&
        (!q || [r.full_name, r.whatsapp, r.city].some((v) => v?.toLowerCase().includes(q))),
    );
  }, [rows, query, join]);

  const counts = useMemo(
    () => ({
      total: rows.length,
      yes: rows.filter((r) => r.join_if_not_winner === "Haan, zaroor").length,
      maybe: rows.filter((r) => r.join_if_not_winner === "Shayad").length,
    }),
    [rows],
  );

  const exportCsv = () => {
    const header = [
      "Date",
      "Name",
      "WhatsApp",
      "City",
      "Age",
      "Gender",
      "Diabetes type",
      "Since",
      "Medication",
      "HbA1c",
      "Last reading",
      "Challenges",
      "Commitment",
      "Why select you",
      "Join if not winner",
      "UTM",
    ];
    const q = (v: unknown) => {
      let s = String(v ?? "");
      if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
      return '"' + s.replace(/"/g, '""') + '"';
    };
    const csv = [
      header,
      ...filtered.map((r) => [
        r.created_at,
        r.full_name,
        r.whatsapp_normalized,
        r.city,
        r.age,
        r.gender,
        r.diabetes_type,
        r.diabetes_duration,
        r.medication,
        r.hba1c,
        r.last_sugar_reading,
        (r.biggest_challenges ?? []).join("; "),
        r.commitment,
        r.why_select_you,
        r.join_if_not_winner,
        r.utm ? JSON.stringify(r.utm) : "",
      ]),
    ]
      .map((line) => line.map(q).join(","))
      .join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
    a.download = "tdc-giveaway-applications.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    if (signInError) setError(signInError.message);
    else void load();
  };

  if (error && rows.length === 0)
    return (
      <main className="min-h-screen bg-tint p-6">
        <div className="mx-auto max-w-md rounded-3xl bg-card p-7 shadow-card">
          <h1 className="text-2xl font-extrabold text-navy">TDC Giveaway</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            This private view requires a Supabase Auth administrator account.
          </p>
          <form className="mt-6 space-y-3" onSubmit={login}>
            <input
              className="w-full rounded-xl border p-3"
              required
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              className="w-full rounded-xl border p-3"
              required
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-gradient px-5 py-3 font-bold text-primary-foreground">
              <LogIn className="h-4 w-4" />
              Sign in
            </button>
          </form>
          <p className="mt-3 text-sm text-destructive">{error}</p>
        </div>
      </main>
    );

  return (
    <main className="min-h-screen bg-tint p-4 sm:p-8">
      <div className="mx-auto max-w-7xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-extrabold text-navy">
            TDC 90-Day Program Giveaway — Applications
          </h1>
          <button
            onClick={exportCsv}
            className="inline-flex items-center gap-2 rounded-full bg-brand-gradient px-5 py-2.5 font-bold text-primary-foreground"
          >
            <Download className="h-4 w-4" /> Export CSV
          </button>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <Stat label="Total applications" value={counts.total} />
          <Stat label='Would join if not winner: "Haan"' value={counts.yes} />
          <Stat label='Would join if not winner: "Shayad"' value={counts.maybe} />
        </div>
        <div className="flex flex-wrap gap-3">
          <label className="flex flex-1 items-center gap-2 rounded-xl border bg-card px-3">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input
              className="w-full bg-transparent py-2.5 outline-none"
              placeholder="Search name, WhatsApp or city"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <select
            className="rounded-xl border bg-card px-3 py-2.5"
            value={join}
            onChange={(e) => setJoin(e.target.value)}
          >
            {["All", "Haan, zaroor", "Shayad", "Nahi"].map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </div>
        {loading ? <p className="text-muted-foreground">Loading…</p> : null}
        <div className="overflow-x-auto rounded-2xl bg-card shadow-card">
          <table className="w-full text-left text-sm">
            <thead className="bg-tint text-navy">
              <tr>
                {[
                  "Date",
                  "Name",
                  "WhatsApp",
                  "City",
                  "Age",
                  "Type",
                  "Since",
                  "Join if not winner",
                  "Why select you",
                ].map((h) => (
                  <th key={h} className="whitespace-nowrap px-3 py-3 font-bold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr
                  key={r.id}
                  className="cursor-pointer border-t hover:bg-tint/50"
                  onClick={() => setOpen(r)}
                >
                  <td className="whitespace-nowrap px-3 py-2">
                    {new Date(r.created_at).toLocaleString("en-PK", { timeZone: "Asia/Karachi" })}
                  </td>
                  <td className="px-3 py-2 font-semibold">{r.full_name}</td>
                  <td className="whitespace-nowrap px-3 py-2">
                    <a
                      className="inline-flex items-center gap-1 text-emerald-700 underline"
                      href={waLink(r.whatsapp_normalized)}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <WhatsAppIcon className="h-3.5 w-3.5" />
                      {r.whatsapp}
                    </a>
                  </td>
                  <td className="px-3 py-2">{r.city}</td>
                  <td className="px-3 py-2">{r.age}</td>
                  <td className="whitespace-nowrap px-3 py-2">{r.diabetes_type}</td>
                  <td className="whitespace-nowrap px-3 py-2">{r.diabetes_duration}</td>
                  <td className="whitespace-nowrap px-3 py-2">{r.join_if_not_winner}</td>
                  <td className="max-w-sm truncate px-3 py-2">{r.why_select_you}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 p-4"
          onClick={() => setOpen(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-card p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-xl font-extrabold text-navy">{open.full_name}</h2>
            <dl className="mt-4 space-y-2 text-sm">
              {(
                [
                  ["WhatsApp", open.whatsapp],
                  [
                    "City / Age / Gender",
                    `${open.city} / ${open.age ?? "-"} / ${open.gender ?? "-"}`,
                  ],
                  ["Diabetes", `${open.diabetes_type}, ${open.diabetes_duration}`],
                  ["Medication", open.medication],
                  ["HbA1c", open.hba1c],
                  ["Last fasting reading", open.last_sugar_reading ?? "-"],
                  ["Challenges", (open.biggest_challenges ?? []).join(", ")],
                  ["Commitment", open.commitment],
                  ["Join if not winner", open.join_if_not_winner],
                ] as const
              ).map(([k, v]) => (
                <div key={k}>
                  <dt className="font-bold text-navy">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
              <div>
                <dt className="font-bold text-navy">Why we should select them</dt>
                <dd className="whitespace-pre-wrap">{open.why_select_you}</dd>
              </div>
            </dl>
          </div>
        </div>
      ) : null}
    </main>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-card p-5 shadow-card">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-3xl font-extrabold text-navy">{value}</p>
    </div>
  );
}
