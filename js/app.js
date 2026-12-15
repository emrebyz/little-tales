(function (global) {
  'use strict';

  var AudioEngine = global.LittleTalesAudio;
  var Storage = global.LittleTalesStorage;

  var appState = {
    catalog: [],
    currentStory: null,
    currentPageIndex: 0,
    progress: Storage.load(),
    activityItems: [],
    activityIndex: 0,
    activityLocked: false
  };

  // DOM Elements
  var views = {
    library: document.getElementById('view-library'),
    reader: document.getElementById('view-reader'),
    activity: document.getElementById('view-activity')
  };

  var el = {
    discoveredCount: document.getElementById('discovered-count'),
    totalWordsCount: document.getElementById('total-words-count'),
    badgesCount: document.getElementById('badges-count'),
    togglePedagogyBtn: document.getElementById('toggle-pedagogy-btn'),
    pedagogyPanel: document.getElementById('pedagogy-panel'),
    storyGrid: document.getElementById('story-grid'),
    badgesList: document.getElementById('badges-list'),
    resetProgressBtn: document.getElementById('reset-progress-btn'),

    backToLibraryBtn: document.getElementById('back-to-library-btn'),
    readerProgress: document.getElementById('reader-progress'),
    speedSlowBtn: document.getElementById('speed-slow-btn'),
    speedNormalBtn: document.getElementById('speed-normal-btn'),
    parentTipBtn: document.getElementById('parent-tip-btn'),
    parentTipDrawer: document.getElementById('parent-tip-drawer'),
    closeParentTipBtn: document.getElementById('close-parent-tip-btn'),
    parentSceneSummary: document.getElementById('parent-scene-summary'),
    parentTipText: document.getElementById('parent-tip-text'),
    parentWordGlossary: document.getElementById('parent-word-glossary'),
    voiceSelect: document.getElementById('voice-select'),
    voiceQualityNote: document.getElementById('voice-quality-note'),

    pageImage: document.getElementById('page-image'),
    listenPageBtn: document.getElementById('listen-page-btn'),
    readerStoryTitle: document.getElementById('reader-story-title'),
    sentencesList: document.getElementById('sentences-list'),
    wordsGrid: document.getElementById('words-grid'),
    prevPageBtn: document.getElementById('prev-page-btn'),
    nextPageBtn: document.getElementById('next-page-btn'),
    nextPageLabel: document.getElementById('next-page-label'),
    pageCounter: document.getElementById('page-counter'),

    activityBackBtn: document.getElementById('activity-back-btn'),
    activityHomeBtn: document.getElementById('activity-home-btn'),
    activityProgress: document.getElementById('activity-progress'),
    activityStage: document.getElementById('activity-stage'),
    activityPrompt: document.getElementById('activity-prompt'),
    activityListenBtn: document.getElementById('activity-listen-btn'),
    activityWordHint: document.getElementById('activity-word-hint'),
    activityOptions: document.getElementById('activity-options'),
    activityFeedback: document.getElementById('activity-feedback'),

    celebrationStage: document.getElementById('celebration-stage'),
    celebrationBadgeIcon: document.getElementById('celebration-badge-icon'),
    celebrationStoryName: document.getElementById('celebration-story-name'),
    celebrationBadgeTitle: document.getElementById('celebration-badge-title'),
    celebrationWordsPill: document.getElementById('celebration-words-pill'),
    replayStoryBtn: document.getElementById('replay-story-btn'),
    finishToHomeBtn: document.getElementById('finish-to-home-btn')
  };

  function getSpeechRate() {
    // playbackRate: Yavas -> 0.8, Normal -> 1.0 (AudioManager ayni eslemeyi uygular)
    return appState.progress.speechSpeed === 'normal' ? 1.0 : 0.8;
  }

  function showView(name) {
    AudioEngine.stop();
    Object.keys(views).forEach(function (key) {
      var active = key === name;
      views[key].hidden = !active;
      views[key].classList.toggle('view--active', active);
    });
    global.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function fetchJsonWithFallback(url, fallbackData) {
    return fetch(url)
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .catch(function () {
        if (fallbackData) return fallbackData;
        throw new Error('Veri yüklenemedi: ' + url);
      });
  }

  function renderLibrary() {
    appState.progress = Storage.load();
    var readyStories = appState.catalog.filter(function (s) { return s.status === 'ready'; });
    var totalReadyWords = readyStories.reduce(function (sum, s) { return sum + (s.wordCount || 0); }, 0);

    el.discoveredCount.textContent = String(appState.progress.discoveredWords.length);
    el.totalWordsCount.textContent = String(totalReadyWords || 13);
    el.badgesCount.textContent = String(appState.progress.unlockedBadges.length);

    el.storyGrid.innerHTML = '';
    appState.catalog.forEach(function (story) {
      var isReady = story.status === 'ready';
      var isDone = appState.progress.completedStories.indexOf(story.id) !== -1;

      var card = document.createElement('article');
      card.className = 'story-tile ' + (isReady ? 'story-tile--ready' : 'story-tile--soon');

      var cover = document.createElement('div');
      cover.className = 'story-tile__cover';
      if (story.coverImage) {
        var img = document.createElement('img');
        img.src = story.coverImage;
        img.alt = story.title.en;
        cover.appendChild(img);
      } else {
        var emoji = document.createElement('span');
        emoji.className = 'story-tile__emoji';
        emoji.textContent = story.emoji || '📚';
        cover.appendChild(emoji);
      }

      var statusBadge = document.createElement('span');
      statusBadge.className = 'story-tile__status' + (isDone ? ' story-tile__status--done' : '');
      statusBadge.textContent = !isReady ? 'Yakında' : (isDone ? '✓ Tamamlandı' : 'Hazır');
      cover.appendChild(statusBadge);

      var body = document.createElement('div');
      body.className = 'story-tile__body';

      var titleEn = document.createElement('h3');
      titleEn.className = 'story-tile__title-en';
      titleEn.textContent = story.title.en;

      var titleTr = document.createElement('p');
      titleTr.className = 'story-tile__title-tr';
      titleTr.textContent = story.title.tr;

      var meta = document.createElement('div');
      meta.className = 'story-tile__meta';
      meta.innerHTML =
        '<span class="meta-chip">' + story.level + '</span>' +
        '<span class="meta-chip">⏱ ' + story.duration + '</span>' +
        '<span class="meta-chip">✨ ' + story.wordCount + ' kelime</span>';

      var actionWrap = document.createElement('div');
      actionWrap.className = 'story-tile__action';

      var btn = document.createElement('button');
      btn.type = 'button';
      if (isReady) {
        btn.className = 'btn btn--primary';
        btn.textContent = isDone ? 'Tekrar Oku & Dinle' : 'Masalı Başlat →';
        btn.addEventListener('click', function () {
          openStory(story);
        });
      } else {
        btn.className = 'btn btn--soft';
        btn.disabled = true;
        btn.textContent = 'Hazırlanıyor';
      }
      actionWrap.appendChild(btn);

      body.appendChild(titleEn);
      body.appendChild(titleTr);
      body.appendChild(meta);
      body.appendChild(actionWrap);

      card.appendChild(cover);
      card.appendChild(body);
      el.storyGrid.appendChild(card);
    });

    renderBadges();
  }

  function renderBadges() {
    el.badgesList.innerHTML = '';
    appState.catalog.forEach(function (story) {
      if (!story.badge) return;
      var unlocked = appState.progress.unlockedBadges.indexOf(story.badge.id) !== -1;

      var item = document.createElement('div');
      item.className = 'badge-card ' + (unlocked ? 'badge-card--unlocked' : 'badge-card--locked');
      item.innerHTML =
        '<span class="badge-card__icon" aria-hidden="true">' + story.badge.icon + '</span>' +
        '<div>' +
          '<span class="badge-card__name">' + story.badge.titleTr + '</span>' +
          '<span class="badge-card__state">' + (unlocked ? 'Kazanıldı! 🌟' : story.title.tr) + '</span>' +
        '</div>';

      el.badgesList.appendChild(item);
    });
  }

  function openStory(catalogEntry) {
    var bundle = global.LITTLE_TALES_BUNDLE && global.LITTLE_TALES_BUNDLE.stories
      ? global.LITTLE_TALES_BUNDLE.stories[catalogEntry.id]
      : null;

    fetchJsonWithFallback(catalogEntry.dataPath, bundle)
      .then(function (storyData) {
        appState.currentStory = storyData;
        appState.currentPageIndex = 0;
        syncSpeedButton();
        showView('reader');
        renderReaderPage();
      })
      .catch(function (err) {
        alert('Hikaye yüklenirken bir sorun oluştu: ' + err.message);
      });
  }

  function syncSpeedButton() {
    var isSlow = appState.progress.speechSpeed !== 'normal';
    el.speedSlowBtn.setAttribute('aria-pressed', String(isSlow));
    el.speedNormalBtn.setAttribute('aria-pressed', String(!isSlow));
  }

  function renderProgressStars(container, total, currentIndex) {
    container.innerHTML = '';
    for (var i = 0; i < total; i++) {
      var star = document.createElement('span');
      star.className = 'star-dot' + (i <= currentIndex ? ' star-dot--active' : '');
      star.textContent = '★';
      star.setAttribute('aria-hidden', 'true');
      container.appendChild(star);
    }
  }

  function clearSpeakingHighlights() {
    el.listenPageBtn.classList.remove('is-speaking');
    document.querySelectorAll('.is-speaking').forEach(function (n) {
      n.classList.remove('is-speaking');
    });
  }

  function renderReaderPage() {
    AudioEngine.stop();
    clearSpeakingHighlights();

    var story = appState.currentStory;
    var pageIndex = appState.currentPageIndex;
    var page = story.pages[pageIndex];
    var totalPages = story.pages.length;

    renderProgressStars(el.readerProgress, totalPages, pageIndex);
    el.readerStoryTitle.textContent = story.title.en + ' · Page ' + page.pageNumber;
    el.pageImage.src = page.image;
    el.pageImage.alt = page.imageAlt || story.title.en;

    // Parent Drawer Content
    el.parentSceneSummary.textContent = page.sceneSummaryTr;
    el.parentTipText.textContent = page.parentTipTr;
    el.parentWordGlossary.innerHTML = '';
    page.words.forEach(function (w) {
      var li = document.createElement('li');
      li.textContent = w.word + ' — ' + w.tr;
      el.parentWordGlossary.appendChild(li);
    });

    // Sentences
    el.sentencesList.innerHTML = '';
    var sentenceElements = [];
    page.sentences.forEach(function (sentence) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sentence-btn';
      btn.innerHTML =
        '<span class="sentence-btn__speaker" aria-hidden="true">🔊</span>' +
        '<span>' + sentence.en + '</span>';

      btn.addEventListener('click', function () {
        clearSpeakingHighlights();
        AudioEngine.play({
          text: sentence.en,
          audioUrl: sentence.audio,
          useAudioFile: Boolean(sentence.audio) && story.hasAudioFiles !== false,
          rate: getSpeechRate(),
          onStart: function () { btn.classList.add('is-speaking'); },
          onEnd: function () { btn.classList.remove('is-speaking'); }
        });
      });

      sentenceElements.push({ data: sentence, el: btn });
      el.sentencesList.appendChild(btn);
    });

    el.listenPageBtn.onclick = function () {
      clearSpeakingHighlights();
      var seq = sentenceElements.map(function (entry) {
        return {
          text: entry.data.en,
          audioUrl: entry.data.audio,
          onStart: function () {
            el.listenPageBtn.classList.add('is-speaking');
            entry.el.classList.add('is-speaking');
          },
          onEnd: function () {
            entry.el.classList.remove('is-speaking');
          }
        };
      });

      AudioEngine.playSequence(seq, {
        rate: getSpeechRate(),
        useAudioFile: story.hasAudioFiles !== false,
        onAllEnd: function () {
          el.listenPageBtn.classList.remove('is-speaking');
        }
      });
    };

    // Mini Words (English + Visual ONLY)
    el.wordsGrid.innerHTML = '';
    page.words.forEach(function (w) {
      var isDiscovered = appState.progress.discoveredWords.indexOf(w.word.toLowerCase()) !== -1;
      var card = document.createElement('button');
      card.type = 'button';
      card.className = 'word-card' + (isDiscovered ? ' is-discovered' : '');
      card.setAttribute('aria-label', w.word + ' kelimesini dinle');

      var img = document.createElement('img');
      img.src = w.image;
      img.alt = w.word;

      var label = document.createElement('span');
      label.className = 'word-card__label';
      label.textContent = w.word;

      card.appendChild(img);
      card.appendChild(label);

      card.addEventListener('click', function () {
        clearSpeakingHighlights();
        appState.progress = Storage.markWordDiscovered(w.word);
        card.classList.add('is-discovered');

        AudioEngine.play({
          text: w.word,
          audioUrl: w.audio,
          useAudioFile: Boolean(w.audio) && story.hasAudioFiles !== false,
          rate: getSpeechRate(),
          onStart: function () { card.classList.add('is-speaking'); },
          onEnd: function () { card.classList.remove('is-speaking'); }
        });
      });

      el.wordsGrid.appendChild(card);
    });

    // Footer navigation
    el.prevPageBtn.disabled = pageIndex === 0;
    el.pageCounter.textContent = 'Sayfa ' + (pageIndex + 1) + ' / ' + totalPages;
    if (pageIndex === totalPages - 1) {
      el.nextPageLabel.textContent = 'Mini Etkinliğe Geç 🎮';
    } else {
      el.nextPageLabel.textContent = 'Sonraki';
    }
  }

  function shuffleArray(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var temp = copy[i];
      copy[i] = copy[j];
      copy[j] = temp;
    }
    return copy;
  }

  function startEndActivity() {
    var story = appState.currentStory;
    var items = (story.endActivity && story.endActivity.items) || [];
    if (!items.length) {
      showCelebration();
      return;
    }

    appState.activityItems = shuffleArray(items);
    appState.activityIndex = 0;
    appState.activityLocked = false;

    el.activityStage.hidden = false;
    el.celebrationStage.hidden = true;
    el.activityPrompt.textContent = story.endActivity.promptTr || 'Sesi dinle ve doğru resmi seç!';
    showView('activity');
    renderActivityQuestion();
  }

  function playCurrentActivityWord() {
    var target = appState.activityItems[appState.activityIndex];
    if (!target) return;
    AudioEngine.play({
      text: target.word,
      audioUrl: target.audio,
      useAudioFile: Boolean(target.audio) && (!appState.currentStory || appState.currentStory.hasAudioFiles !== false),
      rate: getSpeechRate()
    });
  }

  function renderActivityQuestion() {
    var items = appState.activityItems;
    var index = appState.activityIndex;
    var target = items[index];
    appState.activityLocked = false;

    renderProgressStars(el.activityProgress, items.length, index);
    el.activityFeedback.textContent = '';
    el.activityFeedback.className = 'activity-feedback';
    el.activityWordHint.textContent = 'Soru ' + (index + 1) + ' / ' + items.length;

    var options = shuffleArray(items);
    el.activityOptions.innerHTML = '';

    options.forEach(function (opt) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option-tile';
      btn.setAttribute('aria-label', opt.word);

      var img = document.createElement('img');
      img.src = opt.image;
      img.alt = opt.word;
      btn.appendChild(img);

      btn.addEventListener('click', function () {
        if (appState.activityLocked) return;

        if (opt.word === target.word) {
          appState.activityLocked = true;
          btn.classList.add('option-tile--correct');

          var label = document.createElement('strong');
          label.textContent = opt.word;
          btn.appendChild(label);

          el.activityFeedback.textContent = 'Harika! Doğru bildin 🌟';
          el.activityFeedback.className = 'activity-feedback activity-feedback--success';
          appState.progress = Storage.markWordDiscovered(target.word);
          AudioEngine.playChime();

          setTimeout(function () {
            if (appState.activityIndex + 1 < items.length) {
              appState.activityIndex++;
              renderActivityQuestion();
            } else {
              showCelebration();
            }
          }, 1050);
        } else {
          btn.classList.remove('option-tile--gentle-retry');
          void btn.offsetWidth;
          btn.classList.add('option-tile--gentle-retry');
          el.activityFeedback.textContent = 'Yaklaştın! Haydi sesi tekrar dinleyelim 🎧';
          el.activityFeedback.className = 'activity-feedback activity-feedback--retry';
          setTimeout(playCurrentActivityWord, 350);
        }
      });

      el.activityOptions.appendChild(btn);
    });

    setTimeout(playCurrentActivityWord, 320);
  }

  function showCelebration() {
    var story = appState.currentStory;
    var badge = story.badge || { id: story.id, titleTr: 'Masal Kaşifi', icon: '🏅' };

    appState.progress = Storage.markStoryCompleted(story.id, badge.id);
    AudioEngine.playChime();

    el.activityStage.hidden = true;
    el.celebrationStage.hidden = false;
    el.celebrationBadgeIcon.textContent = badge.icon;
    el.celebrationStoryName.textContent = story.title.en;
    el.celebrationBadgeTitle.textContent = badge.titleTr;
    el.celebrationWordsPill.textContent = '✨ ' + appState.progress.discoveredWords.length + ' Kelime Keşfedildi';
  }

  // Event Bindings
  el.togglePedagogyBtn.addEventListener('click', function () {
    var isHidden = el.pedagogyPanel.hidden;
    el.pedagogyPanel.hidden = !isHidden;
    el.togglePedagogyBtn.setAttribute('aria-expanded', String(isHidden));
  });

  el.resetProgressBtn.addEventListener('click', function () {
    appState.progress = Storage.reset();
    renderLibrary();
  });

  el.backToLibraryBtn.addEventListener('click', function () {
    renderLibrary();
    showView('library');
  });

  function setSpeedMode(speed) {
    AudioEngine.stop();
    clearSpeakingHighlights();
    appState.progress = Storage.setSpeechSpeed(speed);
    syncSpeedButton();
  }

  el.speedSlowBtn.addEventListener('click', function () {
    setSpeedMode('slow');
  });

  el.speedNormalBtn.addEventListener('click', function () {
    setSpeedMode('normal');
  });

  function toggleParentDrawer(forceOpen) {
    var nextOpen = typeof forceOpen === 'boolean' ? forceOpen : el.parentTipDrawer.hidden;
    el.parentTipDrawer.hidden = !nextOpen;
    el.parentTipBtn.setAttribute('aria-expanded', String(nextOpen));
  }

  el.parentTipBtn.addEventListener('click', function () { toggleParentDrawer(); });
  el.closeParentTipBtn.addEventListener('click', function () { toggleParentDrawer(false); });

  el.prevPageBtn.addEventListener('click', function () {
    if (appState.currentPageIndex > 0) {
      appState.currentPageIndex--;
      renderReaderPage();
    }
  });

  el.nextPageBtn.addEventListener('click', function () {
    var total = appState.currentStory ? appState.currentStory.pages.length : 0;
    if (appState.currentPageIndex < total - 1) {
      appState.currentPageIndex++;
      renderReaderPage();
    } else {
      startEndActivity();
    }
  });

  el.activityBackBtn.addEventListener('click', function () {
    appState.currentPageIndex = 0;
    showView('reader');
    renderReaderPage();
  });

  el.activityHomeBtn.addEventListener('click', function () {
    renderLibrary();
    showView('library');
  });

  el.activityListenBtn.addEventListener('click', playCurrentActivityWord);

  el.replayStoryBtn.addEventListener('click', function () {
    appState.currentPageIndex = 0;
    showView('reader');
    renderReaderPage();
  });

  el.finishToHomeBtn.addEventListener('click', function () {
    renderLibrary();
    showView('library');
  });

  document.addEventListener('keydown', function (e) {
    if (views.reader.hidden) return;
    if (e.key === 'ArrowLeft' && !el.prevPageBtn.disabled) {
      el.prevPageBtn.click();
    } else if (e.key === 'ArrowRight') {
      el.nextPageBtn.click();
    }
  });

  function setupVoiceSelector() {
    if (appState.progress.preferredVoiceURI) {
      AudioEngine.setPreferredVoiceURI(appState.progress.preferredVoiceURI);
    }

    AudioEngine.onVoicesReady(function (voices, currentVoice) {
      if (!el.voiceSelect) return;
      el.voiceSelect.innerHTML = '';

      if (!voices.length) {
        var emptyOpt = document.createElement('option');
        emptyOpt.textContent = 'Tarayıcı sesi bulunamadı';
        el.voiceSelect.appendChild(emptyOpt);
        el.voiceQualityNote.textContent = 'Ses dosyası (.mp3) olmadan tarayıcı ses sentezi kullanılamıyor.';
        return;
      }

      voices.forEach(function (v) {
        var opt = document.createElement('option');
        opt.value = v.voiceURI;
        var tag = /natural|online/i.test(v.name)
          ? '⭐ Doğal '
          : (/google/i.test(v.name) ? '✨ Google ' : (AudioEngine.isRoboticVoice(v) ? '🤖 Sistem ' : ''));
        opt.textContent = tag + v.name + ' (' + v.lang + ')';
        if (currentVoice && v.voiceURI === currentVoice.voiceURI) {
          opt.selected = true;
        }
        el.voiceSelect.appendChild(opt);
      });

      if (currentVoice && AudioEngine.isRoboticVoice(currentVoice)) {
        el.voiceQualityNote.textContent =
          'Bu tarayıcı şu an yalnızca temel işletim sistemi sesi sunuyor (robotik duyulabilir). En doğal ses için Microsoft Edge "Natural" seslerini kullanabilir veya sabit .mp3 ses dosyaları ekleyebilirsiniz.';
      } else {
        el.voiceQualityNote.textContent = currentVoice
          ? 'Aktif ses: ' + currentVoice.name
          : '';
      }
    });

    el.voiceSelect.addEventListener('change', function () {
      var uri = el.voiceSelect.value;
      appState.progress = Storage.setPreferredVoiceURI(uri);
      AudioEngine.setPreferredVoiceURI(uri);
    });
  }

  // Bootstrap
  function init() {
    setupVoiceSelector();
    var bundleIndex = global.LITTLE_TALES_BUNDLE ? global.LITTLE_TALES_BUNDLE.index : null;
    fetchJsonWithFallback('data/stories/index.json', bundleIndex)
      .then(function (data) {
        appState.catalog = data.stories || [];
        renderLibrary();
      })
      .catch(function (err) {
        el.storyGrid.innerHTML = '<p>Masal listesi yüklenemedi: ' + err.message + '</p>';
      });
  }

  init();
})(window);
