(function (global) {
  'use strict';

  var AudioEngine = global.LittleTalesAudio;

  var views = {
    library: document.getElementById('view-library'),
    reader: document.getElementById('view-reader')
  };

  var el = {
    storyGrid: document.getElementById('story-grid'),
    randomStoryBtn: document.getElementById('random-story-btn'),
    backToLibraryBtn: document.getElementById('back-to-library-btn'),
    readerStoryTitle: document.getElementById('reader-story-title'),
    pageImage: document.getElementById('page-image'),
    pageText: document.getElementById('page-text'),
    listenBtn: document.getElementById('listen-btn'),
    prevPageBtn: document.getElementById('prev-page-btn'),
    nextPageBtn: document.getElementById('next-page-btn'),
    pageIndicator: document.getElementById('page-indicator')
  };

  var appState = {
    catalog: [],
    currentStory: null,
    currentPageIndex: 0
  };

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

  function showView(name) {
    Object.keys(views).forEach(function (key) {
      var active = key === name;
      views[key].hidden = !active;
    });
  }

  function getReadyStories() {
    return appState.catalog.filter(function (s) { return s.status === 'ready'; });
  }

  function getBundleStory(storyId) {
    if (global.LITTLE_TALES_BUNDLE && global.LITTLE_TALES_BUNDLE.stories && global.LITTLE_TALES_BUNDLE.stories[storyId]) {
      return global.LITTLE_TALES_BUNDLE.stories[storyId];
    }
    return null;
  }

  function getStoryImage(story) {
    if (story.coverImage) return story.coverImage;
    var bundleStory = getBundleStory(story.id);
    if (bundleStory && bundleStory.pages && bundleStory.pages.length) return bundleStory.pages[0].image;
    return '';
  }

  function renderLibrary() {
    var stories = getReadyStories();
    el.storyGrid.innerHTML = '';
    stories.forEach(function (story) {
      var card = document.createElement('article');
      card.className = 'story-card';
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      var img = document.createElement('img');
      img.src = getStoryImage(story) || '';
      img.alt = story.title.en;
      var title = document.createElement('h3');
      title.textContent = story.title.en;
      card.appendChild(img);
      card.appendChild(title);
      card.addEventListener('click', function () { openStory(story); });
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openStory(story);
        }
      });
      el.storyGrid.appendChild(card);
    });
  }

  function openStory(catalogEntry) {
    var bundleStory = getBundleStory(catalogEntry.id);
    fetchJsonWithFallback(catalogEntry.dataPath, bundleStory)
      .then(function (storyData) {
        appState.currentStory = storyData;
        appState.currentPageIndex = 0;
        showView('reader');
        renderReaderPage();
        playCurrentPage();
      })
      .catch(function (err) {
        console.warn('Hikaye yüklenemedi: ' + err.message);
      });
  }

  function renderReaderPage() {
    var story = appState.currentStory;
    if (!story || !story.pages || !story.pages.length) return;
    var index = appState.currentPageIndex;
    var page = story.pages[index];
    var total = story.pages.length;

    el.readerStoryTitle.textContent = story.title.en;
    if (page && page.image) {
      el.pageImage.src = page.image;
      el.pageImage.alt = page.imageAlt || story.title.en;
    }

    var text = (page && page.sentences ? page.sentences : []).map(function (s) { return s.en; }).join(' ');
    el.pageText.textContent = text;

    if (index > 0) {
      el.prevPageBtn.hidden = false;
    } else {
      el.prevPageBtn.hidden = true;
    }

    if (index < total - 1) {
      el.nextPageBtn.textContent = '>';
      el.nextPageBtn.setAttribute('aria-label', 'Sonraku Sayfa');
    } else {
      el.nextPageBtn.textContent = 'Back to Library';
      el.nextPageBtn.setAttribute('aria-label', 'Kitaplığa Dön');
    }

    el.pageIndicator.textContent = 'Page ' + (index + 1) + ' of ' + total;
  }

  function playCurrentPage() {
    var story = appState.currentStory;
    if (!story || !story.pages || !story.pages.length) return;
    var page = story.pages[appState.currentPageIndex];
    if (!page || !page.sentences || !page.sentences.length) return;

    var items = page.sentences.map(function (s) {
      return { text: s.en, audioUrl: s.audio || '' };
    });

    AudioEngine.playSequence(items, {
      useAudioFile: Boolean(story.hasAudioFiles !== false),
      rate: 1.0
    });
  }

  function navigateTo(newIndex) {
    AudioEngine.stop();
    appState.currentPageIndex = newIndex;
    renderReaderPage();
    playCurrentPage();
  }

  function backToLibrary() {
    AudioEngine.stop();
    showView('library');
  }

  function bindEvents() {
    if (el.randomStoryBtn) {
      el.randomStoryBtn.addEventListener('click', function () {
        var stories = getReadyStories();
        if (!stories.length) return;
        openStory(stories[Math.floor(Math.random() * stories.length)]);
      });
    }

    if (el.listenBtn) {
      el.listenBtn.addEventListener('click', function () {
        playCurrentPage();
      });
    }

    if (el.prevPageBtn) {
      el.prevPageBtn.addEventListener('click', function () {
        if (appState.currentPageIndex > 0) {
          navigateTo(appState.currentPageIndex - 1);
        }
      });
    }

    if (el.nextPageBtn) {
      el.nextPageBtn.addEventListener('click', function () {
        var total = appState.currentStory && appState.currentStory.pages ? appState.currentStory.pages.length : 0;
        if (total && appState.currentPageIndex < total - 1) {
          navigateTo(appState.currentPageIndex + 1);
        } else {
          backToLibrary();
        }
      });
    }

    if (el.backToLibraryBtn) {
      el.backToLibraryBtn.addEventListener('click', function () {
        backToLibrary();
      });
    }
  }

  function init() {
    var bundleIndex = global.LITTLE_TALES_BUNDLE ? global.LITTLE_TALES_BUNDLE.index : null;
    fetchJsonWithFallback('data/stories/index.json', bundleIndex)
      .then(function (data) {
        appState.catalog = (data && data.stories) ? data.stories : [];
        renderLibrary();
      })
      .catch(function (err) {
        console.warn('Masal listesi yüklenemedi: ' + err.message);
      });
  }

  document.addEventListener('keydown', function (e) {
    if (views.reader.hidden) return;
    if (e.key === 'ArrowLeft') {
      if (el.prevPageBtn && !el.prevPageBtn.hidden) {
        el.prevPageBtn.click();
      }
    } else if (e.key === 'ArrowRight') {
      if (el.nextPageBtn) {
        el.nextPageBtn.click();
      }
    }
  });

  bindEvents();
  init();

})(window);
