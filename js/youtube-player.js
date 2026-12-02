(function () {
  var PLAYING = 1;
  var BUFFERING = 3;
  var WIDGET = "widget";
  var COMMAND = "command";
  var WATCHING = "is-watching";
  var EXPANDED = "is-expanded";
  var THEATER = "yt-theater";
  var CLOSE = "yt-close";
  var PLAYER_ALLOW =
    "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
  var activeTrigger = null;
  var boundFrames = new WeakSet();
  var boundSlots = new WeakSet();

  window.bbcPlayer = { play: playRecording, armPlaylist: armPlaylist, close: closeOpenRecording };
  document.addEventListener("keydown", onEscape);

  function onEscape(event) {
    if (event.key === "Escape") closeOpenRecording();
  }

  function playRecording(video, trigger) {
    closeOpenRecording();
    var overlay = theaterShell(video.title);
    overlay.appendChild(recordingFrame(video));
    document.body.appendChild(overlay);
    document.body.classList.add(WATCHING);
    activeTrigger = trigger;
    focusClose(overlay);
  }

  function armPlaylist(frame) {
    if (boundFrames.has(frame)) return;
    boundFrames.add(frame);
    post(frame, commandFor(frame, "addEventListener"));
    window.addEventListener("message", playbackMessage(frame));
  }

  function playbackMessage(frame) {
    return function (event) {
      if (event.source !== frame.contentWindow) return;
      if (!playerIsStarting(event.data)) return;
      expandPlaylist(frame);
    };
  }

  function playerIsStarting(data) {
    var state = Number(playbackState(data));
    return state === PLAYING || state === BUFFERING;
  }

  function playbackState(data) {
    var payload = payloadOf(data);
    if (!payload || payload.event !== "onStateChange") return null;
    return payload.info;
  }

  function payloadOf(data) {
    if (!data) return null;
    if (typeof data !== "string") return data;
    return parsePayload(data);
  }

  function parsePayload(text) {
    try {
      return JSON.parse(text);
    } catch (error) {
      return null;
    }
  }

  function expandPlaylist(frame) {
    var slot = frame.closest(".yt-fallback");
    if (!slot || slot.classList.contains(EXPANDED)) return;
    prepareSlot(slot);
    slot.classList.add(EXPANDED);
    slot.appendChild(theaterClose());
    document.body.classList.add(WATCHING);
    focusClose(slot);
  }

  function theaterShell(title) {
    var overlay = document.createElement("div");
    overlay.className = THEATER;
    setDialog(overlay, title);
    overlay.appendChild(theaterClose());
    overlay.addEventListener("click", backdropClick);
    return overlay;
  }

  function recordingFrame(video) {
    var frame = document.createElement("iframe");
    frame.src = embedUrl(video.id);
    frame.title = video.title;
    frame.allow = PLAYER_ALLOW;
    frame.allowFullscreen = true;
    return frame;
  }

  function backdropClick(event) {
    if (event.currentTarget === event.target) closeOpenRecording();
  }

  function closeOpenRecording() {
    var slot = document.querySelector(".yt-fallback." + EXPANDED);
    if (!slot) {
      removeTheater();
      return;
    }
    collapsePlaylist(slot);
  }

  function prepareSlot(slot) {
    setDialog(slot, "Recent recordings");
    if (boundSlots.has(slot)) return;
    boundSlots.add(slot);
    slot.addEventListener("click", backdropClick);
  }

  function theaterClose() {
    var close = document.createElement("button");
    close.type = "button";
    close.className = CLOSE;
    close.textContent = "Close";
    close.setAttribute("aria-label", "Close recording");
    close.addEventListener("click", closeOpenRecording);
    return close;
  }

  function setDialog(node, label) {
    node.setAttribute("role", "dialog");
    node.setAttribute("aria-modal", "true");
    node.setAttribute("aria-label", label);
  }

  function collapsePlaylist(slot) {
    pauseFrame(slot.querySelector("iframe"));
    slot.classList.remove(EXPANDED);
    removeClose(slot);
    endWatching();
  }

  function removeTheater() {
    var overlay = document.querySelector("." + THEATER);
    if (!overlay) return;
    overlay.remove();
    endWatching();
  }

  function focusClose(root) {
    var close = root.querySelector("." + CLOSE);
    if (close) close.focus();
  }

  function embedUrl(id) {
    return "https://www.youtube-nocookie.com/embed/" +
      encodeURIComponent(id) + "?autoplay=1&rel=0&playsinline=1";
  }

  function pauseFrame(frame) {
    if (!frame || !frame.contentWindow) return;
    post(frame, commandFor(frame, "pauseVideo"));
  }

  function removeClose(root) {
    var close = root.querySelector("." + CLOSE);
    if (close) close.remove();
  }

  function endWatching() {
    document.body.classList.remove(WATCHING);
    if (!activeTrigger) return;
    activeTrigger.focus();
    activeTrigger = null;
  }

  function commandFor(frame, name) {
    var args = [];
    if (name !== "pauseVideo") args = ["onStateChange"];
    return {
      event: COMMAND,
      func: name,
      args: args,
      id: playerId(frame),
      channel: WIDGET
    };
  }

  function post(frame, message) {
    frame.contentWindow.postMessage(JSON.stringify(message), "*");
  }

  function playerId(frame) {
    return frame.id || "yt-playlist-player";
  }
})();
