/**
 * Data-driven Projects Registry
 * Add new project objects to this array to automatically include them
 * in the pinned GSAP ScrollTrigger showcase without changing any animation code.
 *
 * Screenshot Replacement:
 * Drop your screenshot files inside /public/assets/projects/ matching the `image` path below.
 * If an image file is not yet uploaded, the showcase automatically renders a sleek
 * art-directed preview stage instead of a broken image icon.
 */

export const projects = [
  {
    id: 'wazakkir-app',
    number: '01',
    category: {
      en: 'Android App • Free Charity',
      ar: 'تطبيق أندرويد • صدقة جارية'
    },
    title: {
      en: 'Wazakkir Islamic App',
      ar: 'تطبيق وَذَكِّرْ'
    },
    description: {
      en: 'Free Android app built as ongoing charity — uniting the complete Holy Quran, daily Adhkar & Duas, and accurate prayer times with Qibla direction in a calm, distraction-free experience.',
      ar: 'تطبيق إسلامي مجاني لوجه الله (صدقة جارية) يجمع القرآن الكريم كاملًا، الأذكار والأدعية اليومية، ومواقيت الصلاة واتجاه القبلة في تجربة هادئة ومريحة.'
    },
    image: '/assets/projects/wazakkir-app.webp',
    imageFallback: '/assets/projects/wazakkir-app.webp',
    imageAlt: {
      en: 'Wazakkir Islamic App interface showcase',
      ar: 'معاينة واجهات تطبيق وَذَكِّرْ'
    },
    previewUrlLabel: 'mediafire.com — wazakkir.apk',
    accentColor: '#10B981',
    glowColor: 'rgba(16, 185, 129, 0.24)',
    highlights: {
      en: ['Full Holy Quran', 'Prayer Times & Qibla', 'Daily Adhkar • Free APK'],
      ar: ['قرآن كريم كامل', 'مواقيت الصلاة والقبلة', 'أذكار يومية • APK مجاني']
    },
    link: 'https://www.mediafire.com/file/zc5fuk35e6u3c5g/wazakkir.apk/file',
    livePreview: 'https://www.mediafire.com/file/zc5fuk35e6u3c5g/wazakkir.apk/file',
    ctaLabel: {
      en: 'Download APK',
      ar: 'تحميل التطبيق (APK)'
    }
  },
  {
    id: 'sevenp-studio',
    number: '02',
    category: {
      en: 'Web Development Studio',
      ar: 'استوديو تطوير ومواقع بيزنس'
    },
    title: {
      en: '7P Studio',
      ar: 'منصة واستوديو 7P Studio'
    },
    description: {
      en: 'My digital work studio building 100% handcrafted business websites and e-commerce stores from scratch without templates — engineered for 95+ Google speed scores, direct WhatsApp carts, 3D WebGL touches, and an interactive 30-second quote estimator.',
      ar: 'استوديو الشغل الخاص بتصميم وبرمجة مواقع البيزنس والمتاجر الإلكترونية يدويًا 100% من الصفر بدون قوالب جاهزة — أداء وسرعة عالية، ربط فوري بسلة واتساب، لمسات 3D تفاعلية، وحاسبة لتقدير تفاصيل المشروع في 30 ثانية.'
    },
    image: '/assets/projects/sevenp-studio.webp',
    imageFallback: '/assets/projects/sevenp-studio.webp',
    imageAlt: {
      en: '7P Studio live website preview',
      ar: 'معاينة موقع استوديو 7P Studio'
    },
    previewUrlLabel: '7pstudio.tech',
    accentColor: '#F97316',
    glowColor: 'rgba(249, 115, 22, 0.24)',
    highlights: {
      en: ['100% Custom Code', 'WhatsApp Cart & 3D', '30s Project Estimator'],
      ar: ['برمجة يدوية 100%', 'سلة واتساب ولمسات 3D', 'حاسبة مشروع تفاعلية']
    },
    link: 'https://7pstudio.tech',
    livePreview: 'https://7pstudio.tech',
    ctaLabel: {
      en: 'Visit Studio',
      ar: 'زيارة 7P Studio'
    }
  },
  {
    id: 'aya-accessories',
    number: '03',
    category: {
      en: 'E-Commerce',
      ar: 'متجر إلكتروني'
    },
    title: {
      en: 'Aya Accessories Store',
      ar: 'متجر آية للاكسسوارات'
    },
    description: {
      en: 'Handmade accessories & bandanas store with fast filters and seamless WhatsApp cart ordering.',
      ar: 'متجر إكسسوارات وباندانات هاندميد، مع فلاتر سريعة وسلة لطلب الأوردر على الواتساب علطول.'
    },
    image: '/assets/projects/aya-accessories.webp',
    imageFallback: '/assets/projects/aya-accessories.jpg',
    imageAlt: {
      en: 'Aya Accessories Store preview',
      ar: 'معاينة متجر آية للاكسسوارات'
    },
    previewUrlLabel: 'aya-accessories.vercel.app',
    accentColor: '#EAAA00',
    glowColor: 'rgba(234, 170, 0, 0.22)',
    highlights: {
      en: ['Fast Filters', 'WhatsApp Cart', 'Mobile-First UI'],
      ar: ['فلاتر سريعة', 'سلة واتساب', 'تصميم للموبايل']
    },
    link: 'https://aya-accessories.vercel.app/',
    livePreview: 'https://aya-accessories.vercel.app/',
    ctaLabel: {
      en: 'View Project',
      ar: 'شوف المشروع'
    }
  },
  {
    id: 'rawnaq-perfumes',
    number: '04',
    category: {
      en: '3D WebGL Storefront',
      ar: 'متجر 3D تفاعلي'
    },
    title: {
      en: 'Rawnaq 3D Luxury Perfumes',
      ar: 'متجر رَوْنَـق للعطور الفاخرة 3D'
    },
    description: {
      en: 'Interactive 3D fragrance boutique with a rotatable WebGL bottle, mist spray animation, and seamless WhatsApp orders.',
      ar: 'متجر وتجربة تفاعلية لبراند عطور فاخرة، فيه زجاجة عطر 3D تفاعلية مع إمكانية التدوير ورشّة عطر، وسلة طلب مباشر عبر واتساب.'
    },
    image: '/assets/projects/rawnaq-perfumes.webp',
    imageFallback: '/assets/projects/rawnaq-perfumes.jpg',
    imageAlt: {
      en: 'Rawnaq 3D Luxury Perfumes preview',
      ar: 'معاينة متجر رونق للعطور الفاخرة 3D'
    },
    previewUrlLabel: 'demo-perfume-sigma.vercel.app',
    accentColor: '#F5C542',
    glowColor: 'rgba(245, 197, 66, 0.22)',
    highlights: {
      en: ['Rotatable 3D Bottle', 'Mist Spray Motion', 'WhatsApp Orders'],
      ar: ['زجاجة 3D دوارة', 'حركة رشة عطر', 'طلب مباشر واتساب']
    },
    link: 'https://demo-perfume-sigma.vercel.app/',
    livePreview: 'https://demo-perfume-sigma.vercel.app/',
    ctaLabel: {
      en: 'View Project',
      ar: 'شوف المشروع'
    }
  }
];
