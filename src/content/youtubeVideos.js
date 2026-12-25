// YouTube ders anlatım videoları kataloğu.
//
// Hocanın YouTube kanalında (TUĞRUL PRODUCTION) yayınlanan ders anlatım
// videoları. Videolar YouTube üzerinden gömülü oynatılır; dosyalar depoya
// kopyalanmaz. Bu dosya düz JavaScript'tir; testler JSX dönüşümü olmadan okuyabilir.

export const YOUTUBE_CHANNEL_NAME = 'TUĞRUL PRODUCTION';
export const YOUTUBE_CHANNEL_URL = 'https://www.youtube.com/@TUGRULPRDCTN';

export const youtubeWatchUrl = id => `https://www.youtube.com/watch?v=${id}`;
export const youtubeEmbedUrl = id => `https://www.youtube-nocookie.com/embed/${id}`;
export const youtubeThumbnailUrl = id => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

// seconds: YouTube'daki kaydın süresi.
const entries = [
  {
    id: 'jx1NiXOeAsg',
    seconds: 5452, // 1:30:52
    title: {
      tr: 'Anatomi FİNAL konu anlatımı',
      en: 'Anatomy FINAL exam review',
      ar: 'شرح نهائي التشريح',
    },
    summary: {
      tr: 'İlk beş haftanın tamamı: anatominin temelleri, kemik ve eklem yapısı, üst ve alt ekstremite kemikleri, kafa, omurga ve göğüs kafesi — sınav tuzaklarıyla birlikte, baştan sona.',
      en: 'The first five weeks in full: foundations of anatomy, bone and joint structure, limb bones, skull, spine and rib cage — with exam traps, from start to finish.',
      ar: 'الأسابيع الخمسة الأولى كاملة: أساسيات التشريح وبنية العظام والمفاصل وعظام الأطراف والجمجمة والعمود الفقري والقفص الصدري، مع فخاخ الامتحان من البداية إلى النهاية.',
    },
  },
  {
    id: 'tWsPtZo92Hk',
    seconds: 2434, // 40:34
    title: {
      tr: 'Sindirim sistemi konu anlatımı',
      en: 'Digestive system lecture',
      ar: 'شرح الجهاز الهضمي',
    },
    summary: {
      tr: 'Sindirim sistemini ezberlemeden, iki ana kuralla çöz: embriyolojik üç bölge kuralı ve dört katmanlı duvar planı; ağızdan bağırsaklara kadar tek mantık.',
      en: 'Solve the digestive system with two rules instead of rote memorization: the embryological three-region rule and the four-layer wall plan — from mouth to intestine, one logic.',
      ar: 'حلّ الجهاز الهضمي بقاعدتين بدلًا من الحفظ: قاعدة المناطق الجنينية الثلاث وخطة الجدار ذات الطبقات الأربع، من الفم إلى الأمعاء بمنطق واحد.',
    },
  },
  {
    id: '2FZxfKVwzfQ',
    // Yan paneldeki özel bölümde listelenir.
    sidebar: true,
    seconds: 16601, // 4:36:41
    title: {
      tr: 'Anatomi: Girişten dolaşıma kadar',
      en: 'Anatomy: From introduction to circulation',
      ar: 'التشريح: من المدخل إلى الدورة الدموية',
    },
    summary: {
      tr: 'Hocanın özgün notlarını baştan sona takip eden kapsamlı ders: anatominin tanımı, tarihçesi ve alt dalları, anatomik duruş, düzlemler ve eksenler, kemik–eklem–kas yapısı ve dolaşım sistemine kadar bütün yol.',
      en: 'A comprehensive lecture following the instructor’s original notes from start to finish: the definition, history and branches of anatomy, anatomical position, planes and axes, bone–joint–muscle structure and the road to the circulatory system.',
      ar: 'درس شامل يتبع ملاحظات الأستاذ الأصلية من البداية إلى النهاية: تعريف التشريح وتاريخه وفروعه والوضع التشريحي والمستويات والمحاور وبنية العظام والمفاصل والعضلات حتى الجهاز الدوري.',
    },
  },
  {
    id: 'i7IFQKbVb9Q',
    // Yan paneldeki özel bölümde listelenir.
    sidebar: true,
    seconds: 3479, // 57:59
    title: {
      tr: 'Temel anatomik terimler ve kemikler',
      en: 'Fundamental anatomical terms and bones',
      ar: 'المصطلحات التشريحية الأساسية والعظام',
    },
    summary: {
      tr: 'Anatomik haritanın evrensel dili: anatominin dalları, anatomik duruş, düzlemler ve eksenler, yön ve hareket terimleri; ardından kemiklerin mühendislik harikası yapısına giriş.',
      en: 'The universal language of the anatomical map: branches of anatomy, anatomical position, planes and axes, direction and movement terms — then an introduction to the engineering marvel of bones.',
      ar: 'اللغة العالمية للخريطة التشريحية: فروع التشريح والوضع التشريحي والمستويات والمحاور ومصطلحات الاتجاه والحركة، ثم مدخل إلى بنية العظام كأعجوبة هندسية.',
    },
  },
];

export const youtubeVideos = entries;

// Yan paneldeki özel bölümde gösterilen videolar.
export function sidebarYoutubeVideos() {
  return entries.filter(video => video.sidebar);
}

// Ana sayfa bölümünde gösterilen videolar (yan panele özel olanlar hariç).
export function homepageYoutubeVideos() {
  return entries.filter(video => !video.sidebar);
}

export function youtubeVideoIn(lang, video) {
  if (!video) return null;
  return {
    title: video.title?.[lang] || video.title?.tr || '',
    summary: video.summary?.[lang] || video.summary?.tr || '',
  };
}

export const totalYoutubeSeconds = entries.reduce((sum, video) => sum + video.seconds, 0);
