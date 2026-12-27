import type { SocialLink } from '../types/portfolio';
import { personalInfo } from './personal';

export const socialLinks: SocialLink[] = [
  {
    id: 'github',
    label: 'GitHub',
    url: 'https://github.com/Tejaramidi0118',
    handle: '@Tejaramidi0118',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    url: 'https://www.linkedin.com/in/tejaramidi1234/',
    handle: 'in/tejaramidi1234',
  },
  {
    id: 'leetcode',
    label: 'LeetCode',
    url: 'https://leetcode.com/u/teja_r/',
    handle: 'teja_r',
  },
  ...(personalInfo.email
    ? [
        {
          id: 'email' as const,
          label: 'Email',
          url: `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(personalInfo.email)}`,
          handle: personalInfo.email,
        },
      ]
    : []),
];

export const githubUsername = import.meta.env.VITE_GITHUB_USERNAME?.trim() || 'Tejaramidi0118';
export const leetcodeUsername = import.meta.env.VITE_LEETCODE_USERNAME?.trim() || 'teja_r';
