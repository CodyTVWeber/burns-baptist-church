(function () {
  var section = document.querySelector(".feeds-section");
  if (!section) return;

  var config = {
    youtubeApiKey: (section.getAttribute("data-youtube-api-key") || "").trim(),
    youtubeChannelId: (section.getAttribute("data-youtube-channel-id") || "").trim(),
    youtubePlaylistId: (section.getAttribute("data-youtube-uploads-playlist") || "").trim(),
    youtubeMax: 3
  };

  loadYoutubeFeed(config);

  function whenVisible(target, start) {
    if (!("IntersectionObserver" in window)) {
      start();
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        start();
      });
    }, { rootMargin: "240px" });
    observer.observe(target);
  }

  function playerEvent(data) {
    var payload = data;
    if (!payload) return "";
    if (typeof payload === "string") payload = parsePlayerMessage(payload);
    if (!payload || payload.channel !== "widget") return "";
    return payload.event || "";
  }

  function parsePlayerMessage(text) {
    try {
      return JSON.parse(text);
    } catch (error) {
      return null;
    }
  }

  function listenToYoutubePlayer(frame) {
    if (!frame.contentWindow) return;
    var id = frame.id || "yt-playlist-player";
    postPlayer(frame, { event: "listening", id: id, channel: "widget" });
    postPlayer(frame, {
      event: "command",
      func: "addEventListener",
      args: ["onReady"],
      id: id,
      channel: "widget"
    });
    postPlayer(frame, {
      event: "command",
      func: "addEventListener",
      args: ["onError"],
      id: id,
      channel: "widget"
    });
  }

  function postPlayer(frame, message) {
    frame.contentWindow.postMessage(JSON.stringify(message), "*");
  }

  function watchYoutubeEmbed(mount, onFail) {
    var frame = mount.querySelector(".yt-fallback iframe");
    if (!frame) {
      onFail();
      return function () {};
    }
    return bindYoutubeEmbed(frame, onFail);
  }

  function bindYoutubeEmbed(frame, onFail) {
    var state = { settled: false, timer: 0 };
    function finish(failed) {
      if (state.settled) return;
      state.settled = true;
      clearTimeout(state.timer);
      window.removeEventListener("message", onMessage);
      if (failed) onFail();
    }
    function onMessage(event) {
      if (event.source !== frame.contentWindow) return;
      var name = playerEvent(event.data);
      if (name === "onError") finish(true);
      if (name === "onReady" || name === "initialDelivery") finish(false);
    }
    frame.addEventListener("error", function () { finish(true); });
    frame.addEventListener("load", function () { listenToYoutubePlayer(frame); });
    window.addEventListener("message", onMessage);
    state.timer = setTimeout(function () { finish(true); }, 8000);
    return function () { finish(false); };
  }

  function warnYoutubeApi(error) {
    var detail = error && error.message ? error.message : "request failed";
    console.warn("YouTube feed: Data API unavailable (" + detail + "). Showing the playlist player.");
  }

  function showYoutubeCard(mount) {
    if (mount.classList.contains("is-api") || mount.classList.contains("is-channel-card")) return;
    mount.classList.add("is-channel-card");
    console.error("YouTube feed: playlist player unavailable. Showing the channel link.");
  }

  function uploadsPlaylistId() {
    if (config.youtubePlaylistId) return config.youtubePlaylistId;
    if (config.youtubeChannelId.indexOf("UC") === 0) {
      return "UU" + config.youtubeChannelId.slice(2);
    }
    return "";
  }

  function loadYoutubeFeed(settings) {
    var mount = document.getElementById("youtube-feed");
    if (!mount) return;
    whenVisible(mount, function () {
      startYoutube(mount, settings);
    });
  }

  function startYoutube(mount, settings) {
    var cancelEmbedWatch = watchYoutubeEmbed(mount, function () {
      showYoutubeCard(mount);
    });
    if (!settings.youtubeApiKey) {
      console.warn("YouTube feed: Data API key missing. Showing the playlist player.");
      return;
    }
    loadYoutubeApi(mount, settings, cancelEmbedWatch);
  }

  function loadYoutubeApi(mount, settings, cancelEmbedWatch) {
    var playlistId = uploadsPlaylistId();
    var request = playlistId
      ? fetchPlaylist(settings.youtubeApiKey, playlistId)
      : fetchChannelPlaylist(settings);
    request
      .then(function (videoIds) {
        if (!videoIds || !videoIds.length) throw new Error("no videos");
        return fetchVideos(settings.youtubeApiKey, videoIds);
      })
      .then(function (videos) {
        if (!videos || !videos.length) throw new Error("no videos");
        cancelEmbedWatch();
        renderYoutubeGrid(mount, videos.slice(0, settings.youtubeMax));
      })
      .catch(function (error) {
        if (mount.classList.contains("is-channel-card")) return;
        if (mount.classList.contains("is-api")) return;
        warnYoutubeApi(error);
      });
  }

  function fetchChannelPlaylist(settings) {
    if (!settings.youtubeChannelId) return Promise.resolve([]);
    var url =
      "https://www.googleapis.com/youtube/v3/channels?part=contentDetails&id=" +
      encodeURIComponent(settings.youtubeChannelId) +
      "&key=" +
      encodeURIComponent(settings.youtubeApiKey);
    return fetch(url)
      .then(readJson)
      .then(function (body) {
        var item = body.items && body.items[0];
        var playlist =
          item &&
          item.contentDetails &&
          item.contentDetails.relatedPlaylists &&
          item.contentDetails.relatedPlaylists.uploads;
        if (!playlist) return [];
        return fetchPlaylist(settings.youtubeApiKey, playlist);
      });
  }

  function fetchPlaylist(apiKey, playlistId) {
    var url =
      "https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&maxResults=4&playlistId=" +
      encodeURIComponent(playlistId) +
      "&key=" +
      encodeURIComponent(apiKey);
    return fetch(url)
      .then(readJson)
      .then(function (body) {
        var ids = [];
        var seen = {};
        (body.items || []).forEach(function (item) {
          var id =
            (item.contentDetails && item.contentDetails.videoId) ||
            (item.snippet && item.snippet.resourceId && item.snippet.resourceId.videoId);
          if (id && !seen[id]) {
            seen[id] = true;
            ids.push(id);
          }
        });
        return ids;
      });
  }

  function fetchVideos(apiKey, videoIds) {
    var url =
      "https://www.googleapis.com/youtube/v3/videos?part=snippet,liveStreamingDetails&id=" +
      encodeURIComponent(videoIds.join(",")) +
      "&key=" +
      encodeURIComponent(apiKey);
    return fetch(url)
      .then(readJson)
      .then(function (body) {
        var byId = {};
        (body.items || []).forEach(function (item) {
          byId[item.id] = parseVideo(item);
        });
        var videos = [];
        videoIds.forEach(function (id) {
          if (byId[id]) videos.push(byId[id]);
        });
        videos.sort(function (a, b) {
          if (a.live && !b.live) return -1;
          if (!a.live && b.live) return 1;
          return 0;
        });
        return videos;
      });
  }

  function parseVideo(item) {
    var snippet = item.snippet || {};
    var thumbs = snippet.thumbnails || {};
    var thumb = thumbs.medium || thumbs.high || thumbs.default || {};
    return {
      id: item.id,
      title: snippet.title || "Church recording",
      thumbUrl: thumb.url || "https://i.ytimg.com/vi/" + item.id + "/mqdefault.jpg",
      live: snippet.liveBroadcastContent === "live",
      upcoming: snippet.liveBroadcastContent === "upcoming"
    };
  }

  function readJson(response) {
    return response.json().then(function (body) {
      if (response.ok) return body;
      var apiError = body && body.error;
      var message = (apiError && apiError.message) || "YouTube request failed";
      throw new Error(message);
    });
  }

  function renderYoutubeGrid(mount, videos) {
    var grid = document.createElement("div");
    grid.className = "yt-grid";
    videos.forEach(function (video) {
      grid.appendChild(videoCard(video));
    });
    var fallback = mount.querySelector(".yt-fallback");
    if (fallback) fallback.replaceWith(grid);
    mount.classList.remove("is-channel-card");
    mount.classList.add("is-api");
  }

  function videoCard(video) {
    var card = document.createElement("a");
    card.className = "yt-card";
    card.href = "https://www.youtube.com/watch?v=" + encodeURIComponent(video.id);
    card.target = "_blank";
    card.rel = "noopener noreferrer";
    card.appendChild(videoMedia(video));
    card.appendChild(videoTitle(video));
    card.addEventListener("click", function (event) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
      event.preventDefault();
      updatePlayingCard(card, video);
    });
    return card;
  }

  function videoMedia(video) {
    var media = document.createElement("div");
    media.className = "yt-media";
    appendLiveBadge(media, video);
    media.appendChild(videoThumb(video));
    media.appendChild(playIcon());
    return media;
  }

  function appendLiveBadge(media, video) {
    if (!video.live && !video.upcoming) return;
    var badge = document.createElement("span");
    badge.className = "yt-badge";
    badge.textContent = video.live ? "Live" : "Upcoming";
    media.appendChild(badge);
  }

  function videoThumb(video) {
    var img = document.createElement("img");
    img.src = video.thumbUrl;
    img.alt = "";
    img.loading = "lazy";
    img.width = 320;
    img.height = 180;
    return img;
  }

  function playIcon() {
    var play = document.createElement("span");
    play.className = "yt-play";
    play.setAttribute("aria-hidden", "true");
    play.innerHTML =
      '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M8.4 6.6v10.8L18 12z"/></svg>';
    return play;
  }

  function videoTitle(video) {
    var title = document.createElement("h4");
    title.textContent = video.title;
    var sr = document.createElement("span");
    sr.className = "sr-only";
    sr.textContent = " (opens in a new tab)";
    title.appendChild(sr);
    return title;
  }

  function updatePlayingCard(card, video) {
    var feed = document.getElementById("youtube-feed");
    if (feed) {
      feed.querySelectorAll(".yt-card.is-playing").forEach(function (openCard) {
        if (openCard !== card) restoreCard(openCard);
      });
    }

    if (card.classList.contains("is-playing")) return;

    var media = card.querySelector(".yt-media");
    if (!media) return;
    card.dataset.thumbHtml = media.innerHTML;
    card.classList.add("is-playing");
    media.replaceChildren();

    var frame = document.createElement("iframe");
    frame.src =
      "https://www.youtube-nocookie.com/embed/" +
      encodeURIComponent(video.id) +
      "?autoplay=1&rel=0";
    frame.title = video.title;
    frame.allow =
      "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    frame.allowFullscreen = true;
    media.appendChild(frame);
  }

  function restoreCard(card) {
    var media = card.querySelector(".yt-media");
    if (!media || !card.dataset.thumbHtml) return;
    media.innerHTML = card.dataset.thumbHtml;
    card.classList.remove("is-playing");
    delete card.dataset.thumbHtml;
  }
})();
