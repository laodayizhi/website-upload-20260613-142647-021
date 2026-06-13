(function () {
  window.initMoviePlayer = function (config) {
    var video = document.getElementById(config.videoId);
    var button = document.getElementById(config.buttonId);
    var overlay = document.getElementById(config.overlayId);
    var bound = false;
    var hls = null;

    if (!video || !config.url) {
      return;
    }

    function bindSource() {
      if (bound) {
        return;
      }
      bound = true;
      if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = config.url;
      } else if (window.Hls && window.Hls.isSupported()) {
        hls = new window.Hls({ enableWorker: true });
        hls.loadSource(config.url);
        hls.attachMedia(video);
      } else {
        video.src = config.url;
      }
    }

    function playVideo() {
      bindSource();
      if (overlay) {
        overlay.classList.add("is-hidden");
      }
      var promise = video.play();
      if (promise && typeof promise.catch === "function") {
        promise.catch(function () {});
      }
    }

    if (button) {
      button.addEventListener("click", playVideo);
    }
    Array.prototype.slice.call(document.querySelectorAll("[data-start-player]")).forEach(function (link) {
      link.addEventListener("click", function (event) {
        event.preventDefault();
        video.scrollIntoView({ behavior: "smooth", block: "center" });
        playVideo();
      });
    });
    if (overlay) {
      overlay.addEventListener("click", playVideo);
    }
    video.addEventListener("click", function () {
      if (!bound || video.paused) {
        playVideo();
      }
    });
    window.addEventListener("pagehide", function () {
      if (hls) {
        hls.destroy();
      }
    });
  };
})();
