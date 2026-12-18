# Little Tales — Sade Kiosk & Supabase Yönetim Yapısı

1. sınıf (Pre-A1) çocuklar için tasarlanmış, reklamsız, sakin ve tablet yatay ekranına uygun İngilizce hikaye okuyucu.  
Ön yüz **Cloudflare Pages** üzerinde ücretsiz statik olarak yayınlanır; içerik yönetimi **Supabase** (Auth, PostgreSQL, Storage) ile sağlanır. Supabase yapılandırılmamışsa veya veritabanı boşsa yerel ilk hikaye (*The Tortoise and the Hare*) otomatik fallback olarak çalışmaya devam eder.

---

## 1. Hızlı Kurulum

1. **Supabase Projesi Oluşturun:** [supabase.com](https://supabase.com) üzerinden ücretsiz bir proje açın.
2. **Veritabanı & Storage Kurulumu:** Supabase **SQL Editor** ekranında [`supabase/schema.sql`](supabase/schema.sql) dosyasını çalıştırın. Bu işlem `stories`, `story_pages` tablolarını, `little-tales-media` public bucket'ını ve gerekli RLS politikalarını oluşturur.
3. **Admin Kullanıcısı Ekleyin:** Supabase **Authentication → Users → Add user** üzerinden e-posta ve şifre ile bir yönetici hesabı oluşturun.
4. **Konfigürasyon:** [`js/config.js`](js/config.js) dosyasını açıp `supabaseUrl` ve `supabaseAnonKey` alanlarını kendi proje bilgilerinizle doldurun.
5. **Cloudflare Pages Yayınlama:** Depoyu Cloudflare Pages'e bağlayın (Build command: boş, Output directory: `/`).

---

## 2. Gizli Admin Paneli

Arayüzde görünür bir **Admin** butonu veya bağlantısı yoktur. Yönetim ekranına yalnızca doğrudan URL üzerinden erişilir:

- `https://siteniz.pages.dev/#admin` (veya yerelde `http://localhost:8080/#admin`)

Giriş yapılmadan panel verileri gösterilmez; Supabase Auth oturumu açıldıktan sonra kayıtlı hikayeleri listeleyebilir, düzenleyebilir, silebilir veya **Sayfa Ekle** ile dinamik sayfalı yeni hikayeler yükleyebilirsiniz.

---

## 3. Mevcut İlk Hikayeyi Supabase'e Aktarma

Yerel [`data/stories/the-tortoise-and-the-hare.json`](data/stories/the-tortoise-and-the-hare.json) hikayesi ve `assets/images/tortoise-hare/` görselleri varsayılan fallback olarak korunur. Bu hikayeyi Supabase veritabanına da aktarmak isterseniz:

1. `/#admin` üzerinden giriş yapıp **"Yeni Hikaye Ekle"** formunu kullanabilirsiniz, **veya**
2. Görselleri `little-tales-media` bucket'ına yükledikten sonra aşağıdaki örnek SQL'i SQL Editor'da çalıştırabilirsiniz:

```sql
with new_story as (
  insert into public.stories (title, cover_url)
  values (
    'The Tortoise and the Hare',
    'https://PROJE_ID.supabase.co/storage/v1/object/public/little-tales-media/tortoise-hare/cover.svg'
  )
  returning id
)
insert into public.story_pages (story_id, page_number, image_url, text_content, audio_url)
select id, 1, 'https://PROJE_ID.supabase.co/storage/v1/object/public/little-tales-media/tortoise-hare/page1.svg', 'Look! It is the Hare. The Hare is fast. Look! It is the Tortoise. The Tortoise is slow.', '' from new_story
union all
select id, 2, 'https://PROJE_ID.supabase.co/storage/v1/object/public/little-tales-media/tortoise-hare/page2.svg', 'The Hare can run past a tree. Run, Hare, run! The Tortoise can walk. The Tortoise is slow.', '' from new_story
union all
select id, 3, 'https://PROJE_ID.supabase.co/storage/v1/object/public/little-tales-media/tortoise-hare/page3.svg', 'The Hare is tired. Shh! Sleep, Hare, sleep. Go, Tortoise, go! The Tortoise is happy.', '' from new_story
union all
select id, 4, 'https://PROJE_ID.supabase.co/storage/v1/object/public/little-tales-media/tortoise-hare/page4.svg', 'Look! The finish line! The Tortoise wins! The Hare and the Tortoise are friends.', '' from new_story;
```
