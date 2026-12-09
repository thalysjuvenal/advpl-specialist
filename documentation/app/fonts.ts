import localFont from 'next/font/local';

// Variable latin-subset woff2, served from the repository (no network at build time).
export const fontDisplay = localFont({
  src: [{ path: '../fonts/inter-tight-latin.woff2', weight: '400 900', style: 'normal' }],
  display: 'swap',
  variable: '--font-display',
});

export const fontBody = localFont({
  src: [{ path: '../fonts/inter-latin.woff2', weight: '400 600', style: 'normal' }],
  display: 'swap',
  variable: '--font-body',
});

export const fontMono = localFont({
  src: [{ path: '../fonts/jetbrains-mono-latin.woff2', weight: '400 700', style: 'normal' }],
  display: 'swap',
  variable: '--font-jetbrains',
});
