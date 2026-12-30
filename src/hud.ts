import { getActiveTeacherCount } from "./alertness.ts";
import { isMuted } from "./audio.ts";
import { CONFIG, SUBJECT_MAP } from "./config.ts";
import type { GameState, SubjectId } from "./types.ts";

function getSubjectSvg(subject: SubjectId, size = 18): string {
  if (subject === "maths") {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 4 21 19 3 19"/></svg>`;
  }
  if (subject === "chemistry") {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v6l-5 10h14l-5-10V3"/></svg>`;
  }
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="14" rx="1"/><line x1="12" y1="5" x2="12" y2="19"/><line x1="7" y1="9" x2="10" y2="9"/><line x1="14" y1="12" x2="17" y2="12"/></svg>`;
}

export interface HudController {
  sync: (game: GameState) => void;
}

export function initHud(callbacks: {
  onSelectSlot: (idx: number) => void;
  onToggleMute: () => void;
  onTogglePause: () => void;
  onOpenMenu: () => void;
  onToggleDebug: () => void;
}): HudController {
  const alertLabelEl = document.getElementById("hudAlertLabel") as HTMLSpanElement;
  const teacherLabelEl = document.getElementById("hudTeacherLabel") as HTMLSpanElement;
  const alertFillEl = document.getElementById("hudAlertFill") as HTMLDivElement;
  const tick0El = document.getElementById("hudTick0") as HTMLDivElement;
  const tick1El = document.getElementById("hudTick1") as HTMLDivElement;
  const scoreEl = document.getElementById("hudScore") as HTMLDivElement;
  const scoreMetaEl = document.getElementById("hudScoreMeta") as HTMLDivElement;
  const needBadgeEl = document.getElementById("hudNeedBadge") as HTMLDivElement;
  const needIconEl = document.getElementById("hudNeedIcon") as HTMLSpanElement;
  const needLabelEl = document.getElementById("hudNeedLabel") as HTMLSpanElement;
  const timerEl = document.getElementById("hudTimer") as HTMLDivElement;
  const muteBtn = document.getElementById("hudMuteBtn") as HTMLButtonElement;
  const pauseBtn = document.getElementById("hudPauseBtn") as HTMLButtonElement;
  const menuBtn = document.getElementById("hudMenuBtn") as HTMLButtonElement;
  const openDebugBtn = document.getElementById("openDebugBtn") as HTMLButtonElement | null;
  const inventoryEl = document.getElementById("hudInventory") as HTMLDivElement;

  muteBtn.addEventListener("click", () => {
    muteBtn.blur();
    callbacks.onToggleMute();
  });
  pauseBtn.addEventListener("click", () => {
    pauseBtn.blur();
    callbacks.onTogglePause();
  });
  menuBtn.addEventListener("click", () => {
    menuBtn.blur();
    callbacks.onOpenMenu();
  });
  openDebugBtn?.addEventListener("click", () => {
    openDebugBtn.blur();
    callbacks.onToggleDebug();
  });

  let lastSlotSignature = "";
  let lastNeedSubject: SubjectId | null = null;
  let lastMuted: boolean | null = null;

  const sync = (game: GameState): void => {
    const alertPct = Math.round(game.alertness);
    const activeTeachers = getActiveTeacherCount(game.teachers);
    alertLabelEl.textContent = `ALERTNESS: ${alertPct}%`;
    teacherLabelEl.textContent = `TEACHERS: ${activeTeachers}/${game.teachers.length}`;
    teacherLabelEl.style.color = activeTeachers > 2 ? "#fb923c" : "#94a3b8";

    const clampedAlert = Math.max(0, Math.min(100, game.alertness));
    alertFillEl.style.width = `${clampedAlert}%`;
    alertFillEl.style.backgroundColor =
      game.alertness >= CONFIG.tagInThresholds[1]
        ? "#ef4444"
        : game.alertness >= CONFIG.tagInThresholds[0]
        ? "#f97316"
        : "#eab308";

    const th0 = Math.max(0, Math.min(100, CONFIG.tagInThresholds[0]));
    const th1 = Math.max(0, Math.min(100, CONFIG.tagInThresholds[1]));
    tick0El.style.left = `${th0}%`;
    const tick0Span = tick0El.firstElementChild as HTMLElement | null;
    if (tick0Span) tick0Span.textContent = `${th0}%`;
    tick1El.style.left = `${th1}%`;
    const tick1Span = tick1El.firstElementChild as HTMLElement | null;
    if (tick1Span) tick1Span.textContent = `${th1}%`;

    scoreEl.textContent = `SCORE: ${game.score}`;
    scoreMetaEl.textContent = `BEST: ${game.highScore} • CHITS: ${game.deliveredCount}`;

    if (lastNeedSubject !== game.friend.requestedSubject) {
      lastNeedSubject = game.friend.requestedSubject;
      const reqSub = SUBJECT_MAP[lastNeedSubject];
      needBadgeEl.style.backgroundColor = reqSub.color;
      needIconEl.innerHTML = getSubjectSvg(lastNeedSubject, 18);
      needLabelEl.textContent = reqSub.label.toUpperCase();
    }

    // Prototype mode is a countdown; endless mode shows time survived.
    const shown =
      CONFIG.gameMode === "prototype" ? Math.ceil(game.timeRemaining) : Math.floor(game.elapsed);
    const mins = Math.floor(shown / 60);
    const secs = shown % 60;
    timerEl.textContent = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

    if (lastMuted !== isMuted) {
      lastMuted = isMuted;
      muteBtn.textContent = isMuted ? "MUTE" : "SFX";
      muteBtn.classList.toggle("muted", isMuted);
    }

    pauseBtn.textContent = game.paused ? "Resume" : "Pause";

    const slots = Math.max(1, CONFIG.maxChits);
    const sig = `${slots}:${game.activeSlot}:${game.inventory
      .slice(0, slots)
      .map((item) => item?.id ?? "0")
      .join(",")}`;

    if (sig !== lastSlotSignature) {
      lastSlotSignature = sig;
      inventoryEl.innerHTML = "";
      for (let i = 0; i < slots; i++) {
        const item = game.inventory[i];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `inv-slot${i === game.activeSlot ? " active" : ""}`;
        if (item) {
          btn.style.backgroundColor = SUBJECT_MAP[item.subject].color;
          btn.innerHTML = `<span class="inv-slot-num">${i + 1}</span>${getSubjectSvg(
            item.subject,
            16
          )}<span class="inv-slot-label">${SUBJECT_MAP[item.subject].label.toUpperCase()}</span>`;
        } else {
          btn.innerHTML = `<span class="inv-slot-num">${i + 1}</span>`;
        }
        btn.addEventListener("click", () => {
          btn.blur();
          callbacks.onSelectSlot(i);
        });
        inventoryEl.appendChild(btn);
      }
    }
  };

  return { sync };
}
