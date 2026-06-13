import { H as Hls } from './hls-dru42stk.js';

function setMessage(frame, text) {
    var message = frame.querySelector('[data-player-message]');
    if (message) {
        message.textContent = text || '';
    }
}

function canPlayNative(video, source) {
    return video.canPlayType('application/vnd.apple.mpegurl') || /\.mp4(\?|$)/i.test(source);
}

function setupHls(video, source, frame) {
    if (!source) {
        setMessage(frame, '当前影片暂未配置播放源。');
        return Promise.reject(new Error('Missing video source'));
    }

    if (canPlayNative(video, source)) {
        video.src = source;
        return video.play();
    }

    if (Hls && Hls.isSupported()) {
        var hls = new Hls({
            enableWorker: true,
            lowLatencyMode: true,
            backBufferLength: 90
        });
        hls.loadSource(source);
        hls.attachMedia(video);
        frame._hlsInstance = hls;
        return new Promise(function (resolve, reject) {
            hls.on(Hls.Events.MANIFEST_PARSED, function () {
                video.play().then(resolve).catch(reject);
            });
            hls.on(Hls.Events.ERROR, function (event, data) {
                if (data && data.fatal) {
                    reject(new Error(data.details || 'HLS playback error'));
                }
            });
        });
    }

    video.src = source;
    return video.play();
}

function initPlayer(frame) {
    var video = frame.querySelector('video[data-src]');
    var button = frame.querySelector('.play-overlay');
    if (!video || !button) {
        return;
    }

    var started = false;
    button.addEventListener('click', function () {
        if (started) {
            video.play();
            return;
        }
        started = true;
        frame.classList.add('is-playing');
        setMessage(frame, '正在加载播放源...');
        setupHls(video, video.getAttribute('data-src'), frame)
            .then(function () {
                setMessage(frame, '');
            })
            .catch(function () {
                frame.classList.remove('is-playing');
                started = false;
                setMessage(frame, '播放源加载失败，请检查网络或稍后重试。');
            });
    });
}

document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-player]').forEach(initPlayer);
});
