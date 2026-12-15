(function (global) {
  'use strict';

  var STORAGE_KEY = 'little_tales_progress_v1';

  var DEFAULT_STATE = {
    discoveredWords: [],
    completedStories: [],
    unlockedBadges: [],
    speechSpeed: 'slow',
    preferredVoiceURI: ''
  };

  function load() {
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return Object.assign({}, DEFAULT_STATE);
      var parsed = JSON.parse(raw);
      return {
        discoveredWords: Array.isArray(parsed.discoveredWords) ? parsed.discoveredWords : [],
        completedStories: Array.isArray(parsed.completedStories) ? parsed.completedStories : [],
        unlockedBadges: Array.isArray(parsed.unlockedBadges) ? parsed.unlockedBadges : [],
        speechSpeed: parsed.speechSpeed === 'normal' ? 'normal' : 'slow',
        preferredVoiceURI: typeof parsed.preferredVoiceURI === 'string' ? parsed.preferredVoiceURI : ''
      };
    } catch (e) {
      return Object.assign({}, DEFAULT_STATE);
    }
  }

  function save(state) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage errors in private browsing
    }
  }

  function markWordDiscovered(word) {
    var state = load();
    var normalized = String(word || '').toLowerCase();
    if (normalized && state.discoveredWords.indexOf(normalized) === -1) {
      state.discoveredWords.push(normalized);
      save(state);
    }
    return state;
  }

  function markStoryCompleted(storyId, badgeId) {
    var state = load();
    if (storyId && state.completedStories.indexOf(storyId) === -1) {
      state.completedStories.push(storyId);
    }
    if (badgeId && state.unlockedBadges.indexOf(badgeId) === -1) {
      state.unlockedBadges.push(badgeId);
    }
    save(state);
    return state;
  }

  function setSpeechSpeed(speed) {
    var state = load();
    state.speechSpeed = speed === 'normal' ? 'normal' : 'slow';
    save(state);
    return state;
  }

  function setPreferredVoiceURI(uri) {
    var state = load();
    state.preferredVoiceURI = uri || '';
    save(state);
    return state;
  }

  function reset() {
    var fresh = Object.assign({}, DEFAULT_STATE);
    save(fresh);
    return fresh;
  }

  global.LittleTalesStorage = {
    load: load,
    markWordDiscovered: markWordDiscovered,
    markStoryCompleted: markStoryCompleted,
    setSpeechSpeed: setSpeechSpeed,
    setPreferredVoiceURI: setPreferredVoiceURI,
    reset: reset
  };
})(window);
