// "use client";

// import { useEffect, useRef, useState } from "react";

// export default function SwingGame() {
//   const canvasRef = useRef(null);
//   const gameRef = useRef(null);
//   const [score, setScore] = useState(0);
//   const [best, setBest] = useState(0);
//   const [status, setStatus] = useState("Press Start, then hold to fire a web.");

//   useEffect(() => {
//     const canvas = canvasRef.current;
//     const ctx = canvas?.getContext("2d");
//     if (!canvas || !ctx) return;

//     const GRAVITY = 0.32;

//     const g = {
//       w: 0, h: 0,
//       px: 0, py: 0, vx: 0, vy: 0,
//       rope: null, holding: false,
//       anchors: [], items: [], trail: [],
//       camX: 0, nextAnchorX: 0, nextItemX: 0,
//       frame: 0, packets: 0, shown: 0,
//       running: false, over: false, raf: 0,
//       bestScore: 0,
//     };
//     gameRef.current = g;

//     function populate() {
//       const limit = g.camX + g.w + 320;
//       while (g.nextAnchorX < limit) {
//         g.anchors.push({
//           x: g.nextAnchorX,
//           y: 30 + Math.random() * Math.max(30, g.h * 0.22),
//         });
//         g.nextAnchorX += 130 + Math.random() * 90;
//       }
//       while (g.nextItemX < limit) {
//         const chance = Math.min(0.25 + g.frame / 6000, 0.55);
//         const threat = Math.random() < chance;
//         g.items.push({
//           x: g.nextItemX,
//           y: g.h * 0.38 + Math.random() * g.h * 0.45,
//           type: threat ? "threat" : "packet",
//           r: threat ? 11 : 7,
//         });
//         g.nextItemX += 170 + Math.random() * 140;
//       }
//     }

//     function pickAnchor() {
//       let best = null;
//       let bestScore = Infinity;
//       for (const a of g.anchors) {
//         const dx = a.x - g.px;
//         const dy = a.y - g.py;
//         if (dy > -30) continue;
//         if (dx < -20 || dx > 260) continue;
//         const d = Math.hypot(dx, dy);
//         if (d > 300) continue;
//         const s = Math.abs(dx - 90) + Math.abs(dy) * 0.3;
//         if (s < bestScore) { bestScore = s; best = a; }
//       }
//       return best;
//     }

//     function reset() {
//       g.anchors = [];
//       g.items = [];
//       g.trail = [];
//       g.rope = null;
//       g.holding = false;
//       g.frame = 0;
//       g.packets = 0;
//       g.shown = 0;
//       g.px = 70;
//       g.py = g.h * 0.4;
//       g.vx = 3;
//       g.vy = 0;
//       g.camX = g.px - g.w * 0.3;
//       g.anchors.push({ x: 120, y: 50 });
//       g.nextAnchorX = 120 + 150;
//       g.nextItemX = 420;
//       populate();
//     }

//     function press() {
//       if (!g.running) return;
//       g.holding = true;
//       if (g.rope) return;
//       const a = pickAnchor();
//       if (a) {
//         const len = Math.max(60, Math.hypot(a.x - g.px, a.y - g.py));
//         g.rope = { a, len };
//       }
//     }

//     function release() {
//       if (!g.holding) return;
//       g.holding = false;
//       g.rope = null;
//     }

//     function endRound() {
//       g.running = false;
//       g.over = true;
//       g.rope = null;
//       const finalScore = Math.floor((g.px - 70) / 40) + g.packets * 5;
//       if (finalScore > g.bestScore) {
//         g.bestScore = finalScore;
//         setBest(finalScore);
//       }
//       setStatus(`Signal lost. Final score ${finalScore}. Try again?`);
//       draw();
//     }

//     function step() {
//       g.frame += 1;

//       g.vy += GRAVITY;
//       if (g.rope) g.vx += 0.025;
//       else if (g.vx < 2.2) g.vx += 0.03;
//       g.vx *= 0.999;

//       g.px += g.vx;
//       g.py += g.vy;

//       if (g.rope) {
//         const { a, len } = g.rope;
//         const dx = g.px - a.x;
//         const dy = g.py - a.y;
//         const d = Math.hypot(dx, dy) || 1;
//         if (d > len) {
//           const nx = dx / d;
//           const ny = dy / d;
//           g.px = a.x + nx * len;
//           g.py = a.y + ny * len;
//           const vn = g.vx * nx + g.vy * ny;
//           if (vn > 0) {
//             g.vx -= vn * nx;
//             g.vy -= vn * ny;
//           }
//         }
//       }

//       g.vx = Math.min(g.vx, 9);
//       g.vy = Math.max(-12, Math.min(g.vy, 14));

//       if (g.py < 10) { g.py = 10; g.vy = Math.abs(g.vy) * 0.3; }

//       g.trail.push({ x: g.px, y: g.py });
//       if (g.trail.length > 16) g.trail.shift();

//       g.camX = Math.max(g.camX, g.px - g.w * 0.3);
//       populate();

//       g.anchors = g.anchors.filter((a) => a.x > g.camX - 160 || (g.rope && g.rope.a === a));
//       g.items = g.items.filter((it) => it.x > g.camX - 60);

//       for (const it of g.items) {
//         if (Math.hypot(it.x - g.px, it.y - g.py) < it.r + 8) {
//           if (it.type === "threat") { endRound(); return false; }
//           it.taken = true;
//           g.packets += 1;
//         }
//       }
//       g.items = g.items.filter((it) => !it.taken);

//       if (g.py > g.h + 20) { endRound(); return false; }

//       const sc = Math.floor((g.px - 70) / 40) + g.packets * 5;
//       if (sc !== g.shown) { g.shown = sc; setScore(sc); }
//       return true;
//     }

//     function drawAgent(x, y) {
//       const roped = !!g.rope;
//       const lean = roped
//         ? Math.atan2(g.rope.a.y - g.py, g.rope.a.x - g.px) + Math.PI / 2
//         : Math.atan2(g.vy, g.vx) * 0.6;
//       const kick = roped ? 0.15 : Math.sin(g.frame / 5) * 0.55;

//       ctx.save();
//       ctx.translate(x, y);
//       ctx.rotate(lean);
//       ctx.lineCap = "round";
//       ctx.lineJoin = "round";
//       ctx.shadowColor = "#00e5ff";
//       ctx.shadowBlur = 10;

//       // legs
//       ctx.strokeStyle = "#13264d";
//       ctx.lineWidth = 4.5;
//       ctx.beginPath();
//       ctx.moveTo(-2, 6);
//       ctx.lineTo(-5 - kick * 6, 17);
//       ctx.moveTo(2, 6);
//       ctx.lineTo(5 + kick * 6, 17);
//       ctx.stroke();

//       // rear arm
//       ctx.beginPath();
//       ctx.moveTo(-3, -4);
//       ctx.lineTo(roped ? -9 : -10 - kick * 4, roped ? 3 : 4 + kick * 4);
//       ctx.stroke();

//       // torso
//       ctx.fillStyle = "#0b1226";
//       ctx.strokeStyle = "#00e5ff";
//       ctx.lineWidth = 1.4;
//       ctx.beginPath();
//       ctx.moveTo(-6, -6);
//       ctx.lineTo(6, -6);
//       ctx.lineTo(4, 8);
//       ctx.lineTo(-4, 8);
//       ctx.closePath();
//       ctx.fill();
//       ctx.stroke();

//       // chest light
//       ctx.fillStyle = "#35ff9b";
//       ctx.shadowColor = "#35ff9b";
//       ctx.beginPath();
//       ctx.arc(0, 0, 2, 0, Math.PI * 2);
//       ctx.fill();

//       // front arm: reaches up toward the web when swinging
//       ctx.shadowColor = "#00e5ff";
//       ctx.strokeStyle = "#13264d";
//       ctx.lineWidth = 4.5;
//       ctx.beginPath();
//       ctx.moveTo(3, -4);
//       ctx.lineTo(roped ? 4 : 11 + kick * 3, roped ? -17 : -8 + kick * 3);
//       ctx.stroke();

//       // head + visor
//       ctx.fillStyle = "#0b1226";
//       ctx.strokeStyle = "#00e5ff";
//       ctx.lineWidth = 1.4;
//       ctx.beginPath();
//       ctx.arc(0, -12, 6, 0, Math.PI * 2);
//       ctx.fill();
//       ctx.stroke();

//       ctx.fillStyle = "#00e5ff";
//       ctx.shadowBlur = 8;
//       ctx.fillRect(-1, -14, 6.5, 3);

//       ctx.restore();
//     }

//     function draw() {
//       const { w, h } = g;
//       ctx.clearRect(0, 0, w, h);

//       const bg = ctx.createLinearGradient(0, 0, 0, h);
//       bg.addColorStop(0, "#050914");
//       bg.addColorStop(1, "#0b1530");
//       ctx.fillStyle = bg;
//       ctx.fillRect(0, 0, w, h);

//       // scrolling grid
//       ctx.strokeStyle = "rgba(0,229,255,.07)";
//       ctx.lineWidth = 1;
//       const gx = -((g.camX * 0.6) % 36);
//       for (let x = gx; x < w; x += 36) {
//         ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
//       }
//       for (let y = 0; y < h; y += 36) {
//         ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
//       }

//       // parallax skyline
//       const par = g.camX * 0.35;
//       ctx.fillStyle = "rgba(20,36,70,.8)";
//       const first = Math.floor(par / 46);
//       for (let i = -1; i < w / 46 + 2; i++) {
//         const idx = first + i;
//         const bh = 40 + ((((idx * 7919) % 13) + 13) % 13) * 9;
//         ctx.fillRect(idx * 46 - par, h - bh, 40, bh);
//       }

//       const sx = (x) => x - g.camX;

//       // anchors
//       const target = g.running && !g.rope ? pickAnchor() : null;
//       for (const a of g.anchors) {
//         const isTarget = a === target;
//         ctx.strokeStyle = isTarget ? "#00e5ff" : "rgba(230,237,246,.45)";
//         ctx.lineWidth = isTarget ? 2 : 1;
//         ctx.beginPath(); ctx.arc(sx(a.x), a.y, isTarget ? 9 : 6, 0, Math.PI * 2); ctx.stroke();
//         ctx.fillStyle = isTarget ? "#00e5ff" : "rgba(230,237,246,.7)";
//         ctx.beginPath(); ctx.arc(sx(a.x), a.y, 2.5, 0, Math.PI * 2); ctx.fill();
//       }

//       // items
//       const pulse = 1 + Math.sin(g.frame / 8) * 0.12;
//       for (const it of g.items) {
//         const x = sx(it.x);
//         if (it.type === "threat") {
//           ctx.fillStyle = "#ff2d4f";
//           ctx.shadowColor = "#ff2d4f";
//           ctx.shadowBlur = 12;
//           ctx.beginPath();
//           ctx.moveTo(x, it.y - it.r * pulse);
//           ctx.lineTo(x + it.r * pulse, it.y);
//           ctx.lineTo(x, it.y + it.r * pulse);
//           ctx.lineTo(x - it.r * pulse, it.y);
//           ctx.closePath();
//           ctx.fill();
//           ctx.shadowBlur = 0;
//           ctx.strokeStyle = "rgba(255,45,79,.5)";
//           ctx.beginPath(); ctx.arc(x, it.y, it.r + 6, 0, Math.PI * 2); ctx.stroke();
//         } else {
//           ctx.fillStyle = "#35ff9b";
//           ctx.shadowColor = "#35ff9b";
//           ctx.shadowBlur = 10;
//           ctx.fillRect(x - it.r * 0.7, it.y - it.r * 0.7, it.r * 1.4 * pulse, it.r * 1.4 * pulse);
//           ctx.shadowBlur = 0;
//         }
//       }

//       // trail
//       for (let i = 0; i < g.trail.length; i++) {
//         const t = g.trail[i];
//         ctx.fillStyle = `rgba(0,229,255,${(i / g.trail.length) * 0.35})`;
//         ctx.beginPath(); ctx.arc(sx(t.x), t.y, 2 + (i / g.trail.length) * 4, 0, Math.PI * 2); ctx.fill();
//       }

//       // web strand
//       if (g.rope) {
//         ctx.strokeStyle = "rgba(230,237,246,.95)";
//         ctx.lineWidth = 1.6;
//         ctx.shadowColor = "#e6edf6";
//         ctx.shadowBlur = 6;
//         ctx.beginPath();
//         ctx.moveTo(sx(g.rope.a.x), g.rope.a.y);
//         ctx.lineTo(sx(g.px), g.py);
//         ctx.stroke();
//         ctx.shadowBlur = 0;
//       }

//       // player character
//       drawAgent(sx(g.px), g.py);

//       // packets HUD
//       ctx.fillStyle = "#35ff9b";
//       ctx.font = "600 11px monospace";
//       ctx.textAlign = "left";
//       ctx.fillText(`PACKETS ${g.packets}`, 12, h - 12);

//       if (!g.running) {
//         ctx.fillStyle = "rgba(5,8,15,.72)";
//         ctx.fillRect(0, 0, w, h);
//         ctx.fillStyle = "#e6edf6";
//         ctx.textAlign = "center";
//         ctx.font = "600 15px sans-serif";
//         ctx.fillText(g.over ? "Signal lost — try again?" : "Start , When you are ready! ", w / 2, h / 2);
//       }
//     }

//     function loop() {
//       if (!g.running) return;
//       if (step()) {
//         draw();
//         g.raf = requestAnimationFrame(loop);
//       }
//     }

//     function resize() {
//       const b = canvas.getBoundingClientRect();
//       const ratio = Math.min(window.devicePixelRatio || 1, 2);
//       g.w = b.width;
//       g.h = b.height;
//       canvas.width = Math.round(b.width * ratio);
//       canvas.height = Math.round(b.height * ratio);
//       ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
//       if (!g.running) {
//         reset();
//         draw();
//       }
//     }

//     g.press = press;
//     g.release = release;
//     g.start = () => {
//       cancelAnimationFrame(g.raf);
//       reset();
//       g.over = false;
//       g.running = true;
//       // begin attached to the first anchor so the round opens with a swing
//       const a = g.anchors[0];
//       g.rope = { a, len: Math.max(60, Math.hypot(a.x - g.px, a.y - g.py)) };
//       setScore(0);
//       setStatus("Hold to fire a web. Release to launch. Grab green, dodge red.");
//       g.raf = requestAnimationFrame(loop);
//     };

//     function isTyping() {
//       return ["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement?.tagName);
//     }
//     function isSwingKey(e) {
//       const k = e.key.toLowerCase();
//       return e.code === "Space" || e.key === "ArrowUp" || k === "w";
//     }
//     function onKeyDown(e) {
//       if (!g.running || isTyping() || !isSwingKey(e)) return;
//       e.preventDefault();
//       if (!e.repeat) press();
//     }
//     function onKeyUp(e) {
//       if (!g.running || !isSwingKey(e)) return;
//       release();
//     }
//     function onDown(e) { e.preventDefault(); press(); }
//     function onUp() { release(); }

//     resize();
//     const ro = new ResizeObserver(() => resize());
//     ro.observe(canvas);
//     window.addEventListener("resize", resize);
//     window.addEventListener("keydown", onKeyDown);
//     window.addEventListener("keyup", onKeyUp);
//     canvas.addEventListener("pointerdown", onDown);
//     canvas.addEventListener("pointerup", onUp);
//     canvas.addEventListener("pointerleave", onUp);
//     canvas.addEventListener("pointercancel", onUp);

//     return () => {
//       ro.disconnect();
//       cancelAnimationFrame(g.raf);
//       window.removeEventListener("resize", resize);
//       window.removeEventListener("keydown", onKeyDown);
//       window.removeEventListener("keyup", onKeyUp);
//       canvas.removeEventListener("pointerdown", onDown);
//       canvas.removeEventListener("pointerup", onUp);
//       canvas.removeEventListener("pointerleave", onUp);
//       canvas.removeEventListener("pointercancel", onUp);
//     };
//   }, []);

//   return (
//     <article className="panel game-panel">
//       <div className="panel-heading">
//         <div>
//           <p className="eyebrow">WEB SWING · BROWSER GAME</p>
//           <h3>Web Runner</h3>
//         </div>
//         <div className="game-score">
//           SCORE<strong>{String(score).padStart(2, "0")}</strong>
//           <small className="best-score">BEST {String(best).padStart(2, "0")}</small>
//         </div>
//       </div>

//       <canvas
//         ref={canvasRef}
//         className="game-canvas"
//         aria-label="Hold to fire a web and swing between anchor nodes. Collect green packets and avoid red firewalls."
//       />

//       <p className="game-status" aria-live="polite">{status}</p>

//       <div className="game-controls">
//         <button
//           className="button button-outline swing-button"
//           type="button"
//           onPointerDown={(e) => { e.preventDefault(); gameRef.current?.press(); }}
//           onPointerUp={() => gameRef.current?.release()}
//           onPointerLeave={() => gameRef.current?.release()}
//           onPointerCancel={() => gameRef.current?.release()}
//         >
//           Hold to swing
//         </button>
//         <button className="button button-solid" type="button" onClick={() => gameRef.current?.start()}>
//           Start game
//         </button>
//       </div>

//       <p className="fine-print">
//         Hold mouse, Space, ↑ or W to fire a web. Release to launch. On touchscreens, press and hold the canvas or the swing button.
//       </p>
//     </article>
//   );
// }




"use client";

import { useEffect, useRef, useState } from "react";

export default function SwingGame() {
  const canvasRef = useRef(null);
  const gameRef = useRef(null);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [status, setStatus] = useState("Press Start, then hold to fire a web.");

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const GRAVITY = 0.32;

    const g = {
      w: 0, h: 0,
      px: 0, py: 0, vx: 0, vy: 0,
      rope: null, holding: false,
      anchors: [], items: [], trail: [],
      camX: 0, nextAnchorX: 0, nextItemX: 0,
      frame: 0, packets: 0, shown: 0,
      running: false, over: false, raf: 0,
      bestScore: 0,
    };
    gameRef.current = g;

    function populate() {
      const limit = g.camX + g.w + 320;
      while (g.nextAnchorX < limit) {
        g.anchors.push({
          x: g.nextAnchorX,
          y: 30 + Math.random() * Math.max(30, g.h * 0.22),
        });
        g.nextAnchorX += 130 + Math.random() * 90;
      }
      while (g.nextItemX < limit) {
        const chance = Math.min(0.25 + g.frame / 6000, 0.55);
        const threat = Math.random() < chance;
        g.items.push({
          x: g.nextItemX,
          y: g.h * 0.38 + Math.random() * g.h * 0.45,
          type: threat ? "threat" : "packet",
          r: threat ? 11 : 7,
        });
        g.nextItemX += 170 + Math.random() * 140;
      }
    }

    function pickAnchor() {
      let best = null;
      let bestScore = Infinity;
      for (const a of g.anchors) {
        const dx = a.x - g.px;
        const dy = a.y - g.py;
        if (dy > -30) continue;
        if (dx < -20 || dx > 260) continue;
        const d = Math.hypot(dx, dy);
        if (d > 300) continue;
        const s = Math.abs(dx - 90) + Math.abs(dy) * 0.3;
        if (s < bestScore) { bestScore = s; best = a; }
      }
      return best;
    }

    function reset() {
      g.anchors = [];
      g.items = [];
      g.trail = [];
      g.rope = null;
      g.holding = false;
      g.frame = 0;
      g.packets = 0;
      g.shown = 0;
      g.px = 70;
      g.py = g.h * 0.4;
      g.vx = 3;
      g.vy = 0;
      g.camX = g.px - g.w * 0.3;
      g.anchors.push({ x: 120, y: 50 });
      g.nextAnchorX = 120 + 150;
      g.nextItemX = 420;
      populate();
    }

    function press() {
      if (!g.running) return;
      g.holding = true;
      if (g.rope) return;
      const a = pickAnchor();
      if (a) {
        const len = Math.max(60, Math.hypot(a.x - g.px, a.y - g.py));
        g.rope = { a, len };
      }
    }

    function release() {
      if (!g.holding) return;
      g.holding = false;
      g.rope = null;
    }

    function endRound() {
      g.running = false;
      g.over = true;
      g.rope = null;
      const finalScore = Math.floor((g.px - 70) / 40) + g.packets * 5;
      if (finalScore > g.bestScore) {
        g.bestScore = finalScore;
        setBest(finalScore);
      }
      setStatus(`Signal lost. Final score ${finalScore}. Try again?`);
      draw();
    }

    function step() {
      g.frame += 1;

      g.vy += GRAVITY;
      if (g.rope) g.vx += 0.025;
      else if (g.vx < 2.2) g.vx += 0.03;
      g.vx *= 0.999;

      g.px += g.vx;
      g.py += g.vy;

      if (g.rope) {
        const { a, len } = g.rope;
        const dx = g.px - a.x;
        const dy = g.py - a.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d > len) {
          const nx = dx / d;
          const ny = dy / d;
          g.px = a.x + nx * len;
          g.py = a.y + ny * len;
          const vn = g.vx * nx + g.vy * ny;
          if (vn > 0) {
            g.vx -= vn * nx;
            g.vy -= vn * ny;
          }
        }
      }

      g.vx = Math.min(g.vx, 9);
      g.vy = Math.max(-12, Math.min(g.vy, 14));

      if (g.py < 10) { g.py = 10; g.vy = Math.abs(g.vy) * 0.3; }

      g.trail.push({ x: g.px, y: g.py });
      if (g.trail.length > 16) g.trail.shift();

      g.camX = Math.max(g.camX, g.px - g.w * 0.3);
      populate();

      g.anchors = g.anchors.filter((a) => a.x > g.camX - 160 || (g.rope && g.rope.a === a));
      g.items = g.items.filter((it) => it.x > g.camX - 60);

      for (const it of g.items) {
        if (Math.hypot(it.x - g.px, it.y - g.py) < it.r + 8) {
          if (it.type === "threat") { endRound(); return false; }
          it.taken = true;
          g.packets += 1;
        }
      }
      g.items = g.items.filter((it) => !it.taken);

      if (g.py > g.h + 20) { endRound(); return false; }

      const sc = Math.floor((g.px - 70) / 40) + g.packets * 5;
      if (sc !== g.shown) { g.shown = sc; setScore(sc); }
      return true;
    }

    function drawAgent(x, y) {
      const roped = !!g.rope;
      const lean = roped
        ? Math.atan2(g.rope.a.y - g.py, g.rope.a.x - g.px) + Math.PI / 2
        : Math.atan2(g.vy, g.vx) * 0.6;
      const kick = roped ? 0.15 : Math.sin(g.frame / 5) * 0.55;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(lean);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      // Soft glow around the swinging hero
      ctx.shadowColor = "#00d9ff";
      ctx.shadowBlur = 10;

      // Legs: blue suit with red boots
      ctx.strokeStyle = "#174b9b";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-2, 5);
      ctx.lineTo(-7 - kick * 5, 13);
      ctx.lineTo(-9 - kick * 5, 18);
      ctx.moveTo(2, 5);
      ctx.lineTo(7 + kick * 5, 13);
      ctx.lineTo(9 + kick * 5, 18);
      ctx.stroke();

      ctx.shadowBlur = 4;
      ctx.strokeStyle = "#e52b3b";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-9 - kick * 5, 16);
      ctx.lineTo(-9 - kick * 5, 19);
      ctx.moveTo(9 + kick * 5, 16);
      ctx.lineTo(9 + kick * 5, 19);
      ctx.stroke();

      // Rear arm
      ctx.strokeStyle = "#174b9b";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-4, -4);
      ctx.lineTo(roped ? -11 : -12 - kick * 3, roped ? 1 : 5 + kick * 3);
      ctx.stroke();
      ctx.fillStyle = "#e52b3b";
      ctx.beginPath();
      ctx.arc(roped ? -11 : -12 - kick * 3, roped ? 1 : 5 + kick * 3, 2.7, 0, Math.PI * 2);
      ctx.fill();

      // Blue torso with a red shoulder/chest panel
      ctx.fillStyle = "#174b9b";
      ctx.strokeStyle = "#0b1c43";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-6, -7);
      ctx.quadraticCurveTo(-8, -4, -5, 7);
      ctx.lineTo(5, 7);
      ctx.quadraticCurveTo(8, -4, 6, -7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#e52b3b";
      ctx.beginPath();
      ctx.moveTo(-5, -7);
      ctx.lineTo(5, -7);
      ctx.lineTo(3, 1);
      ctx.lineTo(0, 4);
      ctx.lineTo(-3, 1);
      ctx.closePath();
      ctx.fill();

      // Small web pattern on the chest
      ctx.strokeStyle = "rgba(255,255,255,.75)";
      ctx.lineWidth = 0.55;
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(0, 2);
      ctx.moveTo(-4, -4);
      ctx.lineTo(4, -1);
      ctx.moveTo(4, -4);
      ctx.lineTo(-4, -1);
      ctx.moveTo(-3, -5);
      ctx.quadraticCurveTo(0, -3, 3, -5);
      ctx.stroke();

      // Front arm reaches upward to hold the web while swinging
      ctx.strokeStyle = "#174b9b";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(4, -5);
      ctx.lineTo(roped ? 5 : 11 + kick * 3, roped ? -13 : -8 + kick * 3);
      ctx.stroke();

      // Red glove
      ctx.fillStyle = "#e52b3b";
      ctx.beginPath();
      ctx.arc(roped ? 5 : 11 + kick * 3, roped ? -13 : -8 + kick * 3, 3, 0, Math.PI * 2);
      ctx.fill();

      // Masked head
      ctx.shadowColor = "#e52b3b";
      ctx.shadowBlur = 7;
      ctx.fillStyle = "#e52b3b";
      ctx.strokeStyle = "#8e1728";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, -12, 6.2, 7.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Expressive white mask lenses
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(-5, -14);
      ctx.quadraticCurveTo(-2, -16, -1, -12);
      ctx.lineTo(-3, -10);
      ctx.quadraticCurveTo(-5, -11, -5, -14);
      ctx.moveTo(5, -14);
      ctx.quadraticCurveTo(2, -16, 1, -12);
      ctx.lineTo(3, -10);
      ctx.quadraticCurveTo(5, -11, 5, -14);
      ctx.fill();

      // Fine web lines across the mask
      ctx.strokeStyle = "rgba(80,12,28,.75)";
      ctx.lineWidth = 0.45;
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(0, -6);
      ctx.moveTo(-5, -15);
      ctx.lineTo(5, -9);
      ctx.moveTo(5, -15);
      ctx.lineTo(-5, -9);
      ctx.stroke();

      ctx.restore();
    }

    function draw() {
      const { w, h } = g;
      ctx.clearRect(0, 0, w, h);

      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#050914");
      bg.addColorStop(1, "#0b1530");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Clearly visible twinkling stars, drawn above the city and overlay.
const starHash = (n) => {
  const v = Math.sin(n * 127.1 + 39.7) * 43758.5453;
  return v - Math.floor(v);
};

const starOffset = (g.camX * 0.08) % 48;
const firstStar = Math.floor((g.camX * 0.08) / 48) - 1;

for (
  let i = firstStar;
  i < firstStar + Math.ceil(w / 48) + 3;
  i++
) {
  const starX = i * 48 - starOffset + starHash(i + 1) * 30;
  const starY = 12 + starHash(i + 2) * Math.max(20, h * 0.43);
  const twinkle =
    0.65 + (Math.sin(g.frame * 0.075 + i * 2.1) + 1) * 0.17;
  const radius = 1 + starHash(i + 3) * 1.1;

  ctx.globalAlpha = twinkle;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(starX, starY, radius, 0, Math.PI * 2);
  ctx.fill();

  if (radius > 1.5) {
    ctx.globalAlpha = twinkle * 0.65;
    ctx.fillRect(starX - 3, starY - 0.5, 6, 1);
    ctx.fillRect(starX - 0.5, starY - 3, 1, 6);
  }
}

// Visible crescent moon above the skyline and start-screen overlay.
ctx.globalAlpha = 1;
const moonX = w * 0.82;
const moonY = Math.max(30, h * 0.17);

ctx.save();

ctx.shadowColor = "rgba(190,220,255,.8)";
ctx.shadowBlur = 22;
ctx.fillStyle = "#f4f7ff";
ctx.beginPath();
ctx.arc(moonX, moonY, 12, 0, Math.PI * 2);
ctx.fill();

ctx.shadowBlur = 0;
ctx.fillStyle = "#050914";
ctx.beginPath();
ctx.arc(moonX + 6, moonY - 5, 10.5, 0, Math.PI * 2);
ctx.fill();

ctx.restore();
ctx.globalAlpha = 1;

      // Procedural night-time city skyline with layered parallax buildings
      // Deterministic values keep building shapes and window lights stable as the camera moves.
      const skylineHash = (n, seed = 0) => {
        const v = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453;
        return v - Math.floor(v);
      };

      const drawSkylineLayer = (parallax, cellWidth, baseY, maxHeight, seed, near) => {
        const offset = g.camX * parallax;
        const first = Math.floor(offset / cellWidth) - 1;
        const last = Math.ceil((offset + w) / cellWidth) + 1;

        for (let i = first; i <= last; i++) {
          const rand = (n) => skylineHash(n, seed);
          const buildingWidth = cellWidth * (0.68 + rand(i + 1) * 0.25);
          const x = i * cellWidth - offset + (cellWidth - buildingWidth) / 2;
          const height = maxHeight * (0.42 + rand(i + 2) * 0.58);
          const top = baseY - height;
          const shade = Math.floor(15 + rand(i + 3) * 17);

          // Building body and subtle glass gradient
          const facade = ctx.createLinearGradient(x, top, x + buildingWidth, baseY);
          facade.addColorStop(0, `rgb(${shade},${shade + 8},${shade + 25})`);
          facade.addColorStop(0.55, `rgb(${shade + 3},${shade + 12},${shade + 32})`);
          facade.addColorStop(1, `rgb(${Math.max(8, shade - 5)},${shade},${shade + 20})`);
          ctx.fillStyle = facade;
          ctx.fillRect(x, top, buildingWidth, height);

          // Roofline, side edge and a few architectural setbacks
          ctx.fillStyle = near ? "rgba(93,133,180,.22)" : "rgba(93,133,180,.13)";
          ctx.fillRect(x, top, buildingWidth, 2);
          ctx.fillRect(x + buildingWidth - 2, top, 2, height);
          if (rand(i + 4) > 0.48) {
            const crownW = buildingWidth * (0.3 + rand(i + 5) * 0.35);
            const crownH = 7 + rand(i + 6) * 16;
            ctx.fillStyle = `rgba(18,32,57,${near ? 0.95 : 0.8})`;
            ctx.fillRect(x + (buildingWidth - crownW) / 2, top - crownH, crownW, crownH);
          }
          if (rand(i + 7) > 0.72) {
            ctx.strokeStyle = "rgba(111,159,205,.42)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(x + buildingWidth * 0.5, top - 15);
            ctx.lineTo(x + buildingWidth * 0.5, top);
            ctx.stroke();
            ctx.fillStyle = "rgba(255,85,85,.7)";
            ctx.fillRect(x + buildingWidth * 0.5 - 1, top - 16, 2, 2);
          }

          // Repeating window grid with a stable mix of warm lit and dark windows
          const columns = Math.max(2, Math.floor(buildingWidth / (near ? 12 : 15)));
          const rows = Math.max(2, Math.floor((height - 15) / (near ? 17 : 20)));
          const padX = 6;
          const usableW = buildingWidth - padX * 2;
          const windowW = Math.min(5, usableW / columns * 0.48);
          const windowH = near ? 7 : 6;
          for (let row = 0; row < rows; row++) {
            for (let col = 0; col < columns; col++) {
              const light = rand(i * 997 + row * 71 + col * 19 + seed * 13);
              if (light < (near ? 0.48 : 0.3)) continue;
              const wx = x + padX + col * (usableW / columns) + 2;
              const wy = top + 12 + row * (near ? 17 : 20);
              if (wy + windowH > baseY - 5) continue;
              ctx.fillStyle = light > 0.91
                ? "rgba(120,211,255,.82)"
                : `rgba(255, ${near ? 190 : 174}, ${near ? 105 : 85}, ${near ? 0.72 : 0.48})`;
              ctx.fillRect(wx, wy, windowW, windowH);
            }
          }

          // Occasional illuminated rooftop signage and vertical facade accents
          if (near && rand(i + 8) > 0.76) {
            ctx.fillStyle = "rgba(255,190,105,.7)";
            ctx.shadowColor = "#ffb45e";
            ctx.shadowBlur = 8;
            ctx.fillRect(x + buildingWidth * 0.25, top + 5, buildingWidth * 0.5, 2);
            ctx.shadowBlur = 0;
          }
          if (near && rand(i + 9) > 0.55) {
            ctx.fillStyle = "rgba(74,151,205,.18)";
            ctx.fillRect(x + buildingWidth * 0.12, top + 4, 1, height - 8);
          }
        }
      };

      // Distant towers sit higher and move more slowly; foreground buildings add depth.
      drawSkylineLayer(0.18, 82, h - 8, h * 0.48, 2, false);
      drawSkylineLayer(0.36, 112, h + 2, h * 0.68, 7, true);

      // Soft horizon haze gives the city a subtle nighttime glow.
      const cityGlow = ctx.createLinearGradient(0, h * 0.48, 0, h);
      cityGlow.addColorStop(0, "rgba(16,45,83,0)");
      cityGlow.addColorStop(1, "rgba(18,39,70,.22)");
      ctx.fillStyle = cityGlow;
      ctx.fillRect(0, h * 0.48, w, h * 0.52);

      const sx = (x) => x - g.camX;

      // anchors
      const target = g.running && !g.rope ? pickAnchor() : null;
      for (const a of g.anchors) {
        const isTarget = a === target;
        ctx.strokeStyle = isTarget ? "#00e5ff" : "rgba(230,237,246,.45)";
        ctx.lineWidth = isTarget ? 2 : 1;
        ctx.beginPath(); ctx.arc(sx(a.x), a.y, isTarget ? 9 : 6, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = isTarget ? "#00e5ff" : "rgba(230,237,246,.7)";
        ctx.beginPath(); ctx.arc(sx(a.x), a.y, 2.5, 0, Math.PI * 2); ctx.fill();
      }

      // items
      const pulse = 1 + Math.sin(g.frame / 8) * 0.12;
      for (const it of g.items) {
        const x = sx(it.x);
        if (it.type === "threat") {
          ctx.fillStyle = "#ff2d4f";
          ctx.shadowColor = "#ff2d4f";
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.moveTo(x, it.y - it.r * pulse);
          ctx.lineTo(x + it.r * pulse, it.y);
          ctx.lineTo(x, it.y + it.r * pulse);
          ctx.lineTo(x - it.r * pulse, it.y);
          ctx.closePath();
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.strokeStyle = "rgba(255,45,79,.5)";
          ctx.beginPath(); ctx.arc(x, it.y, it.r + 6, 0, Math.PI * 2); ctx.stroke();
        } else {
          ctx.fillStyle = "#35ff9b";
          ctx.shadowColor = "#35ff9b";
          ctx.shadowBlur = 10;
          ctx.fillRect(x - it.r * 0.7, it.y - it.r * 0.7, it.r * 1.4 * pulse, it.r * 1.4 * pulse);
          ctx.shadowBlur = 0;
        }
      }

      // trail
      for (let i = 0; i < g.trail.length; i++) {
        const t = g.trail[i];
        ctx.fillStyle = `rgba(0,229,255,${(i / g.trail.length) * 0.35})`;
        ctx.beginPath(); ctx.arc(sx(t.x), t.y, 2 + (i / g.trail.length) * 4, 0, Math.PI * 2); ctx.fill();
      }

      // web strand
      if (g.rope) {
        ctx.strokeStyle = "rgba(230,237,246,.95)";
        ctx.lineWidth = 1.6;
        ctx.shadowColor = "#e6edf6";
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.moveTo(sx(g.rope.a.x), g.rope.a.y);
        ctx.lineTo(sx(g.px), g.py);
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // player character
      drawAgent(sx(g.px), g.py);

      // packets HUD
      ctx.fillStyle = "#35ff9b";
      ctx.font = "600 11px monospace";
      ctx.textAlign = "left";
      ctx.fillText(`PACKETS ${g.packets}`, 12, h - 12);

      if (!g.running) {
        ctx.fillStyle = "rgba(5,8,15,.72)";
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#e6edf6";
        ctx.textAlign = "center";
        ctx.font = "600 15px sans-serif";
        ctx.fillText(g.over ? "Signal lost — try again?" : "Start , When you are ready! ", w / 2, h / 2);
      }
    }

    function ambientLoop() {
  if (!g.running) {
    g.frame += 1;
    draw();
    g.raf = requestAnimationFrame(ambientLoop);
  }
}

    function loop() {
      if (!g.running) return;
      if (step()) {
        draw();
        g.raf = requestAnimationFrame(loop);
      }
    }

    function resize() {
      const b = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      g.w = b.width;
      g.h = b.height;
      canvas.width = Math.round(b.width * ratio);
      canvas.height = Math.round(b.height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (!g.running) {
  reset();
  draw();
  cancelAnimationFrame(g.raf);
  g.raf = requestAnimationFrame(ambientLoop);
}
    }

    g.press = press;
    g.release = release;
    g.start = () => {
      cancelAnimationFrame(g.raf);
      reset();
      g.over = false;
      g.running = true;
      // begin attached to the first anchor so the round opens with a swing
      const a = g.anchors[0];
      g.rope = { a, len: Math.max(60, Math.hypot(a.x - g.px, a.y - g.py)) };
      setScore(0);
      setStatus("Hold to fire a web. Release to launch. Grab green, dodge red.");
      g.raf = requestAnimationFrame(loop);
    };

    function isTyping() {
      return ["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement?.tagName);
    }
    function isSwingKey(e) {
      const k = e.key.toLowerCase();
      return e.code === "Space" || e.key === "ArrowUp" || k === "w";
    }
    function onKeyDown(e) {
      if (!g.running || isTyping() || !isSwingKey(e)) return;
      e.preventDefault();
      if (!e.repeat) press();
    }
    function onKeyUp(e) {
      if (!g.running || !isSwingKey(e)) return;
      release();
    }
    function onDown(e) { e.preventDefault(); press(); }
    function onUp() { release(); }

    resize();
    const ro = new ResizeObserver(() => resize());
    ro.observe(canvas);
    window.addEventListener("resize", resize);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointerleave", onUp);
    canvas.addEventListener("pointercancel", onUp);

    return () => {
      ro.disconnect();
      cancelAnimationFrame(g.raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointerleave", onUp);
      canvas.removeEventListener("pointercancel", onUp);
    };
  }, []);

  return (
    <article className="panel game-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">WEB SWING · BROWSER GAME</p>
          <h3>Web Runner</h3>
        </div>
        <div className="game-score">
          SCORE<strong>{String(score).padStart(2, "0")}</strong>
          <small className="best-score">BEST {String(best).padStart(2, "0")}</small>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        className="game-canvas"
        aria-label="Hold to fire a web and swing between anchor nodes. Collect green packets and avoid red firewalls."
      />

      <p className="game-status" aria-live="polite">{status}</p>

      <div className="game-controls">
        <button
          className="button button-outline swing-button"
          type="button"
          onPointerDown={(e) => { e.preventDefault(); gameRef.current?.press(); }}
          onPointerUp={() => gameRef.current?.release()}
          onPointerLeave={() => gameRef.current?.release()}
          onPointerCancel={() => gameRef.current?.release()}
        >
          Hold to swing
        </button>
        <button className="button button-solid" type="button" onClick={() => gameRef.current?.start()}>
          Start game
        </button>
      </div>

      <p className="fine-print">
        Hold mouse, Space, ↑ or W to fire a web. Release to launch. On touchscreens, press and hold the canvas or the swing button.
      </p>
    </article>
  );
}