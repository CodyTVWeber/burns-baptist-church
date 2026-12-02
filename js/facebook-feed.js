(function () {
  var section = document.querySelector(".feeds-section");
  if (!section) return;

  var config = {
    facebookAppId: (section.getAttribute("data-facebook-app-id") || "").trim(),
    facebookPageUrl: (section.getAttribute("data-facebook-page-url") || "").trim()
  };

  loadFacebookPlugin(config);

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

  function loadFacebookPlugin(settings) {
    var feed = section.querySelector(".fb-feed");
    var plugin = feed && feed.querySelector(".fb-page");
    if (!feed || !plugin) return;
    if (settings.facebookPageUrl) plugin.setAttribute("data-href", settings.facebookPageUrl);
    whenVisible(feed, function () {
      beginFacebook(feed, plugin, settings);
    });
  }

  function beginFacebook(feed, plugin, settings) {
    var plain = { facebookAppId: "", facebookPageUrl: settings.facebookPageUrl };
    if (!settings.facebookAppId) {
      console.warn("Facebook feed: App ID missing. Showing the page embed.");
      startFacebookSdk(plugin, plain, embedResult(plugin));
      return;
    }
    startFacebookSdk(plugin, settings, onceResult(function () {
      showFacebookPlugin(plugin);
    }, function (reason) {
      console.warn("Facebook feed: Page Plugin unavailable (" + reason + "). Showing the page embed.");
      initFacebookEmbed(plugin, plain);
    }));
  }

  function embedResult(plugin) {
    return onceResult(function () {
      showFacebookPlugin(plugin);
    }, function () {
      reportFacebookEmbedFailed(plugin.parentNode);
    });
  }

  function onceResult(onReady, onFail) {
    var settled = false;
    return {
      ready: function () {
        if (settled) return;
        settled = true;
        onReady();
      },
      fail: function (reason) {
        if (settled) return;
        settled = true;
        onFail(reason);
      }
    };
  }

  function startFacebookSdk(plugin, settings, result) {
    var sdkStarted = false;
    sizeFacebookPlugin(plugin);
    window.fbAsyncInit = function () {
      sdkStarted = true;
      initFacebookSdk(settings);
      watchFacebookPlugin(plugin, result.ready, result.fail);
    };
    appendFacebookSdk(result.fail);
    setTimeout(function () {
      if (!sdkStarted) result.fail("SDK timed out");
    }, 6000);
  }

  function initFacebookSdk(settings) {
    var params = { xfbml: true, version: "v21.0" };
    if (settings.facebookAppId) params.appId = settings.facebookAppId;
    window.FB.init(params);
  }

  function appendFacebookSdk(onFail) {
    var script = document.createElement("script");
    script.async = true;
    script.defer = true;
    script.crossOrigin = "anonymous";
    script.src = "https://connect.facebook.net/en_US/sdk.js";
    script.onerror = function () { onFail("SDK failed to load"); };
    document.body.appendChild(script);
  }

  function facebookPluginHeight(plugin) {
    var span = plugin.querySelector(":scope > span");
    if (span) return span.clientHeight;
    var iframe = plugin.querySelector("iframe");
    return iframe ? iframe.clientHeight : 0;
  }

  function watchFacebookPlugin(plugin, onReady, onFail) {
    var tries = 0;
    var stable = 0;
    var timer = setInterval(function () {
      tries += 1;
      var outcome = facebookPluginOutcome(plugin, tries, stable);
      stable = outcome.stable;
      if (!outcome.ready && !outcome.failed) return;
      clearInterval(timer);
      if (outcome.ready) onReady();
      else onFail(outcome.reason);
    }, 400);
  }

  function facebookPluginOutcome(plugin, tries, stable) {
    var iframe = plugin.querySelector("iframe");
    var rendered = plugin.getAttribute("fb-xfbml-state") === "rendered";
    var height = facebookPluginHeight(plugin);
    if (iframe && rendered && height >= 150) {
      return { ready: stable + 1 >= 4, failed: false, stable: stable + 1, reason: "" };
    }
    if (iframe && rendered && height > 0 && height < 120) {
      return { ready: false, failed: true, stable: 0, reason: "plugin did not render" };
    }
    if (tries >= 16) {
      return { ready: false, failed: true, stable: 0, reason: "plugin timed out" };
    }
    return { ready: false, failed: false, stable: 0, reason: "" };
  }

  function showFacebookPlugin(plugin) {
    var feed = plugin.parentNode;
    plugin.classList.add("is-ready");
    plugin.classList.remove("is-unavailable");
    plugin.removeAttribute("aria-hidden");
    if (feed) feed.classList.add("is-plugin-ready");
  }

  function initFacebookEmbed(plugin, settings) {
    if (!window.FB || !window.FB.XFBML) {
      reportFacebookEmbedFailed(plugin.parentNode);
      return;
    }
    resetFacebookPlugin(plugin);
    initFacebookSdk(settings);
    window.FB.XFBML.parse(plugin.parentNode);
    watchFacebookPlugin(plugin, function () {
      showFacebookPlugin(plugin);
    }, function () {
      reportFacebookEmbedFailed(plugin.parentNode);
    });
  }

  function resetFacebookPlugin(plugin) {
    plugin.removeAttribute("fb-xfbml-state");
    plugin.classList.remove("fb_iframe_widget");
    var span = plugin.querySelector(":scope > span");
    if (span && span.parentNode) span.parentNode.removeChild(span);
  }

  function reportFacebookEmbedFailed(feed) {
    console.error("Facebook feed: page embed unavailable. Showing the page link.");
    showFacebookCard(feed);
  }

  function showFacebookCard(feed) {
    feed.classList.remove("is-plugin-ready");
    feed.classList.remove("is-free-embed");
    var slot = feed.querySelector(".fb-free");
    if (slot) slot.classList.add("is-unavailable");
    var plugin = feed.querySelector(".fb-page");
    if (!plugin) return;
    plugin.classList.add("is-unavailable");
    plugin.classList.remove("is-ready");
    plugin.setAttribute("aria-hidden", "true");
  }

  function sizeFacebookPlugin(plugin) {
    var wrap = plugin.parentNode;
    if (!wrap) return;
    var width = Math.floor(wrap.clientWidth);
    if (width < 180) width = 180;
    if (width > 340) width = 340;
    plugin.setAttribute("data-width", String(width));
  }
})();
