"use client";
import { useEffect, useState } from "react";
import { faq, faqCategories } from "@/config/faq";

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function FaqList() {
  const [term, setTerm] = useState("");
  const [category, setCategory] = useState("All");
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const syncHash = () => {
      const hash = window.location.hash.replace(/^#/, "");
      if (!hash) return;
      const match = faq.find((f) => slug(f.q) === hash);
      if (match) {
        setCategory("All");
        setTerm("");
        setOpenSlug(hash);
        requestAnimationFrame(() => document.getElementById(hash)?.scrollIntoView({ behavior: "smooth", block: "center" }));
      }
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  const copyLink = (id: string) => {
    const url = `${window.location.origin}${window.location.pathname}#${id}`;
    navigator.clipboard?.writeText(url).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    }).catch(() => {});
  };

  const needle = term.trim().toLowerCase();
  const found = faq.filter((f) =>
    (category === "All" || f.category === category) && `${f.q} ${f.a}`.toLowerCase().includes(needle));
  return (
    <>
      <label htmlFor="faq-search" className="eyebrow">
        <span className="eyebrow-rule" aria-hidden />
        Search questions
      </label>
      <input
        id="faq-search"
        type="search"
        className="search mt-2.5"
        placeholder="Search prizes, teams, dates..."
        value={term}
        onChange={(e) => setTerm(e.target.value)}
      />
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        {["All", ...faqCategories].map((c) => (
          <button key={c} type="button" className="chip" aria-pressed={category === c} onClick={() => setCategory(c)}>{c}</button>
        ))}
      </div>
      <p className="sr-only" role="status">{`${found.length} ${found.length === 1 ? "question" : "questions"} shown`}</p>
      <div className="mt-8 border-t border-white/10">
        {found.map((f) => {
          const id = slug(f.q);
          return (
            <details
              key={f.q}
              id={id}
              className="faq"
              open={openSlug === id ? true : undefined}
              onToggle={(e) => {
                if (e.currentTarget.open && openSlug !== id) setOpenSlug(id);
                else if (!e.currentTarget.open && openSlug === id) setOpenSlug(null);
              }}
            >
              <summary>
                <span>{f.q}</span>
                <span className="faq-plus" aria-hidden>+</span>
              </summary>
              <div className="faq-body">
                <p>{f.a}</p>
                <button
                  type="button"
                  className="mt-3 mono text-[0.65rem] uppercase tracking-[0.1em] text-muted hover:text-accent cursor-pointer"
                  onClick={() => copyLink(id)}
                >
                  {copiedId === id ? "Link copied" : "Copy link"}
                </button>
              </div>
            </details>
          );
        })}
        {!found.length && <p className="py-10 text-steel">No question matches. Other details will be announced.</p>}
      </div>
    </>
  );
}
