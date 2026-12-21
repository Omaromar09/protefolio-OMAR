/**
 * Accredited Certificates Data — Source of truth for "شهادات معتمدة"
 * All titles, issuers, dates, and course lists are taken directly from the uploaded certificates.
 */

export const certificates = [
  {
    id: 'meta-frontend',
    number: '01',
    issuer: 'Meta',
    platform: 'Coursera',
    type: {
      ar: 'شهادة مهنية معتمدة',
      en: 'Professional Certificate'
    },
    date: {
      ar: '20 ديسمبر 2026',
      en: 'Dec 20, 2026'
    },
    courseCount: 9,
    courseCountLabel: {
      ar: '9 كورسات',
      en: '9 Courses'
    },
    title: {
      ar: 'مطور واجهات أمامية من Meta',
      en: 'Meta Front-End Developer'
    },
    caption: {
      ar: 'مسار متكامل علّمني أبني الواجهات من الأساس الصح: تنظيم الكود، تصميم متجاوب بـ HTML وCSS، برمجة JavaScript، إدارة النسخ، وبناء تطبيقات تفاعلية بـ React مع مراعاة تجربة المستخدم حتى مشروع التخرج.',
      en: 'A structured 9-course program focused on building clean, responsive front-end interfaces — from semantic HTML/CSS and JavaScript fundamentals to version control, React, UX/UI principles, and a capstone project.'
    },
    image: '/assets/certificates/meta-frontend-cert.webp',
    accent: '#0081FB',
    accentRgb: '0, 129, 251',
    signatory: null,
    courses: [
      'Introduction to Front-End Development',
      'Programming with JavaScript',
      'Version Control',
      'HTML and CSS in depth',
      'React Basics',
      'Advanced React',
      'Principles of UX/UI Design',
      'Front-End Developer Capstone',
      'Coding Interview Preparation'
    ]
  },
  {
    id: 'google-ai',
    number: '02',
    issuer: 'Google',
    platform: 'Coursera',
    type: {
      ar: 'تخصص معتمد',
      en: 'Specialization Certificate'
    },
    date: {
      ar: '18 ديسمبر 2026',
      en: 'Dec 18, 2026'
    },
    courseCount: 5,
    courseCountLabel: {
      ar: '5 كورسات',
      en: '5 Courses'
    },
    title: {
      ar: 'أساسيات الذكاء الاصطناعي من Google',
      en: 'Google AI Essentials'
    },
    caption: {
      ar: 'تخصص عملي ركّز على توظيف أدوات الذكاء الاصطناعي بوعي في الشغل اليومي — من صياغة الأوامر بذكاء وتسريع البحث وتنظيم الأفكار، إلى الاستخدام المسؤول ومواكبة تطورات المجال.',
      en: 'A hands-on 5-course specialization centered on applying AI tools thoughtfully in everyday workflows — covering prompting craft, productivity, responsible use, and staying current with evolving AI capabilities.'
    },
    image: '/assets/certificates/google-ai-cert.webp',
    accent: '#EAAA00',
    accentRgb: '234, 170, 0',
    signatory: {
      ar: 'موقّعة من Amanda Brophy — المديرة العالمية لشهادات Google المهنية',
      en: 'Signed by Amanda Brophy — Global Director of Google Career Certificates'
    },
    courses: [
      'Introduction to AI',
      'Maximize Productivity With AI Tools',
      'Discover the Art of Prompting',
      'Use AI Responsibly',
      'Stay Ahead of the AI Curve'
    ]
  }
];
