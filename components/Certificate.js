"use client";

import { useEffect, useState } from "react";
import { STAGES } from "../lib/data";

const NAME_KEY = "pathweights-cert-name";
const DATE_KEY = "pathweights-cert-date";

// Small deterministic hash so the verification code is stable for a given
// learner, but still looks like a real credential id.
function codeFor(name) {
  const seed = `${name.trim().toLowerCase()}|pathweights`;
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const hex = (h >>> 0).toString(16).toUpperCase().padStart(8, "0");
  return `PW-AIE-${hex.slice(0, 4)}-${hex.slice(4)}`;
}

export default function Certificate({ complete, totalTopics, xp, level }) {
  const [mounted, setMounted] = useState(false);
  const [name, setName] = useState("");
  const [date, setDate] = useState("");

  // Load the saved name and lock in the completion date the first time the
  // roadmap is finished, so the certificate reads the same on every visit.
  useEffect(() => {
    setMounted(true);
    try {
      setName(window.localStorage.getItem(NAME_KEY) || "");
      const saved = window.localStorage.getItem(DATE_KEY);
      if (saved) setDate(saved);
    } catch {}
  }, []);

  useEffect(() => {
    if (!mounted || !complete) return;
    if (!date) {
      const today = new Date().toISOString().slice(0, 10);
      setDate(today);
      try {
        window.localStorage.setItem(DATE_KEY, today);
      } catch {}
    }
  }, [mounted, complete, date]);

  const onName = (v) => {
    setName(v);
    try {
      window.localStorage.setItem(NAME_KEY, v);
    } catch {}
  };

  if (!mounted) return null;

  if (!complete) {
    return (
      <div className="cert-card cert-locked">
        <span className="cert-eyebrow mono">$ ./certificate --status</span>
        <h3 className="cert-locked-title">Certificate locked</h3>
        <p className="cert-locked-sub">
          Complete all {totalTopics} topics across the {STAGES.length} stages to unlock your
          Pathweights AI Engineer certificate. Check off every topic in the roadmap above —
          the certificate generates itself the moment the last one turns green.
        </p>
      </div>
    );
  }

  const display = name.trim() || "Your Name";
  const prettyDate = date
    ? new Date(`${date}T00:00:00`).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "";

  return (
    <div className="cert-wrap">
      <div className="cert-controls cert-noprint">
        <label className="cert-field">
          <span className="mono">recipient_name</span>
          <input
            type="text"
            value={name}
            maxLength={48}
            placeholder="Type your full name"
            onChange={(e) => onName(e.target.value)}
          />
        </label>
        <button className="btn" onClick={() => window.print()} disabled={!name.trim()}>
          {name.trim() ? "Download / print" : "Enter your name first"}
        </button>
      </div>

      <div className="certificate" id="certificate" role="img" aria-label={`Certificate for ${display}`}>
        <div className="cert-inner">
          <div className="cert-corner tl" aria-hidden="true" />
          <div className="cert-corner tr" aria-hidden="true" />
          <div className="cert-corner bl" aria-hidden="true" />
          <div className="cert-corner br" aria-hidden="true" />

          <div className="cert-brand mono">
            $ path<span>weights</span>
          </div>
          <div className="cert-kicker mono">certificate of completion</div>

          <h2 className="cert-program">AI Engineer</h2>

          <p className="cert-presented mono">this certifies that</p>
          <div className="cert-name">{display}</div>

          <p className="cert-body">
            has completed all <strong>{totalTopics} topics</strong> across the {STAGES.length}{" "}
            stages of the Pathweights curriculum — from Python foundations through deep learning,
            LLMs, and shipping models to production — earning the rank of{" "}
            <strong>{level?.name}</strong>.
          </p>

          <div className="cert-meta">
            <div className="cert-meta-item">
              <span className="mono">total_xp</span>
              <strong className="gold-text">{xp}</strong>
            </div>
            <div className="cert-meta-item">
              <span className="mono">rank</span>
              <strong>{level?.name}</strong>
            </div>
            <div className="cert-meta-item">
              <span className="mono">date</span>
              <strong>{prettyDate}</strong>
            </div>
          </div>

          <div className="cert-foot">
            <div className="cert-sig">
              <span className="cert-sig-mark mono">~/pathweights</span>
              <span className="cert-sig-label mono">self-paced · verified on device</span>
            </div>
            <div className="cert-seal" aria-hidden="true">
              <span>AI</span>
              <small>ENGINEER</small>
            </div>
            <div className="cert-id">
              <span className="cert-sig-label mono">credential id</span>
              <span className="cert-sig-mark mono">{codeFor(display)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
