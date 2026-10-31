/* A small, optional motion layer. Page content and navigation remain ordinary HTML. */
(() => {
  "use strict";

  const root = document.documentElement;
  const base = new URL("./", document.currentScript.src);
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const storageKey = `kalpravah-motion:${base.pathname}`;
  const nativePassages = "onpageswap" in window && "onpagereveal" in window;
  root.dataset.roomTransitions = nativePassages ? "native" : "fallback";
  const normalPath = (url) => new URL(url, location.href).pathname.replace(/index\.html$/, "").replace(/\/?$/, "/");
  const currentPath = normalPath(location.href);
  const homePath = normalPath(base.href);
  let arrival = null;
  let outgoingImage = null;
  let leaving = false;

  function read(key) {
    try { return sessionStorage.getItem(`${storageKey}:${key}`); } catch { return null; }
  }
  function write(key, value) {
    try { sessionStorage.setItem(`${storageKey}:${key}`, value); } catch { /* Storage is optional. */ }
  }
  function clear(key) {
    try { sessionStorage.removeItem(`${storageKey}:${key}`); } catch { /* Storage is optional. */ }
  }
  function direction(from, to) {
    const rooms = [homePath, ...["about", "projects", "services", "contact"].map((room) => `${homePath}${room}/`)];
    const source = normalPath(from);
    const destination = normalPath(to);
    const sourceIndex = rooms.indexOf(source);
    const destinationIndex = rooms.indexOf(destination);
    if (source.includes("/projects/") && destination === `${homePath}projects/`) return "back";
    return sourceIndex >= 0 && destinationIndex >= 0 && destinationIndex < sourceIndex ? "back" : "forward";
  }

  try {
    const pending = JSON.parse(read("passage") || "null");
    if (pending && pending.to === currentPath && Date.now() - pending.at < 10000 && Date.now() >= pending.at) {
      arrival = pending;
      root.dataset.roomDirection = pending.direction === "back" ? "back" : "forward";
      if (pending.project) root.dataset.roomProject = "";
      if (!nativePassages && !reducedMotion.matches) root.dataset.roomArrival = "";
    }
  } catch { /* A stale or unavailable session must never prevent navigation. */ }
  clear("passage");

  function clearProjectImage() {
    if (outgoingImage) outgoingImage.style.removeProperty("view-transition-name");
    outgoingImage = null;
    document.querySelector(".case-detail-cover img")?.style.removeProperty("view-transition-name");
    delete root.dataset.roomProject;
  }

  window.addEventListener("pageswap", (event) => {
    if (!event.viewTransition) return;
    if (reducedMotion.matches) return event.viewTransition.skipTransition();
    if (event.activation?.entry?.url) root.dataset.roomDirection = direction(location.href, event.activation.entry.url);
    event.viewTransition.finished.catch(() => {}).finally(clearProjectImage);
  });

  window.addEventListener("pagereveal", (event) => {
    if (!event.viewTransition) return;
    if (reducedMotion.matches) return event.viewTransition.skipTransition();
    const previous = window.navigation?.activation?.from?.url;
    if (previous) root.dataset.roomDirection = direction(previous, location.href);
    if (arrival?.project) {
      const cover = document.querySelector(".case-detail-cover img");
      if (cover) cover.style.viewTransitionName = "project-photograph";
    }
    event.viewTransition.finished.catch(() => {}).finally(() => {
      clearProjectImage();
      arrival = null;
    });
  });

  window.addEventListener("pageshow", (event) => {
    leaving = false;
    delete root.dataset.roomDeparture;
    if (event.persisted) {
      clearProjectImage();
      delete root.dataset.roomArrival;
    }
  });

  // Run after existing carousel/modal handlers, so their prevented clicks stay local.
  window.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest("a[href]");
    if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self") || link.matches("[data-open-project], [data-placeholder]")) return;
    const destination = new URL(link.href, location.href);
    if (destination.origin !== location.origin || !["http:", "https:", "file:"].includes(destination.protocol) || !destination.pathname.startsWith(base.pathname)) return;
    if (normalPath(destination.href) === currentPath) return;
    if (leaving) { event.preventDefault(); return; }

    const project = Boolean(link.matches(".case-tile, .project-card, .slide") && link.querySelector("img"));
    root.dataset.roomDirection = direction(location.href, destination.href);
    write("passage", JSON.stringify({ to: normalPath(destination.href), at: Date.now(), direction: root.dataset.roomDirection, project }));

    if (reducedMotion.matches) return;
    if (nativePassages) {
      if (project) {
        root.dataset.roomProject = "";
        outgoingImage = link.querySelector("img");
        outgoingImage.style.viewTransitionName = "project-photograph";
      }
      return;
    }

    // Browsers without cross-document transitions use a short plaster-wall passage.
    event.preventDefault();
    leaving = true;
    root.dataset.roomDeparture = "";
    window.setTimeout(() => location.assign(destination.href), 230);
    window.setTimeout(() => {
      leaving = false;
      delete root.dataset.roomDeparture;
    }, 1800);
  });

  document.addEventListener("DOMContentLoaded", () => {
    window.setTimeout(() => { delete root.dataset.roomArrival; }, 1000);
  }, { once: true });
})();
