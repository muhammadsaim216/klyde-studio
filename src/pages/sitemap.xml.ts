import type { APIRoute } from 'astro';
import { fetchProjects, getProjectSlug, fetchPublishedBlogs, getBlogSlug } from '../lib/db';

export const GET: APIRoute = async () => {
  const baseUrl = 'https://klyde.studio';
  
  const staticPages = [
    '',
    '/services',
    '/projects',
    '/journal',
    '/about',
    '/contact',
  ];

  let projectUrls: string[] = [];
  try {
    const projects = await fetchProjects();
    projectUrls = projects.map((p) => `/projects/${getProjectSlug(p)}`);
  } catch (err) {
    console.error('Error fetching projects for sitemap:', err);
  }

  let blogUrls: string[] = [];
  try {
    const blogs = await fetchPublishedBlogs();
    blogUrls = blogs.map((b) => `/journal/${getBlogSlug(b)}`);
  } catch (err) {
    console.error('Error fetching blogs for sitemap:', err);
  }

  const allPaths = [...staticPages, ...projectUrls, ...blogUrls];
  const today = new Date().toISOString().split('T')[0];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allPaths
  .map(
    (path) => `  <url>
    <loc>${baseUrl}${path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${path === '' ? 'daily' : 'weekly'}</changefreq>
    <priority>${path === '' ? '1.0' : path.startsWith('/projects') || path.startsWith('/services') ? '0.8' : '0.7'}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
