(function (global) {
  'use strict';

  var currentAudioEl = null;
  var sequenceCancelled = false;
  var sequenceTimer = null;
  var playbackToken = 0;
  var activeVoice = null;
  var preferredVoiceURI = '';
  var wordTimers = [];
  var voiceListeners = [];

  function isRoboticVoice(v) {
    if (!v || !v.name) return false;
    if (/natural|online|google/i.test(v.name)) return false;
    return /desktop|zira|david|mark|hazel|george|susan|espeak/i.test(v.name);
  }

  function scoreVoice(v) {
    if (!v || !/^en/i.test(v.lang)) return -9999;
    var score = 0;
    var name = v.name || '';

    if (/natural|online/i.test(name)) score += 120;
    if (/google/i.test(name)) score += 90;
    if (/ava|emma|jenny|aria|samantha|karen|serena|moira|daniel|siri/i.test(name) && !/desktop/i.test(name)) {
      score += 70;
    }
    if (!v.localService) score += 35;
    if (isRoboticVoice(v)) score -= 120;
    if (/^en[-_]US/i.test(v.lang)) score += 12;
    if (/female|ava|emma|jenny|aria|samantha|karen|serena/i.test(name)) score += 8;

    return score;
  }

  function getEnglishVoices() {
    if (!('speechSynthesis' in global)) return [];
    var voices = (global.speechSynthesis.getVoices() || []).filter(function (v) {
      return /^en/i.test(v.lang);
    });
    return voices.slice().sort(function (a, b) {
      return scoreVoice(b) - scoreVoice(a);
    });
  }

  function pickEnglishVoice() {
    var sorted = getEnglishVoices();
    if (!sorted.length) return null;

    if (preferredVoiceURI) {
      var manual = sorted.find(function (v) { return v.voiceURI === preferredVoiceURI; });
      if (manual) return manual;
    }
    return sorted[0];
  }

  function refreshVoices() {
    activeVoice = pickEnglishVoice();
    voiceListeners.forEach(function (fn) {
      try { fn(getEnglishVoices(), activeVoice); } catch (e) {}
    });
  }

  if ('speechSynthesis' in global) {
    refreshVoices();
    global.speechSynthesis.onvoiceschanged = refreshVoices;
  }

  function clearWordTimers() {
    wordTimers.forEach(function (id) { clearTimeout(id); });
    wordTimers = [];
  }

  function toPlaybackRate(rate) {
    // "Yavaş" (slow) -> 0.8, "Normal" -> 1.0
    return rate < 0.9 ? 0.8 : 1.0;
  }

  function stop() {
    playbackToken += 1;
    sequenceCancelled = true;
    if (sequenceTimer !== null) {
      clearTimeout(sequenceTimer);
      sequenceTimer = null;
    }
    clearWordTimers();
    if (currentAudioEl) {
      try {
        currentAudioEl.pause();
        currentAudioEl.currentTime = 0;
      } catch (e) {}
      currentAudioEl = null;
    }
    if ('speechSynthesis' in global) {
      try { global.speechSynthesis.cancel(); } catch (e) {}
    }
  }

  function tokenizeWords(text) {
    var tokens = [];
    var regex = /\S+/g;
    var match;
    while ((match = regex.exec(text)) !== null) {
      var raw = match[0];
      var pauseBoost = /[.!?]$/.test(raw) ? 3.2 : (/[,;:]$/.test(raw) ? 1.8 : 0);
      var cleanLen = raw.replace(/[^a-zA-Z0-9]/g, '').length || 1;
      tokens.push({
        raw: raw,
        start: match.index,
        weight: Math.max(2.2, cleanLen * 0.85) + pauseBoost
      });
    }
    return tokens;
  }

  function scheduleWordFallback(text, rate, onWord, initialDelayMs) {
    clearWordTimers();
    if (!onWord || !text) return;

    var tokens = tokenizeWords(text);
    if (!tokens.length) return;

    var totalWeight = tokens.reduce(function (sum, t) { return sum + t.weight; }, 0);
    // Estimate ~82ms per weight unit at rate=1.0, scaled inversely by rate
    var msPerWeight = 82 / Math.max(0.55, rate || 0.85);
    var elapsed = initialDelayMs || 0;

    tokens.forEach(function (tok, idx) {
      var delay = Math.round(elapsed);
      var tid = setTimeout(function () {
        if (!sequenceCancelled) {
          onWord(tok.start, tok.raw);
        }
      }, delay);
      wordTimers.push(tid);
      if (idx < tokens.length - 1) {
        elapsed += (tok.weight / totalWeight) * (totalWeight * msPerWeight);
      }
    });
  }

  function speakWithSynthesis(text, rate, onStart, onEnd, onWord) {
    if (!('speechSynthesis' in global)) {
      if (onStart) onStart();
      scheduleWordFallback(text, rate, onWord, 0);
      var t = setTimeout(function () {
        clearWordTimers();
        if (onEnd) onEnd();
      }, 900);
      wordTimers.push(t);
      return;
    }

    var utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-US';
    utter.rate = rate || 0.82;
    utter.pitch = 1.0;
    if (!activeVoice) activeVoice = pickEnglishVoice();
    if (activeVoice) {
      utter.voice = activeVoice;
      utter.lang = activeVoice.lang || 'en-US';
    }

    var usedRealBoundary = false;
    var fallbackGateTimer = null;

    utter.onstart = function () {
      if (onStart) onStart();
      if (onWord) {
        var tokens = tokenizeWords(text);
        if (tokens.length) onWord(tokens[0].start, tokens[0].raw);

        // If voice doesn't emit onboundary within 180ms, activate proportional sync
        fallbackGateTimer = setTimeout(function () {
          if (!usedRealBoundary && !sequenceCancelled) {
            scheduleWordFallback(text, utter.rate, onWord, 0);
          }
        }, 180);
        wordTimers.push(fallbackGateTimer);
      }
    };

    utter.onboundary = function (e) {
      if (sequenceCancelled || !onWord) return;
      if (e.name === 'word' || (typeof e.charIndex === 'number' && !e.name)) {
        if (!usedRealBoundary) {
          usedRealBoundary = true;
          clearWordTimers();
        }
        onWord(e.charIndex);
      }
    };

    utter.onend = function () {
      clearWordTimers();
      if (onEnd) onEnd();
    };

    utter.onerror = function () {
      clearWordTimers();
      if (onEnd) onEnd();
    };

    global.speechSynthesis.speak(utter);
  }

  function play(options) {
    stop();
    sequenceCancelled = false;
    var token = playbackToken;

    var text = options.text || '';
    var audioUrl = options.audioUrl || '';
    var useAudioFile = Boolean(options.useAudioFile && audioUrl);
    var rate = options.rate || 0.82;
    var onStart = options.onStart;
    var onEnd = options.onEnd;
    var onWord = options.onWord;

    if (useAudioFile) {
      var audio = new Audio(audioUrl);
      currentAudioEl = audio;
      audio.playbackRate = toPlaybackRate(rate);
      var settled = false;
      var synthesisDone = false;

      function fallbackToSynthesis() {
        if (settled) return;
        settled = true;
        clearWordTimers();
        if (currentAudioEl === audio) currentAudioEl = null;
        if (sequenceCancelled || token !== playbackToken) return;
        console.warn('[LittleTalesAudio] MP3 yuklenemedi, speechSynthesis yedegine geciliyor: ' + audioUrl);
        speakWithSynthesis(text, rate, onStart, function () {
          if (synthesisDone) return;
          synthesisDone = true;
          if (onEnd) onEnd();
        }, onWord);
      }

      audio.onplay = function () {
        if (token !== playbackToken) return;
        if (onStart) onStart();
        scheduleWordFallback(text, audio.playbackRate, onWord, 0);
      };
      audio.onended = function () {
        if (settled) return;
        settled = true;
        clearWordTimers();
        if (currentAudioEl === audio) currentAudioEl = null;
        if (token !== playbackToken) return;
        if (onEnd) onEnd();
      };
      audio.onerror = fallbackToSynthesis;
      try {
        var played = audio.play();
        if (played && typeof played.catch === 'function') {
          played.catch(fallbackToSynthesis);
        }
      } catch (e) {
        fallbackToSynthesis();
      }
      return;
    }

    speakWithSynthesis(text, rate, onStart, onEnd, onWord);
  }

  function playSequence(items, options) {
    stop();
    sequenceCancelled = false;
    var token = playbackToken;

    var rate = (options && options.rate) || 0.82;
    var useAudioFile = Boolean(options && options.useAudioFile);
    var onAllEnd = options && options.onAllEnd;
    var idx = 0;

    function finishAll() {
      if (sequenceCancelled || token !== playbackToken) return;
      if (onAllEnd) onAllEnd();
    }

    function next() {
      if (sequenceCancelled || token !== playbackToken) return;
      if (idx >= items.length) {
        finishAll();
        return;
      }

      var item = items[idx++];
      var text = item.text || '';
      var audioUrl = item.audioUrl || '';
      var settled = false;
      var fallbackUsed = false;
      var audio = null;

      function handleDone() {
        if (settled) return;
        settled = true;
        clearWordTimers();
        if (audio && currentAudioEl === audio) currentAudioEl = null;
        if (sequenceCancelled || token !== playbackToken) return;
        if (item.onEnd) item.onEnd();
        if (idx >= items.length) {
          finishAll();
          return;
        }
        var pauseMs = toPlaybackRate(rate) < 1.0 ? 340 : 220;
        sequenceTimer = setTimeout(function () {
          sequenceTimer = null;
          next();
        }, pauseMs);
      }

      function fallbackToSynthesis() {
        if (fallbackUsed || settled) return;
        fallbackUsed = true;
        clearWordTimers();
        if (audio && currentAudioEl === audio) currentAudioEl = null;
        if (sequenceCancelled || token !== playbackToken) return;
        console.warn('[LittleTalesAudio] MP3 yuklenemedi, speechSynthesis yedegine geciliyor: ' + audioUrl);
        speakWithSynthesis(text, rate, item.onStart, handleDone, item.onWord);
      }

      if (useAudioFile && audioUrl) {
        audio = new Audio(audioUrl);
        currentAudioEl = audio;
        audio.playbackRate = toPlaybackRate(rate);
        audio.onplay = function () {
          if (token !== playbackToken) return;
          if (item.onStart) item.onStart();
          scheduleWordFallback(text, audio.playbackRate, item.onWord, 0);
        };
        audio.onended = handleDone;
        audio.onerror = fallbackToSynthesis;
        try {
          var played = audio.play();
          if (played && typeof played.catch === 'function') {
            played.catch(fallbackToSynthesis);
          }
        } catch (e) {
          fallbackToSynthesis();
        }
      } else {
        speakWithSynthesis(text, rate, item.onStart, handleDone, item.onWord);
      }
    }

    next();
  }

  function playChime() {
    var AudioCtx = global.AudioContext || global.webkitAudioContext;
    if (!AudioCtx) return;

    try {
      var ctx = new AudioCtx();
      var notes = [523.25, 659.25, 783.99];
      notes.forEach(function (freq, i) {
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        var start = ctx.currentTime + i * 0.11;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.12, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.32);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.34);
      });
    } catch (e) {}
  }

  global.LittleTalesAudio = {
    play: play,
    playSequence: playSequence,
    playChime: playChime,
    stop: stop,
    getEnglishVoices: getEnglishVoices,
    getActiveVoice: function () { return activeVoice || pickEnglishVoice(); },
    setPreferredVoiceURI: function (uri) {
      preferredVoiceURI = uri || '';
      refreshVoices();
    },
    isRoboticVoice: isRoboticVoice,
    onVoicesReady: function (fn) {
      if (typeof fn === 'function') {
        voiceListeners.push(fn);
        fn(getEnglishVoices(), activeVoice || pickEnglishVoice());
      }
    }
  };

  // Alias: AudioManager adiyla da erisilebilir
  global.AudioManager = global.LittleTalesAudio;
})(window);
