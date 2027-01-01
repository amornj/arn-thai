// Click-to-read flashcards, powered by the self-hosted Capy Nano TTS v0.3.0.
(function () {
  'use strict';

  var context = null;
  var worker = null;
  var ready = null;
  var rejectReady = null;
  var loadTimer = null;
  var speechTimer = null;
  var requestId = 0;
  var active = false;
  var synthesisDone = false;
  var nextStart = 0;
  var sources = new Set();
  var scriptBase = new URL('.', document.currentScript.src);

  function update(state, message) {
    var button = document.getElementById('readCardButton');
    var status = document.getElementById('cardAudioStatus');
    if (button) {
      button.classList.toggle('is-reading', state === 'loading' || state === 'speaking');
      button.setAttribute('aria-pressed', String(active));
      button.setAttribute('aria-busy', String(state === 'loading'));
      button.setAttribute('aria-label', active ? 'Stop reading aloud' : 'Read Thai word aloud');
      button.title = active ? 'Stop reading aloud' : 'Read Thai word aloud';
      button.querySelector('.read-card-label').textContent = active ? 'Stop' : 'Listen';
    }
    if (status) {
      status.textContent = message || '';
      status.classList.toggle('audio-error', state === 'error');
    }
  }

  function stop() {
    ++requestId;
    active = false;
    synthesisDone = false;
    clearTimeout(speechTimer);
    speechTimer = null;
    if (worker) worker.postMessage({ cancel: true });
    sources.forEach(function (source) {
      source.onended = null;
      try { source.stop(); } catch (_) { /* Already ended. */ }
      source.disconnect();
    });
    sources.clear();
    nextStart = 0;
    update('idle');
  }

  function fail(error) {
    stop();
    console.error('Flashcard audio:', error);
    update('error', 'Audio unavailable. Tap Listen to try again.');
  }

  function resetWorker(error) {
    clearTimeout(loadTimer);
    loadTimer = null;
    if (worker) worker.terminate();
    worker = null;
    ready = null;
    if (rejectReady) rejectReady(error);
    rejectReady = null;
  }

  function finishIfDrained() {
    if (!active || !synthesisDone || sources.size) return;
    active = false;
    clearTimeout(speechTimer);
    speechTimer = null;
    update('idle');
  }

  function play(samples) {
    if (!samples.length) return;
    var buffer = context.createBuffer(1, samples.length, 24000);
    buffer.copyToChannel(samples, 0);
    var source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(context.destination);
    sources.add(source);
    source.onended = function () {
      sources.delete(source);
      source.disconnect();
      finishIfDrained();
    };
    nextStart = Math.max(nextStart, context.currentTime + 0.02);
    source.start(nextStart);
    nextStart += buffer.duration;
    update('speaking', 'Reading aloud…');
  }

  function loadWorker() {
    if (ready) return ready;
    var resolveLoad;
    var loading = new Promise(function (resolve, reject) {
      resolveLoad = resolve;
      rejectReady = reject;
    });
    ready = loading;
    try {
      worker = new Worker(new URL('capy/worker.js', scriptBase), { type: 'module' });
      loadTimer = setTimeout(function () {
        resetWorker(new Error('The speech model took too long to load.'));
      }, 30000);
      worker.onmessage = function (event) {
        var data = event.data;
        if (data.ready) {
          clearTimeout(loadTimer);
          loadTimer = null;
          rejectReady = null;
          resolveLoad();
          return;
        }
        if (data.error && !data.id) {
          resetWorker(new Error(data.error));
          return;
        }
        if (!active || data.id !== requestId) return;
        if (data.error) {
          resetWorker(new Error(data.error));
          fail(new Error(data.error));
          return;
        }
        try {
          if (data.samples) play(data.samples);
          if (data.done) { synthesisDone = true; finishIfDrained(); }
        } catch (error) { fail(error); }
      };
      worker.onerror = function (event) {
        event.preventDefault();
        var error = new Error(event.message || 'The speech worker failed.');
        var wasLoading = !!rejectReady;
        resetWorker(error);
        if (!wasLoading && active) fail(error);
      };
      worker.onmessageerror = function () {
        var error = new Error('The speech worker returned unreadable audio.');
        var wasLoading = !!rejectReady;
        resetWorker(error);
        if (!wasLoading && active) fail(error);
      };
    } catch (error) { resetWorker(error); }
    return loading;
  }

  async function toggle(text) {
    if (active) { stop(); return; }
    text = String(text || '').trim();
    if (!text) return;
    var id = ++requestId;
    active = true;
    synthesisDone = false;
    update('loading', 'Preparing audio…');
    try {
      var AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext || !window.Worker) throw new Error('This browser does not support flashcard audio.');
      if (!context || context.state === 'closed') context = new AudioContext();
      // Resume inside the original tap, before awaiting model downloads (iOS/Safari).
      var resumed = context.resume();
      await Promise.all([resumed, loadWorker()]);
      if (!active || id !== requestId) return;
      if (context.state !== 'running') throw new Error('Audio playback is paused.');
      nextStart = context.currentTime;
      speechTimer = setTimeout(function () {
        if (id !== requestId || !active) return;
        resetWorker(new Error('Speech generation timed out.'));
        fail(new Error('Speech generation timed out.'));
      }, 30000);
      worker.postMessage({ id: id, text: text, voice: 'female', speed: 1 });
    } catch (error) {
      if (id === requestId && active) fail(error);
    }
  }

  window.flashcardAudio = { toggle: toggle, stop: stop };
  window.addEventListener('pagehide', stop);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop();
  });
})();
