(function (global) {
  'use strict';

  var AudioEngine = global.LittleTalesAudio;
  var DB = global.LittleTalesDB;
  var Admin = global.LittleTalesAdmin;

  var state = {
    stories: [],
    currentStory: null,
    currentPageIndex: 0
  };

  var views = {
    library: document.getElementById('view-library'),
    reader: document.getElementById('view-reader'),
    admin: document.getElementById('view-admin')
  };

  var el = {
    storyGrid: document.getElementById('story-grid'),
    randomStoryBtn: document.getElementById('random-story-btn'),
    backToLibraryBtn: document.getElementById('back-to-library-btn'),
    readerStoryTitle: document.getElementById('reader-story-title'),
    pageCounter: document.getElementById('page-counter'),
    pageImage: document.getElementById('page-image'),
    pageText: document.getElementById('page-text'),
    listenBtn: document.getElementById('listen-btn'),
    prevPageBtn: document.getElementById('prev-page-btn'),
    nextPageBtn: document.getElementById('next-page-btn')
  };

  function showView(name) {
    AudioEngine.stop();
    Object.keys(views).forEach(function (key) {
      var active = key === name;
      views[key].hidden = !active;
      views[key].classList.toggle('view--active', active);
    });
    global.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function isAdminRoute() {
    var hash = (global.location.hash || '').toLowerCase();
    var path = (global.location.pathname || '').toLowerCase();
    return hash === '#admin' || hash === '#/admin' || path === '/admin' || path === '/admin/';
  }

  function renderLibrary() {
    el.storyGrid.innerHTML = '';
    el.randomStoryBtn.disabled = state.stories.length === 0;

    state.stories.forEach(function (story) {
      var tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'story-tile';

      var cover = document.createElement('div');
      cover.className = 'story-tile__cover';

      var img = document.createElement('img');
      img.src = story.cover_url;
      img.alt = story.title;
      cover.appendChild(img);

      var title = document.createElement('h2');
      title.className = 'story-tile__title';
      title.textContent = story.title;

      tile.appendChild(cover);
      tile.appendChild(title);

      tile.addEventListener('click', function () {
        openStory(story);
      });

      el.storyGrid.appendChild(tile);
    });
  }

  function playCurrentPageAudio() {
    if (!state.currentStory) return;
    var page = state.currentStory.pages[state.currentPageIndex];
    if (!page) return;

    AudioEngine.play({
      text: page.text_content,
      audioUrl: page.audio_url,
      useAudioFile: Boolean(page.useAudioFile),
      rate: 0.88,
      onStart: function () {
        el.listenBtn.classList.add('is-speaking');
      },
      onEnd: function () {
        el.listenBtn.classList.remove('is-speaking');
      }
    });
  }

  function renderReaderPage() {
    AudioEngine.stop();
    el.listenBtn.classList.remove('is-speaking');

    var story = state.currentStory;
    var page = story.pages[state.currentPageIndex];
    var total = story.pages.length;

    el.readerStoryTitle.textContent = story.title;
    el.pageCounter.textContent = (state.currentPageIndex + 1) + ' / ' + total;
    el.pageImage.src = page.image_url;
    el.pageImage.alt = story.title + ' - Page ' + (state.currentPageIndex + 1);
    el.pageText.textContent = page.text_content;

    el.prevPageBtn.disabled = state.currentPageIndex === 0;
    el.nextPageBtn.disabled = state.currentPageIndex >= total - 1;

    // Sayfa açılınca otomatik ses başlat (tarayıcı engellerse Listen butonuyla çalar)
    playCurrentPageAudio();
  }

  function openStory(story) {
    state.currentStory = story;
    state.currentPageIndex = 0;
    showView('reader');
    renderReaderPage();
  }

  async function refreshStories() {
    state.stories = await DB.fetchStories();
    renderLibrary();
  }

  async function handleRoute() {
    if (isAdminRoute()) {
      showView('admin');
      await Admin.open(refreshStories);
    } else {
      showView('library');
      renderLibrary();
    }
  }

  el.randomStoryBtn.addEventListener('click', function () {
    if (!state.stories.length) return;
    var idx = Math.floor(Math.random() * state.stories.length);
    openStory(state.stories[idx]);
  });

  el.backToLibraryBtn.addEventListener('click', function () {
    AudioEngine.stop();
    showView('library');
  });

  el.listenBtn.addEventListener('click', playCurrentPageAudio);

  el.prevPageBtn.addEventListener('click', function () {
    if (state.currentPageIndex > 0) {
      state.currentPageIndex--;
      renderReaderPage();
    }
  });

  el.nextPageBtn.addEventListener('click', function () {
    if (state.currentStory && state.currentPageIndex < state.currentStory.pages.length - 1) {
      state.currentPageIndex++;
      renderReaderPage();
    }
  });

  document.addEventListener('keydown', function (e) {
    if (views.reader.hidden) return;
    if (e.key === 'ArrowLeft' && !el.prevPageBtn.disabled) {
      el.prevPageBtn.click();
    } else if (e.key === 'ArrowRight' && !el.nextPageBtn.disabled) {
      el.nextPageBtn.click();
    }
  });

  global.addEventListener('hashchange', handleRoute);

  async function init() {
    await refreshStories();
    await handleRoute();
  }

  init();
})(window);
