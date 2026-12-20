import crypto from "node:crypto";

export function generateInviteCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i++) {
    out += chars[crypto.randomInt(0, chars.length)];
  }
  return out;
}

export function solvePairing(memberIds, exclusions = {}) {
  if (memberIds.length < 3) return null;
  const shuffle = (arr) => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = crypto.randomInt(0, i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const givers = shuffle(memberIds);
  const used = new Set();
  const assignment = {};

  function backtrack(idx) {
    if (idx === givers.length) return true;
    const giver = givers[idx];
    const blocked = new Set([giver, ...(exclusions[giver] || [])]);
    const candidates = shuffle(
      memberIds.filter((m) => !used.has(m) && !blocked.has(m))
    );
    for (const receiver of candidates) {
      assignment[giver] = receiver;
      used.add(receiver);
      if (backtrack(idx + 1)) return true;
      used.delete(receiver);
      delete assignment[giver];
    }
    return false;
  }

  return backtrack(0) ? assignment : null;
}

export function repairPairingAfterDropout(currentPairing, droppedId, exclusions = {}) {
  if (!currentPairing || !(droppedId in currentPairing)) {
    return { pairing: null, strategy: null, changed: [] };
  }
  const remaining = Object.keys(currentPairing).filter((id) => id !== droppedId);
  if (remaining.length < 3) {
    return { pairing: null, strategy: null, changed: [] };
  }

  const isAllowed = (giver, receiver) => {
    if (!giver || !receiver || giver === receiver) return false;
    return !new Set(exclusions[giver] || []).has(receiver);
  };

  const santaOfDropped = Object.entries(currentPairing).find(
    ([g, r]) => r === droppedId && g !== droppedId
  )?.[0];
  const receiverOfDropped = currentPairing[droppedId];
  const base = {};
  for (const id of remaining) base[id] = currentPairing[id];

  // 1. Direct patch (1 change)
  if (santaOfDropped && receiverOfDropped && isAllowed(santaOfDropped, receiverOfDropped)) {
    return {
      pairing: { ...base, [santaOfDropped]: receiverOfDropped },
      strategy: "DIRECT_PATCH",
      changed: [santaOfDropped],
    };
  }

  // 2. Minimal swap (2 changes)
  if (santaOfDropped && receiverOfDropped) {
    for (const otherGiver of remaining) {
      if (otherGiver === santaOfDropped) continue;
      const otherReceiver = base[otherGiver];
      if (!otherReceiver || otherReceiver === receiverOfDropped) continue;
      if (
        isAllowed(santaOfDropped, otherReceiver) &&
        isAllowed(otherGiver, receiverOfDropped)
      ) {
        return {
          pairing: {
            ...base,
            [santaOfDropped]: otherReceiver,
            [otherGiver]: receiverOfDropped,
          },
          strategy: "MINIMAL_SWAP",
          changed: [santaOfDropped, otherGiver],
        };
      }
    }
  }

  // 3. Safe re-draw fallback
  const redrawn = solvePairing(remaining, exclusions);
  if (!redrawn) return { pairing: null, strategy: null, changed: [] };
  const changed = remaining.filter((g) => base[g] !== redrawn[g]);
  return { pairing: redrawn, strategy: "SAFE_REDRAW", changed };
}

export function isGroupAdmin(group, userId, allowCoAdmin = false) {
  if (!group || !userId) return false;
  if (group.admin_user_id === userId) return true;
  if (allowCoAdmin && (group.co_admin_ids || []).includes(userId)) return true;
  return false;
}
