(function (global) {
  'use strict';

  var cfg = global.LITTLE_TALES_CONFIG || {};
  var client = null;

  function isConfigured() {
    return Boolean(
      cfg.supabaseUrl &&
      cfg.supabaseAnonKey &&
      global.supabase &&
      typeof global.supabase.createClient === 'function'
    );
  }

  function getClient() {
    if (!isConfigured()) return null;
    if (!client) {
      client = global.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
    }
    return client;
  }

  function getFallbackStories() {
    var bundle = global.LITTLE_TALES_BUNDLE;
    if (!bundle || !bundle.stories) return [];

    return Object.keys(bundle.stories).map(function (key) {
      var raw = bundle.stories[key];
      return {
        id: raw.id || key,
        title: (raw.title && raw.title.en) || raw.title || key,
        cover_url: raw.coverImage || '',
        isFallback: true,
        pages: (raw.pages || []).map(function (p, idx) {
          var combinedText = (p.sentences || []).map(function (s) { return s.en; }).join(' ');
          var firstAudio = (p.sentences && p.sentences[0] && p.sentences[0].audio) || '';
          return {
            page_number: p.pageNumber || (idx + 1),
            image_url: p.image || '',
            text_content: combinedText,
            audio_url: firstAudio,
            useAudioFile: Boolean(raw.hasAudioFiles)
          };
        })
      };
    });
  }

  async function fetchStories() {
    var sb = getClient();
    if (!sb) {
      return getFallbackStories();
    }

    try {
      var res = await sb
        .from('stories')
        .select('id, title, cover_url, created_at, story_pages(id, page_number, image_url, text_content, audio_url)')
        .order('created_at', { ascending: false });

      if (res.error) throw res.error;
      if (!res.data || !res.data.length) {
        return getFallbackStories();
      }

      return res.data.map(function (row) {
        var pages = (row.story_pages || []).slice().sort(function (a, b) {
          return a.page_number - b.page_number;
        });
        return {
          id: row.id,
          title: row.title,
          cover_url: row.cover_url,
          isFallback: false,
          pages: pages.map(function (p) {
            return {
              id: p.id,
              page_number: p.page_number,
              image_url: p.image_url,
              text_content: p.text_content,
              audio_url: p.audio_url || '',
              useAudioFile: Boolean(p.audio_url)
            };
          })
        };
      });
    } catch (err) {
      console.warn('Supabase okunamadı, yerel fallback kullanılıyor:', err);
      return getFallbackStories();
    }
  }

  async function uploadMedia(file, folder) {
    var sb = getClient();
    if (!sb) throw new Error('Supabase yapılandırılmamış.');
    var bucket = cfg.storageBucket || 'little-tales-media';
    var ext = (file.name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '');
    var path = folder + '/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + ext;

    var up = await sb.storage.from(bucket).upload(path, file, { upsert: false });
    if (up.error) throw up.error;

    var pub = sb.storage.from(bucket).getPublicUrl(path);
    return pub.data.publicUrl;
  }

  async function saveStory(payload) {
    var sb = getClient();
    if (!sb) throw new Error('Supabase yapılandırılmamış.');

    var storyId = payload.id || '';
    if (storyId) {
      var upd = await sb
        .from('stories')
        .update({ title: payload.title, cover_url: payload.cover_url, updated_at: new Date().toISOString() })
        .eq('id', storyId)
        .select('id')
        .single();
      if (upd.error) throw upd.error;

      var delPages = await sb.from('story_pages').delete().eq('story_id', storyId);
      if (delPages.error) throw delPages.error;
    } else {
      var ins = await sb
        .from('stories')
        .insert({ title: payload.title, cover_url: payload.cover_url })
        .select('id')
        .single();
      if (ins.error) throw ins.error;
      storyId = ins.data.id;
    }

    var pageRows = payload.pages.map(function (p, index) {
      return {
        story_id: storyId,
        page_number: index + 1,
        image_url: p.image_url,
        text_content: p.text_content,
        audio_url: p.audio_url || ''
      };
    });

    if (pageRows.length) {
      var insPages = await sb.from('story_pages').insert(pageRows);
      if (insPages.error) throw insPages.error;
    }

    return storyId;
  }

  async function deleteStory(storyId) {
    var sb = getClient();
    if (!sb) throw new Error('Supabase yapılandırılmamış.');
    var res = await sb.from('stories').delete().eq('id', storyId);
    if (res.error) throw res.error;
  }

  global.LittleTalesDB = {
    isConfigured: isConfigured,
    getClient: getClient,
    fetchStories: fetchStories,
    uploadMedia: uploadMedia,
    saveStory: saveStory,
    deleteStory: deleteStory
  };
})(window);
