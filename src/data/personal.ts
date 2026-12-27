import type { PersonalInfo } from '../types/portfolio';

const configuredEmail = import.meta.env.VITE_CONTACT_EMAIL?.trim() || 'teja.ramidi3006@gmail.com';

export const personalInfo: PersonalInfo = {
  name: 'Teja Ramidi',
  monogram: 'TR',
  location: 'Warangal, Telangana, India',
  headline: 'AI & Machine Learning Engineer',
  roles: [
    'AI Engineer',
    'Machine Learning Engineer',
    'Generative AI Developer',
    'Software Developer',
  ],
  heroSupportingText:
    'I build intelligent applications that bring together machine learning, generative AI and software engineering.',
  aboutHeading: 'Behind the Intelligence.',
  aboutParagraphs: [
    'I am a Computer Science and Engineering (Artificial Intelligence) undergraduate at Amrita Vishwa Vidyapeetham, focused on turning machine learning research into dependable software.',
    'My work spans spatio-temporal graph neural networks for clinical time-series modeling, multilingual retrieval-augmented generation systems, computer vision, and full-stack intelligent applications.',
    'I care about the complete engineering lifecycle—from data preprocessing and model architecture to deterministic evaluation, clean APIs, and refined user interfaces.',
  ],
  email: configuredEmail,
  // Place a resume PDF at public/resume.pdf and set this to '/resume.pdf' when ready.
  resumeUrl: null,
  // Place a real profile portrait in src/assets/ and import it here when available.
  profilePhotoUrl: null,
};
