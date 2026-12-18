import { useEffect, useRef, useState } from "react";

const CONFETTI_PIECES = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  left: `${(i * 3.7) % 100}%`,
  color: ["#f6c95e", "#34d399", "#f87171", "#60a5fa", "#fde68a"][i % 5],
  delay: `${(i % 7) * 0.12}s`,
  duration: `${1.8 + (i % 4) * 0.35}s`,
}));

export default function GiftReveal({
  matchName,
  wishlistNote = "",
  isAdmin = false,
  onRevealed,
}) {
  // stage: "idle" | "countdown" | "scratch" | "revealed"
  const [stage, setStage] = useState("idle");
  const [count, setCount] = useState(3);
  const canvasRef = useRef(null);
  const scratching = useRef(false);

  // 3-2-1 Countdown
  useEffect(() => {
    if (stage !== "countdown") return;
    const timer = setTimeout(() => {
      if (count <= 1) {
        setCount(0);
        setStage("scratch");
      } else {
        setCount((c) => c - 1);
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [stage, count]);

  // Draw golden scratch foil when scratch stage starts
  useEffect(() => {
    if (stage !== "scratch" || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, "#d49b27");
    grad.addColorStop(0.5, "#fde68a");
    grad.addColorStop(1, "#b45309");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#102a21";
    ctx.font = "bold 16px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("✨ Scratch Here to Reveal ✨", canvas.width / 2, canvas.height / 2 + 5);
  }, [stage]);

  const scratchAt = (clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    const ctx = canvas.getContext("2d");
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();

    // Auto-complete reveal when ~45% scratched
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let clearCount = 0;
    for (let i = 3; i < pixels.length; i += 40) {
      if (pixels[i] === 0) clearCount++;
    }
    if (clearCount / (pixels.length / 40) > 0.45) {
      setStage("revealed");
      onRevealed?.();
    }
  };

  const startCountdown = () => {
    setCount(3);
    setStage("countdown");
  };

  return (
    <div className="reveal-wrapper">
      {stage === "revealed" && (
        <div className="confetti-layer" aria-hidden="true">
          {CONFETTI_PIECES.map((p) => (
            <span
              key={p.id}
              className="confetti-piece"
              style={{
                left: p.left,
                background: p.color,
                animationDelay: p.delay,
                animationDuration: p.duration,
              }}
            />
          ))}
        </div>
      )}

      {/* Stage 1: Animated Gift Box */}
      {stage === "idle" && (
        <div className="mystery-box">
          <div className="gift-box-anim">
            <div className="gift-lid">🎀</div>
            <div className="gift-base">🎁</div>
          </div>
          <h3 style={{ marginBottom: "8px" }}>Find Out Whose Santa You Are</h3>
          <p className="panel-sub">
            {isAdmin
              ? "👑 Admin view enabled — identities stay hidden from members."
              : "🔒 Your Secret Santa identity is hidden from everyone except Admin."}
          </p>
          <button className="btn btn-gold" onClick={startCountdown}>
            Start Reveal Countdown ✨
          </button>
        </div>
      )}

      {/* Stage 2: Countdown 3-2-1 */}
      {stage === "countdown" && (
        <div className="mystery-box">
          <div className="countdown-num">{count > 0 ? count : "🎉"}</div>
          <p className="panel-sub">Unwrapping your Secret Santa match...</p>
        </div>
      )}

      {/* Stage 3: Scratch-to-Reveal Card */}
      {stage === "scratch" && (
        <div className="scratch-container">
          <div className="scratch-under">
            <div className="reveal-kicker">YOU BECOME SANTA FOR</div>
            <div className="reveal-headline">{matchName} 🎅</div>
          </div>
          <canvas
            ref={canvasRef}
            width={320}
            height={120}
            className="scratch-canvas"
            onMouseDown={() => (scratching.current = true)}
            onMouseUp={() => (scratching.current = false)}
            onMouseLeave={() => (scratching.current = false)}
            onMouseMove={(e) => scratching.current && scratchAt(e.clientX, e.clientY)}
            onTouchMove={(e) => {
              const t = e.touches[0];
              if (t) scratchAt(t.clientX, t.clientY);
            }}
          />
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ marginTop: "10px" }}
            onClick={() => {
              setStage("revealed");
              onRevealed?.();
            }}
          >
            Skip Scratch &amp; Reveal
          </button>
        </div>
      )}

      {/* Stage 4: Final Confetti Reveal */}
      {stage === "revealed" && (
        <div className="reveal-banner">
          <div className="reveal-kicker">✨ YOU BECOME SANTA FOR</div>
          <div className="reveal-headline">{matchName} 🎁</div>
          <p className="panel-sub" style={{ marginTop: "4px" }}>
            Wishlist note: {wishlistNote || "Open to festive surprises!"}
          </p>
        </div>
      )}
    </div>
  );
}