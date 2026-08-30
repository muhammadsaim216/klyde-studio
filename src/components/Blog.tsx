import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { ArrowUpRight, BookOpen, Clock, Calendar, ChevronRight, X, ArrowRight } from "lucide-react";
import { BlogArticle, RichTextBlock, RichTextInlineNode } from "../types";
import { fetchBlogs, getBlogSlug } from "../lib/db";
import ScrollReveal from "./ScrollReveal";

function renderInlineNodes(nodes: RichTextInlineNode[]): string {
  if (!nodes || !Array.isArray(nodes)) return "";
  return nodes.map(node => {
    if (node.type !== 'text') return '';
    let text = node.text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    
    if (node.bold) text = `<strong class="text-white font-bold">${text}</strong>`;
    if (node.italic) text = `<em class="italic text-white/90">${text}</em>`;
    if (node.underline) text = `<span class="underline">${text}</span>`;
    if (node.strikethrough) text = `<span class="line-through text-white/40">${text}</span>`;
    if (node.code) text = `<code class="bg-white/10 px-1.5 py-0.5 rounded font-mono text-xs text-accent">${text}</code>`;
    if (node.link) text = `<a href="${node.link}" target="_blank" rel="noopener noreferrer" class="text-accent underline hover:text-accent/80 transition-colors">${text}</a>`;
    
    let inlineStyles = '';
    if (node.fontFamily) {
      inlineStyles += `font-family: ${node.fontFamily}; `;
    }
    if (node.fontSize) {
      inlineStyles += `font-size: ${node.fontSize}; `;
    }
    if (inlineStyles) {
      text = `<span style="${inlineStyles.trim()}">${text}</span>`;
    }
    
    return text;
  }).join('');
}

function renderRichText(blocks: RichTextBlock[]): string {
  if (!blocks || !Array.isArray(blocks)) return '';
  return blocks.map(block => {
    const alignStyle = block.align ? `text-align: ${block.align};` : '';
    const styleAttr = alignStyle ? ` style="${alignStyle}"` : '';
    const alignClass = block.align ? `text-${block.align}` : '';
    
    switch (block.type) {
      case 'paragraph': {
        const inlineHtml = renderInlineNodes(block.children);
        return `<p${styleAttr} class="font-sans text-base md:text-lg text-text-primary leading-relaxed mb-6 ${alignClass}">${inlineHtml}</p>`;
      }
      case 'heading': {
        const level = block.headingLevel || 2;
        const inlineHtml = renderInlineNodes(block.children);
        const headingClasses: Record<number, string> = {
          1: 'font-display text-3xl sm:text-4xl md:text-5xl font-black text-white mt-10 mb-6 tracking-tight',
          2: 'font-display text-2xl md:text-3xl font-extrabold text-white mt-8 mb-4 tracking-tight border-b border-white/10 pb-2',
          3: 'font-display text-xl md:text-2xl font-bold text-white mt-6 mb-3 tracking-tight',
          4: 'font-display text-lg md:text-xl font-bold text-white mt-5 mb-2 tracking-tight',
          5: 'font-display text-base md:text-lg font-bold text-white mt-4 mb-2 tracking-tight',
          6: 'font-display text-sm md:text-base font-bold text-white mt-3 mb-2 tracking-tight',
        };
        const cls = headingClasses[level] || headingClasses[2];
        return `<h${level}${styleAttr} class="${cls} ${alignClass}">${inlineHtml}</h${level}>`;
      }
      case 'blockquote': {
        const inlineHtml = renderInlineNodes(block.children);
        return `<blockquote${styleAttr} class="border-l-4 border-accent pl-5 py-2 my-6 bg-white/[0.02] rounded-r-md italic text-text-primary font-sans text-base md:text-lg ${alignClass}">${inlineHtml}</blockquote>`;
      }
      case 'code-block': {
        const inlineHtml = block.children ? renderInlineNodes(block.children) : (block.items ? block.items.join('\n') : '');
        return `<pre${styleAttr} class="bg-[#111113] border border-white/10 p-5 rounded-md text-xs font-mono text-accent overflow-x-auto my-6 leading-relaxed"><code>${inlineHtml}</code></pre>`;
      }
      case 'unordered-list': {
        let itemsHtml = '';
        if (block.children && block.children.length > 0) {
          itemsHtml = `<li class="flex items-start gap-2.5 my-2"><span class="text-accent font-mono text-base font-bold mt-0.5">•</span><span class="text-text-primary">${renderInlineNodes(block.children)}</span></li>`;
        } else if (block.items && Array.isArray(block.items)) {
          itemsHtml = block.items.map(item => `<li class="flex items-start gap-2.5 my-2"><span class="text-accent font-mono text-base font-bold mt-0.5">•</span><span class="text-text-primary">${item}</span></li>`).join('');
        }
        return `<ul${styleAttr} class="my-6 space-y-1 font-sans text-base md:text-lg text-text-primary bg-white/[0.01] border border-white/5 p-6 rounded-md ${alignClass}">${itemsHtml}</ul>`;
      }
      case 'ordered-list': {
        let itemsHtml = '';
        if (block.children && block.children.length > 0) {
          itemsHtml = `<li class="flex items-start gap-2.5 my-2"><span class="text-accent font-mono text-sm mt-0.5 font-bold">1.</span><span class="text-text-primary">${renderInlineNodes(block.children)}</span></li>`;
        } else if (block.items && Array.isArray(block.items)) {
          itemsHtml = block.items.map((item, index) => `<li class="flex items-start gap-2.5 my-2"><span class="text-accent font-mono text-sm mt-0.5 font-bold">${index + 1}.</span><span class="text-text-primary">${item}</span></li>`).join('');
        }
        return `<ol${styleAttr} class="my-6 space-y-1 font-sans text-base md:text-lg text-text-primary bg-white/[0.01] border border-white/5 p-6 rounded-md ${alignClass}">${itemsHtml}</ol>`;
      }
      case 'image': {
        const url = block.url || '';
        const caption = block.caption || '';
        const imgHtml = `<img src="${url}" alt="${caption}" class="w-full max-h-[480px] object-cover rounded-md border border-white/10 shadow-2xl my-6" referrerPolicy="no-referrer" />`;
        const captionHtml = caption ? `<figcaption class="text-center text-xs font-mono text-text-muted mt-2">${caption}</figcaption>` : '';
        return `<figure class="my-8">${imgHtml}${captionHtml}</figure>`;
      }
      case 'horizontal-rule': {
        return `<hr class="border-t border-white/10 my-10" />`;
      }
      default:
        return '';
    }
  }).join('\n');
}

function renderMarkdown(md: string): string {
  if (!md) return '';
  let html = md.replace(/\r\n/g, '\n');

  // Protect code blocks
  const codeBlocks: string[] = [];
  html = html.replace(/```(\w+)?\n([\s\S]*?)```/g, (_match, _lang, code) => {
    const index = codeBlocks.length;
    const escaped = code
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    codeBlocks.push(`<pre class="bg-[#111113] border border-white/10 p-5 rounded-md text-xs font-mono text-accent overflow-x-auto my-6 leading-relaxed"><code>${escaped.trim()}</code></pre>`);
    return `\n\n__CODE_BLOCK_${index}__\n\n`;
  });

  const blocks = html.split(/\n\n+/);

  const formattedBlocks = blocks.map(block => {
    const trimmed = block.trim();
    if (!trimmed) return '';

    if (trimmed.startsWith('__CODE_BLOCK_') && trimmed.endsWith('__')) {
      const match = trimmed.match(/__CODE_BLOCK_(\d+)__/);
      if (match) {
        const index = parseInt(match[1], 10);
        return codeBlocks[index] || '';
      }
    }

    if (trimmed.startsWith('>')) {
      const quoteContent = trimmed
        .split('\n')
        .map(line => line.replace(/^>\s?/, ''))
        .join('<br>');
      return `<blockquote class="border-l-4 border-accent pl-5 py-2 my-6 bg-white/[0.02] rounded-r-md italic text-text-primary font-sans text-base md:text-lg">${renderInlineMarkdown(quoteContent)}</blockquote>`;
    }

    if (trimmed.startsWith('# ')) {
      return `<h1 class="font-display text-3xl sm:text-4xl md:text-5xl font-black text-white mt-10 mb-6 tracking-tight">${renderInlineMarkdown(trimmed.slice(2))}</h1>`;
    }
    if (trimmed.startsWith('## ')) {
      return `<h2 class="font-display text-2xl md:text-3xl font-extrabold text-white mt-8 mb-4 tracking-tight border-b border-white/10 pb-2">${renderInlineMarkdown(trimmed.slice(3))}</h2>`;
    }
    if (trimmed.startsWith('### ')) {
      return `<h3 class="font-display text-xl md:text-2xl font-bold text-white mt-6 mb-3 tracking-tight">${renderInlineMarkdown(trimmed.slice(4))}</h3>`;
    }
    if (trimmed.startsWith('#### ')) {
      return `<h4 class="font-display text-lg md:text-xl font-bold text-white mt-5 mb-2 tracking-tight">${renderInlineMarkdown(trimmed.slice(5))}</h4>`;
    }

    const lines = trimmed.split('\n');
    const isUnordered = lines.every(line => /^[-\*]\s+/.test(line.trim()));
    const isOrdered = lines.every(line => /^\d+\.\s+/.test(line.trim()));

    if (isUnordered) {
      const items = lines.map(line => {
        const content = line.replace(/^[-\*]\s+/, '').trim();
        return `<li class="flex items-start gap-2.5 my-2"><span class="text-accent font-mono text-base font-bold mt-0.5">•</span><span class="text-text-primary">${renderInlineMarkdown(content)}</span></li>`;
      }).join('');
      return `<ul class="my-6 space-y-1 font-sans text-base md:text-lg text-text-primary bg-white/[0.01] border border-white/5 p-6 rounded-md">${items}</ul>`;
    }

    if (isOrdered) {
      const items = lines.map((line, index) => {
        const content = line.replace(/^\d+\.\s+/, '').trim();
        return `<li class="flex items-start gap-2.5 my-2"><span class="text-accent font-mono text-sm mt-0.5 font-bold">${index + 1}.</span><span class="text-text-primary">${renderInlineMarkdown(content)}</span></li>`;
      }).join('');
      return `<ol class="my-6 space-y-1 font-sans text-base md:text-lg text-text-primary bg-white/[0.01] border border-white/5 p-6 rounded-md">${items}</ol>`;
    }

    // HTML elements passed directly
    if (trimmed.startsWith('<p') || trimmed.startsWith('<div') || trimmed.startsWith('<ul') || trimmed.startsWith('<ol') || trimmed.startsWith('<h') || trimmed.startsWith('<blockquote') || trimmed.startsWith('<pre')) {
      return trimmed;
    }

    return `<p class="font-sans text-base md:text-lg text-text-primary leading-relaxed mb-6">${renderInlineMarkdown(trimmed.replace(/\n/g, '<br>'))}</p>`;
  });

  return formattedBlocks.filter(Boolean).join('\n');
}

function renderInlineMarkdown(text: string): string {
  if (!text) return '';
  return text
    .replace(/`([^`]+)`/g, '<code class="bg-white/10 px-1.5 py-0.5 rounded font-mono text-xs text-accent">$1</code>')
    .replace(/\*\*(.*?)\*\*/g, '<strong class="text-white font-bold">$1</strong>')
    .replace(/\*(.*?)\*/g, '<em class="italic text-white/90">$1</em>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-accent underline hover:text-accent/80 transition-colors">$1</a>');
}

function getArticleHtmlContent(content: string): string {
  if (!content) return '';
  const trimmed = content.trim();
  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return renderRichText(parsed as RichTextBlock[]);
      }
    } catch (e) {
      console.warn("JSON parse fallback to markdown:", e);
    }
  }
  return renderMarkdown(content);
}

export default function Blog() {
  const [blogs, setBlogs] = useState<BlogArticle[]>([]);
  const [selectedBlog, setSelectedBlog] = useState<BlogArticle | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchBlogs().then((data) => {
      if (active) {
        setBlogs(data);
        setIsLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleOpenBlog = (blog: BlogArticle) => {
    setSelectedBlog(blog);
  };

  return (
    <section id="blog" className="py-24 md:py-32 relative bg-[#0A0A0A] border-b border-white/5 overflow-hidden">
      
      {/* Background radial soft light */}
      <div className="absolute top-1/2 left-0 w-[500px] h-[500px] rounded-full bg-accent/5 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        
        {/* Section Header */}
        <ScrollReveal variant="fade-up">
          <div className="mb-20 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
            <div>
              <span className="font-mono text-[10px] tracking-[0.25em] text-accent uppercase block mb-4">
                ENGINEERING JOURNAL &amp; RESEARCH
              </span>
              <h2 className="font-display text-4xl md:text-5xl font-extrabold tracking-tight text-text-primary">
                Technical Insights
              </h2>
              <div className="w-12 h-[2px] bg-accent mt-4" />
            </div>
            <p className="font-sans text-xs md:text-sm text-text-muted max-w-sm leading-relaxed">
              Saim &amp; Faiz Rasool write on digital product engineering, high-performance shaders, and modular type-safe architectures.
            </p>
          </div>
        </ScrollReveal>

        {isLoading ? (
          <div className="py-12 text-center">
            <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
            <span className="font-mono text-[9px] tracking-widest text-text-muted uppercase">LOADS RECENT RESEARCH...</span>
          </div>
        ) : blogs.length === 0 ? (
          <p className="font-sans text-xs text-text-muted text-center py-12 border border-dashed border-white/10 rounded">
            No dynamic case studies published yet. Log in to the Client Portal workspace as Admin to publish articles.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {blogs.map((blog) => (
              <ScrollReveal 
                key={blog.id} 
                variant="fade-up"
                className="group cursor-pointer flex flex-col justify-between"
              >
                <div 
                  onClick={() => handleOpenBlog(blog)}
                  className="bg-surface/30 border border-white/5 group-hover:border-white/20 p-5 rounded-md flex flex-col gap-4 h-full hover:bg-white/[0.02] transition-all relative overflow-hidden active:scale-[0.99] cursor-pointer"
                >
                  {/* Hover focus bar */}
                  <div className="absolute top-0 left-0 w-full h-[3px] bg-accent opacity-0 group-hover:opacity-100 transition-opacity" />

                  <div className="overflow-hidden rounded aspect-video border border-white/5 relative">
                    <img 
                      src={blog.imageUrl} 
                      alt={blog.title} 
                      loading="lazy"
                      decoding="async"
                      width={600}
                      height={338}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-center font-mono text-[9px] text-accent font-semibold tracking-wider uppercase">
                      <span>{blog.category}</span>
                      <div className="flex items-center gap-1 text-text-muted font-normal font-sans lowercase">
                        <Clock className="w-2.5 h-2.5" />
                        {blog.readTime || "5 min read"}
                      </div>
                    </div>

                    <h3 className="font-display text-lg font-bold text-text-primary group-hover:text-accent transition-colors duration-300 leading-snug line-clamp-2">
                      {blog.title}
                    </h3>

                    <p className="font-sans text-xs text-text-muted leading-relaxed line-clamp-3">
                      {blog.excerpt}
                    </p>
                  </div>

                  <div className="flex justify-between items-center border-t border-white/5 pt-4 mt-auto">
                    <div className="flex items-center gap-1.5">
                      <div className="w-5 h-5 rounded-full bg-accent/20 flex items-center justify-center font-display text-[9px] font-bold text-accent">
                        {blog.author.split(" ").map(n => n[0]).join("")}
                      </div>
                      <span className="font-mono text-[9.5px] text-text-muted">By {blog.author}</span>
                    </div>
                    
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleOpenBlog(blog);
                      }}
                      className="font-mono text-[10px] text-text-primary group-hover:text-accent flex items-center gap-1 transition-colors uppercase font-medium hover:underline cursor-pointer relative z-10"
                    >
                      Read Case
                      <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-1" />
                    </button>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        )}

      </div>

      {/* Full Screen Dynamic Publication Reader Overlay Portaled to document.body */}
      {selectedBlog && typeof document !== "undefined" && createPortal(
        <div className="fixed inset-0 bg-[#0A0A0C]/95 backdrop-blur-md z-[9999] overflow-y-auto flex justify-center p-4 sm:p-12">
          
          <div className="max-w-3xl w-full flex flex-col gap-6 relative my-auto sm:my-8">
            
            {/* Modal Exit Header Bar */}
            <div className="sticky top-0 z-30 flex items-center justify-between p-4 bg-[#111115]/90 border border-white/10 rounded-xl backdrop-blur-md shadow-2xl">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] tracking-widest text-accent uppercase bg-accent/10 px-2.5 py-1 rounded border border-accent/20 font-bold">
                  {selectedBlog.category}
                </span>
                <span className="font-mono text-xs text-text-muted hidden sm:inline">| {selectedBlog.readTime || "5 min read"}</span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBlog(null)}
                className="px-3 py-1.5 bg-white/10 hover:bg-accent text-white hover:text-black rounded-lg border border-white/15 text-xs font-mono font-semibold transition-all cursor-pointer flex items-center gap-1.5 active:scale-95 shadow-lg"
                aria-label="Exit publication"
              >
                <span>Close</span>
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-[#111114] border border-white/10 p-6 sm:p-10 rounded-xl shadow-2xl flex flex-col gap-8">
              
              {/* Publication Header */}
              <div className="flex flex-col gap-3">
                <h1 className="font-display text-2xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-tight">
                  {selectedBlog.title}
                </h1>
                
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[11px] text-text-muted border-y border-white/10 py-4 mt-2">
                  <div className="flex items-center gap-1.5 text-text-primary font-medium">
                    <div className="w-6 h-6 rounded-full bg-accent/20 flex items-center justify-center font-display text-[10px] font-bold text-accent">
                      {selectedBlog.author.split(" ").map(n => n[0]).join("")}
                    </div>
                    <span>Written by {selectedBlog.author}</span>
                  </div>
                  <span className="text-white/10 hidden sm:inline">|</span>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-accent" />
                    <span>{new Date(selectedBlog.publishedAt || "").toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                  </div>
                  <span className="text-white/10 hidden sm:inline">|</span>
                  <div className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-accent" />
                    <span>{selectedBlog.readTime || "5 min read"}</span>
                  </div>
                </div>
              </div>

              {/* Publication Banner Image */}
              <div className="aspect-video w-full overflow-hidden rounded-lg border border-white/10">
                <img 
                  src={selectedBlog.imageUrl} 
                  alt={selectedBlog.title} 
                  loading="lazy"
                  decoding="async"
                  width={800}
                  height={450}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Publication Article Content (Full HTML / Markdown Formatting) */}
              <article 
                className="font-sans text-base sm:text-lg text-[#EAEAEA] leading-relaxed flex flex-col gap-4 select-text prose prose-invert max-w-none"
                dangerouslySetInnerHTML={{ __html: getArticleHtmlContent(selectedBlog.content) }}
              />

              {/* Bottom Close Bar */}
              <div className="pt-8 border-t border-white/10 flex justify-between items-center">
                <span className="font-mono text-xs text-text-muted">Klyde Insight Journal &copy; {new Date().getFullYear()}</span>
                <button
                  type="button"
                  onClick={() => setSelectedBlog(null)}
                  className="px-6 py-2.5 bg-accent hover:bg-accent/90 text-white font-mono text-xs font-semibold uppercase tracking-wider rounded-md transition-all cursor-pointer active:scale-95 shadow-lg shadow-accent/20"
                >
                  Done Reading
                </button>
              </div>

            </div>

          </div>

        </div>,
        document.body
      )}

    </section>
  );
}

