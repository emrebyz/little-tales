(function (global) {
  'use strict';

  // Cloudflare Pages üzerinde yayınlarken bu iki değeri kendi Supabase projenizden doldurun.
  // Boş bırakılırsa uygulama otomatik olarak yerel fallback hikayeyi (data/stories-bundle.js) kullanır.
  global.LITTLE_TALES_CONFIG = {
    supabaseUrl: 'https://myrfcogcqezvuyqxtpea.supabase.co/',
    supabaseAnonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im15cmZjb2djcWV6dnV5cXh0cGVhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc1ODA2OTksImV4cCI6MjExMzE1NjY5OX0.QJWl1lajh58aahD98PNTCkQkT2AagAhYLFStec9Larc',
    storageBucket: 'little-tales-media'
  };
})(window);
