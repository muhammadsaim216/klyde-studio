import type { APIRoute } from 'astro';

export const GET: APIRoute = () => {
  const lines = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /portal',
    'Disallow: /admin',
    'Disallow: /client',
    'Disallow: /auth',
    'Disallow: /api/',
    '',
    'Sitemap: https://klyde.studio/sitemap.xml',
    ''
  ];

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};

