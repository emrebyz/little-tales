(function (global) {
  'use strict';

  var DB = global.LittleTalesDB;

  var el = {
    authGate: document.getElementById('admin-auth-gate'),
    configWarning: document.getElementById('admin-config-warning'),
    loginForm: document.getElementById('admin-login-form'),
    loginEmail: document.getElementById('login-email'),
    loginPassword: document.getElementById('login-password'),
    loginError: document.getElementById('login-error'),
    loginSubmitBtn: document.getElementById('login-submit-btn'),
    logoutBtn: document.getElementById('admin-logout-btn'),
    workspace: document.getElementById('admin-workspace'),

    storiesList: document.getElementById('admin-stories-list'),
    newStoryResetBtn: document.getElementById('new-story-reset-btn'),
    storyFormHeading: document.getElementById('story-form-heading'),
    storyForm: document.getElementById('story-form'),
    editingStoryId: document.getElementById('editing-story-id'),
    storyTitleInput: document.getElementById('story-title-input'),
    storyCoverFile: document.getElementById('story-cover-file'),
    storyCoverExisting: document.getElementById('story-cover-existing'),
    storyCoverHint: document.getElementById('story-cover-hint'),
    pagesBuilder: document.getElementById('pages-builder'),
    addPageBtn: document.getElementById('add-page-btn'),
    storyFormStatus: document.getElementById('story-form-status'),
    saveStoryBtn: document.getElementById('save-story-btn')
  };

  var onCatalogChanged = null;

  function renumberPages() {
    var blocks = el.pagesBuilder.querySelectorAll('.page-block');
    blocks.forEach(function (block, idx) {
      var num = idx + 1;
      block.querySelector('.page-block__title').textContent = 'Sayfa ' + num;
      var removeBtn = block.querySelector('.remove-page-btn');
      if (removeBtn) {
        removeBtn.hidden = blocks.length <= 1;
      }
    });
  }

  function createPageBlock(pageData) {
    var data = pageData || {};
    var block = document.createElement('div');
    block.className = 'page-block';

    block.innerHTML =
      '<div class="page-block__header">' +
        '<span class="page-block__title">Sayfa</span>' +
        '<button type="button" class="btn btn--pastel-rose btn--sm remove-page-btn">Sayfayı Sil</button>' +
      '</div>' +
      '<label class="field">' +
        '<span>Sayfa Resmi</span>' +
        '<input type="file" class="page-image-file" accept="image/*">' +
        '<input type="hidden" class="page-image-existing" value="' + (data.image_url || '') + '">' +
        '<span class="field-hint">' + (data.image_url ? 'Mevcut resim kayıtlı (değiştirmek için yeni dosya seçin)' : '') + '</span>' +
      '</label>' +
      '<label class="field">' +
        '<span>Sayfa Metni (İngilizce)</span>' +
        '<textarea class="page-text-input" rows="2" required placeholder="Örn: Look! It is the Lion.">' + (data.text_content || '') + '</textarea>' +
      '</label>' +
      '<label class="field">' +
        '<span>Sayfa Sesi (.mp3 / .wav - İsteğe Bağlı)</span>' +
        '<input type="file" class="page-audio-file" accept="audio/*">' +
        '<input type="hidden" class="page-audio-existing" value="' + (data.audio_url || '') + '">' +
        '<span class="field-hint">' + (data.audio_url ? 'Mevcut ses kayıtlı' : 'Boş bırakılırsa tarayıcı sesi kullanılır') + '</span>' +
      '</label>';

    block.querySelector('.remove-page-btn').addEventListener('click', function () {
      block.remove();
      renumberPages();
    });

    el.pagesBuilder.appendChild(block);
    renumberPages();
  }

  function resetForm() {
    el.editingStoryId.value = '';
    el.storyFormHeading.textContent = 'Yeni Hikaye Ekle';
    el.storyTitleInput.value = '';
    el.storyCoverFile.value = '';
    el.storyCoverExisting.value = '';
    el.storyCoverHint.textContent = '';
    el.storyFormStatus.hidden = true;
    el.pagesBuilder.innerHTML = '';
    createPageBlock();
  }

  function populateFormForEdit(story) {
    el.editingStoryId.value = story.id;
    el.storyFormHeading.textContent = 'Hikayeyi Düzenle';
    el.storyTitleInput.value = story.title;
    el.storyCoverFile.value = '';
    el.storyCoverExisting.value = story.cover_url || '';
    el.storyCoverHint.textContent = story.cover_url ? 'Mevcut kapak kayıtlı' : '';
    el.storyFormStatus.hidden = true;
    el.pagesBuilder.innerHTML = '';

    var pages = story.pages && story.pages.length ? story.pages : [{}];
    pages.forEach(function (p) { createPageBlock(p); });
  }

  async function renderAdminStories() {
    var stories = await DB.fetchStories();
    var dbStories = stories.filter(function (s) { return !s.isFallback; });

    el.storiesList.innerHTML = '';
    if (!dbStories.length) {
      el.storiesList.innerHTML = '<p class="field-hint">Veritabanında henüz kayıtlı hikaye yok. Sağdaki formdan ekleyebilirsiniz.</p>';
      return;
    }

    dbStories.forEach(function (story) {
      var row = document.createElement('div');
      row.className = 'admin-story-row';
      row.innerHTML =
        '<div class="admin-story-row__info">' +
          '<img class="admin-story-row__thumb" src="' + story.cover_url + '" alt="">' +
          '<span class="admin-story-row__title">' + story.title + ' (' + story.pages.length + ' sayfa)</span>' +
        '</div>' +
        '<div class="admin-story-row__actions">' +
          '<button type="button" class="btn btn--soft btn--sm edit-btn">Düzenle</button>' +
          '<button type="button" class="btn btn--pastel-rose btn--sm delete-btn">Sil</button>' +
        '</div>';

      row.querySelector('.edit-btn').addEventListener('click', function () {
        populateFormForEdit(story);
      });

      row.querySelector('.delete-btn').addEventListener('click', async function () {
        if (!confirm('"' + story.title + '" hikayesini silmek istediğinize emin misiniz?')) return;
        await DB.deleteStory(story.id);
        await renderAdminStories();
        if (onCatalogChanged) await onCatalogChanged();
      });

      el.storiesList.appendChild(row);
    });
  }

  async function syncAuthUI() {
    if (!DB.isConfigured()) {
      el.configWarning.hidden = false;
      el.authGate.hidden = false;
      el.workspace.hidden = true;
      el.logoutBtn.hidden = true;
      return;
    }

    el.configWarning.hidden = true;
    var sb = DB.getClient();
    var sessionRes = await sb.auth.getSession();
    var session = sessionRes.data && sessionRes.data.session;

    if (session) {
      el.authGate.hidden = true;
      el.workspace.hidden = false;
      el.logoutBtn.hidden = false;
      await renderAdminStories();
    } else {
      el.authGate.hidden = false;
      el.workspace.hidden = true;
      el.logoutBtn.hidden = true;
    }
  }

  el.loginForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    if (!DB.isConfigured()) return;

    el.loginError.hidden = true;
    el.loginSubmitBtn.disabled = true;
    el.loginSubmitBtn.textContent = 'Giriş yapılıyor...';

    try {
      var sb = DB.getClient();
      var res = await sb.auth.signInWithPassword({
        email: el.loginEmail.value.trim(),
        password: el.loginPassword.value
      });
      if (res.error) throw res.error;
      await syncAuthUI();
    } catch (err) {
      el.loginError.textContent = 'Giriş başarısız: ' + (err.message || 'Bilgileri kontrol edin.');
      el.loginError.hidden = false;
    } finally {
      el.loginSubmitBtn.disabled = false;
      el.loginSubmitBtn.textContent = 'Giriş Yap';
    }
  });

  el.logoutBtn.addEventListener('click', async function () {
    var sb = DB.getClient();
    if (sb) await sb.auth.signOut();
    await syncAuthUI();
  });

  el.addPageBtn.addEventListener('click', function () {
    createPageBlock();
  });

  el.newStoryResetBtn.addEventListener('click', resetForm);

  el.storyForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    if (!DB.isConfigured()) return;

    el.saveStoryBtn.disabled = true;
    el.saveStoryBtn.textContent = 'Kaydediliyor...';
    el.storyFormStatus.hidden = true;

    try {
      var title = el.storyTitleInput.value.trim();
      var coverFile = el.storyCoverFile.files[0];
      var coverUrl = el.storyCoverExisting.value;

      if (coverFile) {
        coverUrl = await DB.uploadMedia(coverFile, 'covers');
      }
      if (!coverUrl) {
        throw new Error('Lütfen bir kapak resmi seçin.');
      }

      var blocks = Array.prototype.slice.call(el.pagesBuilder.querySelectorAll('.page-block'));
      var pages = [];
      for (var i = 0; i < blocks.length; i++) {
        var b = blocks[i];
        var imgFile = b.querySelector('.page-image-file').files[0];
        var imgUrl = b.querySelector('.page-image-existing').value;
        var textVal = b.querySelector('.page-text-input').value.trim();
        var audioFile = b.querySelector('.page-audio-file').files[0];
        var audioUrl = b.querySelector('.page-audio-existing').value;

        if (imgFile) {
          imgUrl = await DB.uploadMedia(imgFile, 'pages');
        }
        if (!imgUrl) {
          throw new Error('Sayfa ' + (i + 1) + ' için resim seçmelisiniz.');
        }
        if (audioFile) {
          audioUrl = await DB.uploadMedia(audioFile, 'audio');
        }

        pages.push({
          image_url: imgUrl,
          text_content: textVal,
          audio_url: audioUrl || ''
        });
      }

      await DB.saveStory({
        id: el.editingStoryId.value,
        title: title,
        cover_url: coverUrl,
        pages: pages
      });

      resetForm();
      el.storyFormStatus.textContent = 'Hikaye kaydedildi ve kütüphane güncellendi!';
      el.storyFormStatus.hidden = false;

      await renderAdminStories();
      if (onCatalogChanged) await onCatalogChanged();
    } catch (err) {
      el.storyFormStatus.textContent = 'Hata: ' + (err.message || 'Kaydedilemedi.');
      el.storyFormStatus.hidden = false;
    } finally {
      el.saveStoryBtn.disabled = false;
      el.saveStoryBtn.textContent = 'Hikayeyi Kaydet';
    }
  });

  global.LittleTalesAdmin = {
    open: async function (catalogRefreshCb) {
      onCatalogChanged = catalogRefreshCb;
      if (!el.pagesBuilder.children.length) {
        resetForm();
      }
      await syncAuthUI();
    }
  };
})(window);
