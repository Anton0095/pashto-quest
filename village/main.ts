import { readingDesk } from "./desk";
import { gardening } from "./nursery";
import { lookout } from "./lookout";
import { journal as fieldJournal, onShore } from "./field";
import { inClub } from "./mural";
import { kite } from "./kite";
import { routeCompass } from "./compass";
import { bindStory, storyJournal } from "./story";
import { talkWork } from "./work";
import { timetable } from "./timetable";
import { gatheringUI } from "./gathering";
import { gathering } from "./circle";
import { labelsUI } from "./placards";
import { neighbors } from "./neighbors";
import { market } from "./market";
import { cargo } from "./cargo";
import { itinerary } from "./itinerary";
import { reference } from "./reference";
import { status } from "./school";
import { ambience } from "./sound";
import { signs } from "./signs";
import { village } from "./village";
import { game } from "./game";
import { controls, defaults, deviceDefaults, type Action } from "./controls";
import { key as saveKey, store, type Save } from "./save";
import {
  download,
  reload,
  resetProgress,
  restore,
  recovery,
  reloading,
} from "./recovery";
import { school, book, fresh, type Card } from "./school";
import { practice, stop } from "./speech";
import { world } from "./world";
const $ = <T extends HTMLElement = HTMLElement>(s: string) =>
  document.querySelector<T>(s)!;
const canvas = $<HTMLCanvasElement>("canvas"),
  modal = $<HTMLDialogElement>("dialog");
function startupIssue(title: string, details: string, raw?: string | null) {
  document.body.classList.add("quiet");
  modal.innerHTML =
    '<small>PASHTO QUEST　 /　 SAYKANDA</small><h2></h2><p></p><button id="retryBoot" class="primary">Try again</button>';
  $("h2").textContent = title;
  modal.querySelector("p")!.textContent = details;
  if (raw) {
    const button = document.createElement("button");
    button.textContent = "Export stored data";
    button.onclick = () => download(raw);
    modal.append(button);
  }
  $("#retryBoot").onclick = () => location.reload();
  modal.oncancel = (e) => e.preventDefault();
  modal.showModal();
}
function run() {
  let raw: string | null;
  try {
    raw = localStorage.getItem(saveKey);
  } catch {
    return startupIssue(
      "Browser storage is unavailable",
      "Allow site data for this game and retry in the same browser profile. If you opened a file, use the included local launcher. Keep your existing site data to preserve progress.",
    );
  }
  if (!canvas.getContext("webgl2", { alpha: true, antialias: false })) {
    return startupIssue(
      "WebGL 2 is unavailable",
      "Enable graphics acceleration and restart your browser, or try a browser with WebGL 2 support. You can export an existing save before switching browsers.",
      raw,
    );
  }
  const sim = world(canvas);
  const db = store(sim.ground);
  let state: Save;
  try {
    state = db.load();
  } catch (e) {
    recovery(db, String(e));
    return;
  }
  const p = state,
    o = p.options,
    lesson = school(p.education);
  const fx = ambience(p),
    redraw = signs(sim.scene, p);
  redraw();
  const life = village(sim, p);
  const desk = readingDesk(p, panel, line);
  const garden = gardening(p, panel, line);
  const ridge = lookout(sim, p, panel, line);
  const watch = fieldJournal(p, panel, line);
  const flying = kite(p, sim.scene, save);
  const placards = labelsUI(p, panel, save);
  const community = neighbors(placards, sim, p, lesson, panel, line, save);
  const adventure = game(p, sim, lesson, panel, line, save);
  const trade = market(
      placards,
      community.open,
      p,
      sim.ground,
      panel,
      line,
      save,
    ),
    cycle = cargo(sim, p);
  const circle = gatheringUI(
    p,
    lesson,
    panel,
    line,
    save,
    adventure.startGuests,
  );
  const route = itinerary(p, panel, line, save, circle);
  function guidedStop() {
    if (!p.avatar.created || p.trackStory) return;
    const evening = circle.guide();
    if (evening && !community.playing()) return evening;
    if (community.guidance()) return;
    if (!p.quest.invited) return adventure.newcomer();
    return route.lessonStop();
  }
  // A close or lesson save can land just before the old timer fires.
  // Leave a full interval to prepare its recovery copy before autosaving.
  let interrupted: HTMLDialogElement | undefined;
  let prev: number | undefined;
  let blurred = false;
  let conflict = false;
  let pendingWrite: HTMLDialogElement | undefined;
  const paused = () =>
    conflict || blurred || document.hidden || !!interrupted || !!pendingWrite;
  let autosave: number | undefined;
  function restartAutosave() {
    window.clearInterval(autosave);
    autosave = window.setInterval(() => {
      if (!modal.open && !paused()) persist(true);
    }, 8000);
  }
  // A lesson or quest has already applied its transaction. Let it render
  // feedback behind the blocking notice so retry never replays the action.
  function save() {
    return persist() !== "failed";
  }
  function persist(travel = false) {
    if (reloading || conflict) return "failed";
    if (pendingWrite) return "pending";
    try {
      if (travel) db.saveTravel(p);
      else db.save(p);
      restartAutosave();
      return "saved";
    } catch (e) {
      if (checkStorage()) return "failed";
      if (e instanceof DOMException && e.name === "QuotaExceededError") {
        pauseWrite();
        return "pending";
      }
      recovery(db, String(e));
      return "failed";
    }
  }

  function pauseWrite() {
    resetInput();
    stop();
    window.clearInterval(autosave);
    const notice = document.createElement("dialog");
    pendingWrite = notice;
    notice.id = "storageFull";
    notice.setAttribute("aria-labelledby", "storageTitle");
    notice.innerHTML = `<small>PASHTO QUEST　 /　 SAYKANDA</small>
      <h2 id="storageTitle">Storage full</h2>
      <p>Your latest progress is only in this tab. Export it before closing or reloading. Unfinished answers are excluded.</p>
      <p>Allow more storage for this site, then retry. Clearing this site’s data deletes your saves.</p>
      <button id="exportPending" class="primary">Export current progress</button>
      <button id="retryWrite">Retry save</button>
      <p role="status"></p>`;
    notice.oncancel = (e) => e.preventDefault();
    document.body.append(notice);
    $("#exportPending").onclick = () => download(JSON.stringify(p));
    $("#retryWrite").onclick = () => {
      if (checkStorage()) return;
      try {
        db.save(p);
      } catch {
        if (!checkStorage())
          notice.querySelector('[role="status"]')!.textContent =
            "Still unable to save. Keep this tab open and export your progress.";
        return;
      }
      pendingWrite = undefined;
      notice.close();
      notice.remove();
      resetInput();
      restartAutosave();
      const button = modal.querySelector("#save");
      if (button) button.textContent = "Saved";
    };
    // An action may open its feedback panel in the same event handler.
    queueMicrotask(() => {
      if (!conflict) notice.showModal();
    });
  }

  const pad = controls(canvas, () => !modal.open && !paused(), press),
    i = pad.input;
  Object.assign(i, p.view);
  p.view = i;
  document.body.style.fontSize = o.size + "px";
  // Device preference, kept separate from progress and portable backups.
  const adaptiveKey = "pashto-quest:3d:adaptive-resolution";
  let adaptive = localStorage.getItem(adaptiveKey) === "on";
  const shadowKey = "pashto-quest:3d:sun-shadows";
  let shadows = localStorage.getItem(shadowKey) !== "off";
  sim.quality(o.low, shadows);
  restartAutosave();
  function resetInput() {
    prev = undefined;
    sim.pace();
    pad.suspend();
  }
  // Storage events can be delayed while a page is frozen. Compare the live
  // record on return too, and keep the write-time check inside the store.
  function checkStorage() {
    if (conflict || reloading) return true;
    let unavailable = false;
    try {
      if (!db.changed()) return false;
    } catch {
      unavailable = true;
    }
    conflict = true;
    resetInput();
    stop();
    window.clearInterval(autosave);
    const notice = document.createElement("dialog");
    notice.id = "saveConflict";
    notice.setAttribute("aria-labelledby", "conflictTitle");
    notice.innerHTML = `<small>PASHTO QUEST　 /　 SAYKANDA</small>
      <h2 id="conflictTitle">${unavailable ? "Cannot read the save" : "The stored save changed"}</h2>
      <p>Play and saving are paused. Export this tab’s progress to keep a separate copy. Reloading uses the browser’s stored data and discards unsaved changes and unfinished answers.</p>
      <button id="keepProgress" class="primary">Export this tab’s progress</button>
      <button id="loadStored">Reload from storage</button>`;
    notice.oncancel = (e) => e.preventDefault();
    document.body.append(notice);
    $("#keepProgress").onclick = () => download(JSON.stringify(p));
    $("#loadStored").onclick = () => {
      if (confirm("Discard this tab’s unsaved changes and reload from storage?"))
        reload();
    };
    notice.showModal();
    return true;
  }
  window.addEventListener("storage", (event) => {
    if (event.key === null || event.key === saveKey) checkStorage();
  });
  window.addEventListener("pageshow", () => checkStorage());
  window.addEventListener("blur", () => {
    blurred = true;
    resetInput();
  });
  window.addEventListener("focus", () => {
    checkStorage();
    blurred = false;
    prev = undefined;
  });
  // Some browsers freeze a hidden tab without sending pagehide first.
  function leavePage() {
    resetInput();
    stop();
    if (!reloading && !modal.querySelector("output")) save();
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) leavePage();
    else {
      checkStorage();
      resetInput();
    }
  });
  window.addEventListener("pagehide", leavePage);

  // Keep the original dialog, draft fields and current lesson intact.
  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    if (interrupted || conflict) return;
    resetInput();
    stop();
    const notice = document.createElement("dialog");
    interrupted = notice;
    notice.id = "graphicsPause";
    notice.setAttribute("aria-labelledby", "graphicsTitle");
    notice.innerHTML = `<small>PASHTO QUEST　 /　 SAYKANDA</small>
      <h2 id="graphicsTitle">Graphics paused</h2>
      <p>Saykanda will resume when your browser restores graphics. If the wait continues, export your progress before reloading.</p>
      <button id="graphicsExport" class="primary">Export progress</button>
      <button id="graphicsReload">Save and reload</button>
      <p role="status"></p>`;
    notice.oncancel = (e) => e.preventDefault();
    document.body.append(notice);
    $("#graphicsExport").onclick = () => download(JSON.stringify(p));
    $("#graphicsReload").onclick = () => {
      if (
        !confirm(
          "Reload the game? Unsubmitted answers and outfit edits will be lost.",
        )
      )
        return;
      // A failed write must leave the underlying menu or lesson intact.
      try {
        db.save(p);
        reload();
      } catch {
        notice.querySelector('[role="status"]')!.textContent =
          "Save failed. Export your progress before reloading.";
      }
    };
    notice.showModal();
  });
  canvas.addEventListener("webglcontextrestored", () => {
    if (!interrupted) return;
    try {
      sim.restoreGraphics();
    } catch {
      interrupted.querySelector('[role="status"]')!.textContent =
        "Graphics could not restart. Export your progress and reload.";
      return;
    }
    interrupted.close();
    interrupted.remove();
    interrupted = undefined;
    resetInput();
    restartAutosave();
  });
  window.onresize = () => {
    if (!interrupted) sim.resize();
  };
  function press(a: Action) {
    if (adventure.showingGuests()) {
      if (a === "use") adventure.skipGuests();
      if (a === "journal") journal();
      if (a === "hide") document.body.classList.toggle("quiet");
      return;
    }
    if (community.game.active()) {
      if (a === "use") community.game.toss();
      if (a === "left" || a === "right")
        community.game.move(a === "left" ? -1 : 1);
      if (a === "journal") journal();
      return;
    }
    if (ridge.active()) {
      if (a === "use" || a === "journal") ridge.stop();
      if (a === "journal") journal();
      return;
    }
    if (watch.active()) {
      if (a === "use") watch.inspect();
      if (a === "journal") journal();
      return;
    }
    if (flying.active()) {
      if (a === "use" || a === "journal") flying.land();
      if (a !== "journal") return;
    }
    if (a === "use" && desk.available()) return desk.browse();
    if (a === "use" && garden.open()) return;
    if (a === "use" && ridge.read()) return;
    if (a === "ride" && !trade.ride() && (life.canRide() || p.riding))
      p.riding = !p.riding;
    if (
      a === "use" &&
      community.prompt() &&
      !trade.prompt() &&
      !adventure.prompt()
    )
      return community.open();
    const worker = life.colleague();
    if (
      a === "use" &&
      worker &&
      !gathering(p) &&
      !trade.prompt() &&
      !adventure.prompt()
    )
      return talkWork(worker, panel, line, p, save);
    if (a === "use" && !trade.interact()) {
      const ordinary = () => adventure.interact(meet);
      // A selected workshop shares its location with the shelf or
      // Medina’s sketch. Keep both reachable through Other activities.
      if (
        route.pinnedHere() &&
        !gathering(p) &&
        !circle.guide() &&
        !p.trackStory
      )
        route.interact(() => circle.interact(ordinary, ordinary));
      else circle.interact(() => route.interact(ordinary), ordinary);
    }

    if (a === "view") i.first = !i.first;
    if (a === "hide") document.body.classList.toggle("quiet");
    if (a === "journal") journal();
  }
  function panel(title: string, body: string) {
    stop();
    modal.onkeydown = null;
    pad.clear();
    modal.classList.toggle("journal", title === "Field journal");
    modal.setAttribute("aria-label", title);
    modal.innerHTML =
      "<small>PASHTO QUEST　 /　 SAYKANDA</small><h2>" +
      title +
      "</h2>" +
      body +
      '<hr><button id="close">Back to village</button>';
    if (!modal.open) modal.showModal();
    if (
      (title === "Bilal" || title === "Deena’s stall") &&
      community.prompt()
    ) {
      const talk = document.createElement("button");
      talk.textContent = community.prompt();
      talk.onclick = community.open;
      modal.insertBefore(talk, $("#close"));
    }
    if (
      [
        "Bilal",
        "Deena’s stall",
        "Edris",
        "Muhammad Jan",
        "Medina",
        "Field journal",
      ].includes(title)
    ) {
      const nearby = life.colleague();
      if (nearby) {
        const talk = document.createElement("button");
        talk.id = "meetWorker";
        talk.textContent = "Meet " + nearby.name + " · " + nearby.job;
        talk.onclick = () => talkWork(nearby, panel, line, p, save);
        if (title === "Field journal")
          modal.querySelector(".quick")!.after(talk);
        else modal.insertBefore(talk, $("#close"));
      }
    }
    if (watch.active()) $("#close").textContent = "Back to lake watch";
    if ((title === "Medina" || title === "Lake") && onShore(p)) {
      const notes = document.createElement("button");
      notes.textContent = "Open Medina’s field notes";
      notes.onclick = watch.notebook;
      modal.insertBefore(notes, $("#close"));
    }
    $("#close").onclick = () => modal.close();
    modal.scrollTop = 0;
  }
  modal.oncancel = (e) => {
    if (!p.avatar.created) e.preventDefault();
  };
  modal.onclose = () => {
    // A queued close can follow a new panel opening. Keep that panel intact.
    if (!modal.open) {
      modal.onkeydown = null;
      modal.replaceChildren();
    }
    stop();
    redraw();
    save();
    canvas.focus();
  };
  function journal() {
    adventure.skipGuests();
    community.game.stop();
    ridge.stop();
    watch.stop();
    flying.land();
    panel(
      "Field journal",
      `<div class="journalBar"><small>LEVEL ${status(p.education).level}　 •　 ${p.education.xp} XP</small><button id="journalSettings">Settings</button></div>
<div class="quick"><button id="map">Map</button><button id="timetable">Timetable &amp; wait</button><button id="manage">Save options</button></div>
${adventure.welcomeJournal()}${circle.info()}${storyJournal(p)}
<section class="journey"><small>AROUND SAYKANDA</small><div>${community.readingButton()}${watch.info()}${ridge.info()}${garden.info()}${community.playing() ? "" : flying.info()}${trade.info()}${trade.toggle()}${placards.info()}${placards.toggle()}</div></section>
${route.progress()}${adventure.info()}${community.info()}
<hr><small>STUDY RECORD</small>
${[book, fresh]
  .map((id) => {
    const st = lesson.stat(id);
    return st.totalAttempts
      ? line(lesson.card(id)) +
          "<p>" +
          st.correctAttempts +
          " / " +
          st.totalAttempts +
          " correct · SRS " +
          st.stage +
          "</p>"
      : "";
  })
  .join("")}
<button id="dictionary">Dictionary</button><button id="grammar">Grammar journal</button><hr><small>YOUR SAVE</small><div><button id="save">Save</button><button id="export">Export</button></div><label>Import<input id="import" type="file"></label><p id="error" role="alert"></p><button id="resetProgress" class="danger">Reset Progress</button>`,
    );
    $("#journalSettings").onclick = settings;
    $("#manage").onclick = () => {
      $("#save").focus();
      modal.scrollTop = modal.scrollHeight;
    };
    $("#timetable").onclick = () => timetable(p, panel);
    bindStory(p, save);
    circle.bind();
    ridge.bind();
    garden.bind();
    watch.bind();
    flying.bind();
    route.bind();
    placards.bind();
    community.bind();
    trade.bind(journal);
    $("#outfit").onclick = adventure.avatar;
    $("#wait").onclick = () => {
      p.minutes += 360;
      modal.close();
    };
    $("#map").onclick = () =>
      adventure.map(community.assembled(), guidedStop());
    $("#grammar").onclick = () => reference(false, panel, line);
    $("#dictionary").onclick = () => reference(true, panel, line);
    $("#save").onclick = () => {
      if (persist() === "saved" && modal.querySelector("#save"))
        $("#save").textContent = "Saved";
    };
    $("#resetProgress").onclick = () => {
      panel(
        "Reset progress?",
        `
        <p>This will replace your 3D save and return you to character creation. You’ll lose your lessons, XP, quests, friendships and collectibles.</p>
        <p>Your settings, controls and original game saves will stay as they are.</p>
        <p>To keep this journey, export a copy before you reset.</p>
        <button id="backupReset">Export a copy</button>
        <p id="resetError" role="alert"></p>`,
      );
      const cancel = $("#close");
      cancel.textContent = "Cancel";
      $("#backupReset").before(cancel);
      cancel.onclick = () => {
        journal();
        $("#resetProgress").focus();
      };
      cancel.focus();
      modal.onkeydown = (e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          cancel.click();
        }
      };
      $("#backupReset").onclick = () => download(JSON.stringify(p));
      const confirm = document.createElement("button");
      confirm.className = "danger";
      confirm.id = "confirmReset";
      confirm.textContent = "Reset and start over";
      confirm.onclick = () => {
        try {
          resetProgress(db, p);
        } catch {
          $("#resetError").textContent =
            "Couldn’t reset. Your save is unchanged. Export a copy, check storage space and close other game tabs before retrying.";
        }
      };
      modal.append(confirm);
    };
    $("#export").onclick = () => download(JSON.stringify(p));
    $("#import").onchange = async (e) => {
      try {
        restore(db, await (e.target as HTMLInputElement).files![0].text());
      } catch {
        $("#error").textContent = "Invalid file. Save unchanged.";
      }
    };
  }
  $("#journal").onclick = journal;
  function settings() {
    adventure.skipGuests();
    community.game.stop();
    ridge.stop();
    watch.stop();
    flying.land();
    panel(
      "Settings",
      `<small>DISPLAY &amp; CAMERA</small>
<label>Text size <span id="textSize">${o.size}</span><input aria-label="Text size" id="size" type="range" min="15" max="26" value="${o.size}"></label>
<label>Steady scenic views<input id="steady" type="checkbox" ${p.steady ? "checked" : ""}></label>
<p class="hint">Skips arrivals and farewells, stops lake camera tracking and slows summit panning.</p>
<p class="hint">Controller · Up and down to move, left and right to adjust. Use the right stick to scroll.</p>
<hr><small>LANGUAGE</small>${(["script", "roman", "english", "type"] as const).map((k, j) => "<label>" + ["Pashto script", "Roman reading", "English meaning", "Type English answers"][j] + '<input id="' + k + '" type="checkbox" ' + (o[k] ? "checked" : "") + "></label>").join("")}
<label>Environment<input id="environment" type="range" min="0" max="1" step=".05" value="${o.environment}"></label><label>Interface<input id="ui" type="range" min="0" max="1" step=".05" value="${o.ui}"></label><label>Voice volume<input type="range" min="0" max="1" step=".1" id="volume" value="${o.voice}"></label><hr>
<small>3D GRAPHICS</small>
<label>Adaptive resolution<input id="adaptive" type="checkbox" ${adaptive ? "checked" : ""} aria-describedby="adaptiveHint"></label>
<p id="adaptiveHint" class="hint">Soften the 3D view when play slows and sharpen it again when performance improves. Text stays sharp.</p>
<label>Lower resolution<input id="low" type="checkbox" ${o.low ? "checked" : ""}></label>
<label>Sun shadows<input id="shadows" type="checkbox" ${shadows && !o.low ? "checked" : ""} ${o.low ? "disabled" : ""} aria-describedby="shadowHint"></label>
<p id="shadowHint" class="hint">Try turning shadows off if the game feels slow. Lower resolution always turns shadows off.</p>
<label>Look speed<input id="speed" type="range" min=".2" max="3" step=".1" value="${i.sensitivity}"></label>

<hr>Choose a binding and press a key. Drag to look.
${Object.entries(i.map)
  .map(
    ([a, b]) =>
      "<label>" +
      a +
      '<button data-action="' +
      a +
      '">' +
      b +
      "</button></label>",
  )
  .join("")}
<hr>Mouse and standard gamepad
${Object.entries(i.devices)
  .map(
    ([key, value]) =>
      "<label>" +
      key +
      '<select data-device="' +
      key +
      '">' +
      Object.keys(defaults)
        .map(
          (a) =>
            "<option " +
            (a === value ? "selected" : "") +
            ">" +
            a +
            "</option>",
        )
        .join("") +
      "</select></label>",
  )
  .join("")}
<button id="reset">Reset controls</button>`,
    );
    $("#size").focus({ preventScroll: true });
    $("#steady").onchange = () =>
      (p.steady = $<HTMLInputElement>("#steady").checked);
    const adaptiveBox = $<HTMLInputElement>("#adaptive");
    adaptiveBox.onchange = () => {
      adaptive = adaptiveBox.checked;
      sim.quality(o.low, shadows);
      try {
        localStorage.setItem(adaptiveKey, adaptive ? "on" : "off");
      } catch {
        $("#adaptiveHint").textContent =
          "Could not save this preference. It applies until reload.";
      }
    };
    const low = $<HTMLInputElement>("#low"),
      sun = $<HTMLInputElement>("#shadows");
    low.onchange = () => {
      o.low = low.checked;
      sun.disabled = o.low;
      sun.checked = !o.low && shadows;
      sim.quality(o.low, shadows);
    };
    sun.onchange = () => {
      shadows = sun.checked;
      sim.quality(o.low, shadows);
      try {
        localStorage.setItem(shadowKey, shadows ? "on" : "off");
      } catch {
        $("#shadowHint").textContent =
          "Could not save this preference. It applies until reload.";
      }
    };
    for (const k of ["script", "roman", "english", "type"] as const)
      $("#" + k).onchange = () => {
        o[k] = !o[k];
        if (!o.script && !o.roman) {
          o[k] = true;
          $<HTMLInputElement>("#" + k).checked = true;
        }
      };
    for (const k of ["environment", "ui"] as const)
      $("#" + k).oninput = (e) =>
        (o[k] = Number((e.target as HTMLInputElement).value));
    $("#volume").oninput = (e) =>
      (o.voice = Number((e.target as HTMLInputElement).value));
    $("#speed").oninput = (e) =>
      (i.sensitivity = Number((e.target as HTMLInputElement).value));
    $("#size").oninput = (e) => {
      document.body.style.fontSize =
        (o.size = Number((e.target as HTMLInputElement).value)) + "px";
      $("#textSize").textContent = String(o.size);
    };
    modal
      .querySelectorAll<HTMLSelectElement>("[data-device]")
      .forEach(
        (el) =>
          (el.onchange = () =>
            (i.devices[el.dataset.device as keyof typeof deviceDefaults] =
              el.value)),
      );
    $("#reset").onclick = () => {
      i.map = { ...defaults };
      i.devices = { ...deviceDefaults };
      settings();
    };
    modal.querySelectorAll<HTMLButtonElement>("[data-action]").forEach(
      (b) =>
        (b.onclick = () => {
          b.textContent = "Press key";
          modal.onkeydown = (e) => {
            modal.onkeydown = null;
            if (
              e.code !== "Escape" &&
              /^(Key[A-Z]|Digit\d|Space|ShiftLeft|ShiftRight|Arrow(Left|Up|Down|Right))$/.test(
                e.code,
              )
            ) {
              e.preventDefault();
              const a = b.dataset.action as Action,
                other = (Object.keys(i.map) as Action[]).find(
                  (k) => i.map[k] === e.code,
                );
              if (other) i.map[other] = i.map[a];
              i.map[a] = e.code;
            }
            settings();
          };
        }),
    );
  }
  $("#settings").onclick = settings;
  $("#objective").textContent = "Meet Ms Hameed by the school";
  function line(c: Card, hide = false) {
    return (
      (o.script ? '<bdi lang="ps" dir="rtl">' + c.ps + "</bdi>" : "") +
      (o.roman ? "<em>" + c.roman + "</em>" : "") +
      (!hide && o.english ? "<p>" + c.en + "</p>" : "")
    );
  }
  function meet() {
    if (!p.education.library.grammar["grammar-day-1"]) {
      panel(
        "Ms Hameed",
        "<p>Welcome to Saykanda. We’re setting up a reading room. Can you help me check the labels?</p><small>HOW TO DESCRIBE THINGS</small><p>" +
          lesson.concept +
          '</p><button id="begin" class="primary">I’ve read this • Start</button>',
      );
      $("#begin").onclick = () => {
        lesson.begin();
        meet();
      };
      return;
    }
    const id =
      lesson.due() ||
      [book, fresh].find((k) => !lesson.stat(k).correctAttempts);
    if (!id) {
      const c = lesson.sentence();
      if (p.quest.parcel || p.quest.delivered)
        return panel(
          "Ms Hameed",
          p.quest.delivered
            ? "Thank you for helping Bilal."
            : "Bilal is by the red awning.",
        );
      panel(
        "Ms Hameed",
        "<p>Both labels are ready. Please collect the new book from the shelf inside the school for Bilal.</p>" +
          (c
            ? "<small>GENERATED EXAMPLE • REVIEW PENDING</small>" +
              line(c) +
              '<div id="speech"></div>'
            : "") +
          "<p>Come back when your next review is due.</p>",
      );
      if (c) practice(c, o.voice);
      return;
    }
    const card = lesson.preview(id);
    if (lesson.stat(id).correctAttempts) return ask(card);
    panel(
      "Ms Hameed",
      "<p>" +
        (id === book
          ? "First, learn the word for the item on our shelf."
          : "Now learn how to describe its condition.") +
        "</p>" +
        line(card) +
        '<div id="speech"></div><button class="primary" id="study">I’ve studied this</button>',
    );
    practice(card, o.voice);
    $("#study").onclick = () => {
      lesson.ack(id);
      ask(card);
    };
  }
  function ask(c: Card, failed = false) {
    const typed = !failed && (o.type || lesson.stat(c.id).stage >= 2);
    panel(
      "Ms Hameed",
      "<p>" +
        (c.id === book
          ? "Which item does this label belong to?"
          : "Which condition does the label describe?") +
        "</p>" +
        line(c, true) +
        (typed
          ? '<form><input aria-label="English answer" required autocomplete="off"><button>Check</button></form><button id="choices">Show choices</button>'
          : lesson
              .choices(c.id)
              .map((en) => '<button class="answer">' + en + "</button>")
              .join("")),
    );
    function answer(value: string) {
      const result = lesson.answer(c.id, value);
      panel(
        "Ms Hameed",
        result.correct
          ? "<p>That’s the right label!　+" +
              result.gain +
              " XP</p>" +
              line(c) +
              '<button id="next">Continue</button>'
          : "<p>Let’s check the label together. Try again when you’re ready.</p>" +
              line(c) +
              '<button id="retry">Try again</button>',
      );
      if (result.correct) $("#next").onclick = meet;
      else $("#retry").onclick = () => ask(c, true);
      save();
    }
    if (typed) {
      $("form").onsubmit = (e) => {
        e.preventDefault();
        answer($<HTMLInputElement>("form input").value);
      };
      $("#choices").onclick = () => ask(c, true);
      $("form input").focus();
    } else
      modal
        .querySelectorAll<HTMLButtonElement>(".answer")
        .forEach((b) => (b.onclick = () => answer(b.textContent!)));
  }

  // A frame timestamp can predate module initialization. Start at zero elapsed
  // time and stay in the animation clock domain, including on restored saves.
  const compass = routeCompass(p, sim.navigate);
  const clockText = $("#clock"),
    objective = $("#objective");
  const skip = document.createElement("button");

  skip.onclick = adventure.skipGuests;
  function frame(now: number) {
    if (paused()) {
      requestAnimationFrame(frame);
      return;
    }
    const dt = Math.min(0.08, Math.max(0, now - (prev ?? now)) / 1000);
    prev = Math.max(now, prev ?? now);
    if (adaptive) sim.pace(modal.open ? undefined : now);
    if (modal.open) pad.menu(modal, now, dt);
    else {
      if (adventure.showingGuests()) {
        pad.tick(dt);
        i.yaw = 0;
        i.pitch = 0.225;
        compass.hide();
        life.tick(0, 0);
        const shot = adventure.guestShot(dt);
        if (shot) {
          canvas.dataset.view = shot.kind + "-" + shot.shot;
          if (!skip.isConnected || skip.dataset.kind !== shot.kind) {
            skip.dataset.kind = shot.kind;
            skip.id = shot.kind === "arrival" ? "skipArrival" : "skipFarewell";
            skip.textContent =
              i.map.use.replace("Key", "") + " · Skip " + shot.kind;
            $("footer").replaceChildren(
              shot.kind === "arrival"
                ? "An evening of stories　"
                : "Until next time　",
              skip,
            );
          }
          sim.draw(p, i, shot);
        }
        requestAnimationFrame(frame);
        return;
      }
      const { dx, dz, side, up } = pad.tick(dt);
      ridge.tick();
      if (
        community.game.active() ||
        ridge.active() ||
        watch.active() ||
        flying.active()
      )
        compass.hide();
      if (community.game.active()) {
        $("#clock").textContent = life.tick(dt, 0);
        community.game.tick(dt, side);
        canvas.dataset.view = "pass";
        sim.draw(p, i, community.game.view);
        requestAnimationFrame(frame);
        return;
      }
      if (ridge.active()) {
        $("#clock").textContent = life.tick(dt, 0);
        community.tick(dt, life.walkers);
        ridge.pan(dt, side, up);
        $("#objective").textContent = "Three winds · Summit lookout";
        $("footer").textContent =
          "Move to pan · " + i.map.use.replace("Key", "") + " Return";
        canvas.dataset.view = "summit";
        sim.draw(p, i, ridge.view);
        requestAnimationFrame(frame);
        return;
      }
      if (watch.active()) {
        $("#clock").textContent = life.tick(dt, 0);
        community.tick(dt, life.walkers);
        $("#objective").textContent = watch.update(dt, side);
        $("footer").textContent =
          "Move left or right · " +
          i.map.use.replace("Key", "") +
          " Inspect · " +
          i.map.journal.replace("Key", "") +
          " Leave";
        canvas.dataset.view = "lake";
        sim.draw(p, i, watch.view);
        requestAnimationFrame(frame);
        return;
      }
      if (flying.active()) {
        $("#clock").textContent = life.tick(dt, 0);
        community.tick(dt, life.walkers);
        $("#objective").textContent = flying.update(dt, side, up);
        $("footer").textContent =
          "Move to steer　·　" + i.map.use.replace("Key", "") + " to land";
        canvas.dataset.view = "kite";
        sim.draw(p, i, flying.view);
        requestAnimationFrame(frame);
        return;
      }
      const { x, z } = p;
      const mounted = !!(p.riding || p.errand?.cycling);
      const factor = cycle.scale(dt, !!(dx || dz));
      sim.ground.move(p, dx * factor, dz * factor, mounted);
      if (dx || dz) sim.player.g.rotation.y = Math.atan2(dx, dz);
      const moved = Math.hypot(p.x - x, p.z - z);
      sim.player.animate(dt, moved, mounted, p.quest.parcel);
      cycle.draw(moved);
      if (p.circle === "visiting" && !gathering(p)) p.circle = "planned";
      adventure.drawRoom();
      const time = life.tick(dt, moved);
      const guide = guidedStop();
      if (gathering(p)) compass.hide();
      else compass.update(life.tracked(), life.colleague()?.name, guide);
      community.tick(dt, life.walkers);
      fx(moved);
      if (clockText.textContent !== time) clockText.textContent = time;
      const prompt = gathering(p)
        ? "Read with Medina"
        : (desk.available() ? "Library desk" : "") ||
          garden.prompt() ||
          ridge.prompt() ||
          trade.prompt() ||
          adventure.prompt() ||
          community.prompt() ||
          (life.colleague() ? "Meet " + life.colleague()!.name : "");
      let footer = prompt
        ? i.map.use.replace("Key", "") + "　 " + prompt
        : [
            i.map.forward + " · Walk",
            "Drag · Look",
            i.map.view + " · " + (i.first ? "Third" : "First") + " person",
          ]
            .join("　　 ")
            .replaceAll("Key", "");
      if (community.reading())
        footer +=
          "　·　" + i.map.journal.replace("Key", "") + " Morning reading";
      if (onShore(p))
        footer += "　·　" + i.map.journal.replace("Key", "") + " Field notes";
      if (inClub(p) && !p.mural)
        footer += "　·　" + i.map.journal.replace("Key", "") + " Art club";
      if (mounted || life.canRide() || trade.here() === "edris")
        footer +=
          "　" +
          i.map.ride.replace("Key", "") +
          " · " +
          (mounted
            ? "Dismount"
            : trade.here() === "edris"
              ? "Ride cycle"
              : "Ride donkey");
      if ($("footer").textContent !== footer) $("footer").textContent = footer;
      const position = p.x + "," + p.z,
        view = i.first ? "first" : "third";
      if (canvas.dataset.position !== position)
        canvas.dataset.position = position;
      if (canvas.dataset.view !== view) canvas.dataset.view = view;
      const task = gathering(p)
        ? "Reading circle • Speak with Medina"
        : (p.quest.invited &&
            p.education.challenges[1]?.passed &&
            guide?.task) ||
          garden.guidance() ||
          ridge.guidance() ||
          community.guidance() ||
          placards.guide() ||
          trade.guidance() ||
          guide?.task ||
          route.guidance() ||
          adventure.status();
      if (objective.textContent !== task) objective.textContent = task;
      sim.draw(p, i);
      if (!p.avatar.created) adventure.avatar();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
run();
