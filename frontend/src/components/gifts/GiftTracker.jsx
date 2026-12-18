import { useEffect, useState } from "react";
import { api, isApiConfigured } from "../../services/api";

const STEPS = [
  { id: "DECIDING", label: "Deciding", icon: "🤔", desc: "Picking the perfect gift" },
  { id: "BOUGHT", label: "Bought", icon: "🛍️", desc: "Ordered or purchased" },
  { id: "WRAPPED", label: "Wrapped", icon: "🎀", desc: "Festive wrap ready" },
  { id: "DELIVERED", label: "Delivered", icon: "🎉", desc: "Gift exchanged!" },
];

export default function GiftTracker({ groupId = "local", santaName = "me", onStatusChange }) {
  const storageKey = `sss_gift_status_${groupId}_${santaName}`;
  const [stepIdx, setStepIdx] = useState(() => {
    const saved = localStorage.getItem(storageKey);
    const idx = STEPS.findIndex((s) => s.id === saved);
    return idx >= 0 ? idx : 0;
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    localStorage.setItem(storageKey, STEPS[stepIdx].id);
  }, [storageKey, stepIdx]);

  const progressPct = Math.round((stepIdx / (STEPS.length - 1)) * 100);

  const handleSelectStep = async (idx) => {
    const step = STEPS[idx];
    setStepIdx(idx);

    if (isApiConfigured && groupId) {
      setSaving(true);
      try {
        await api.updateGiftStatus(groupId, step.id);
      } catch {
        // Status stays saved locally if backend isn't reachable
      } finally {
        setSaving(false);
      }
    }

    onStatusChange?.(step);
  };

  return (
    <div>
      <div className="card-head-row" style={{ marginBottom: "8px", flexWrap: "wrap", gap: "6px" }}>
        <span className="rule-desc">
          {STEPS[stepIdx].icon} <strong>{STEPS[stepIdx].label}</strong> — {STEPS[stepIdx].desc}
          {saving ? " (syncing...)" : ""}
        </span>
        <span className="status-badge">{progressPct}% Complete</span>
      </div>

      <div className="progress-track" style={{ marginBottom: "12px" }}>
        <div className="progress-fill" style={{ width: `${progressPct}%` }} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: "8px" }}>
        {STEPS.map((step, idx) => {
          const done = idx < stepIdx;
          const active = idx === stepIdx;
          return (
            <button
              key={step.id}
              type="button"
              className={`pill-toggle ${idx <= stepIdx ? "active" : ""}`}
              onClick={() => handleSelectStep(idx)}
              style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "4px" }}
            >
              <span>{done ? "✅" : active ? step.icon : "○"}</span>
              <span>{step.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
