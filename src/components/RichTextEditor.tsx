import React, { useRef, useState, useEffect } from "react";
import { supabase } from "../lib/supabaseClient";
import { 
  Bold, 
  Italic, 
  Underline, 
  Strikethrough, 
  AlignLeft, 
  AlignCenter, 
  AlignRight, 
  AlignJustify,
  Type,
  Heading1,
  Heading2,
  Heading3,
  Quote,
  List,
  ListOrdered,
  Link2,
  Image as ImageIcon,
  Minus,
  Code,
  Undo2,
  Redo2,
  HelpCircle
} from "lucide-react";
import type { RichTextBlock, RichTextInlineNode, RichTextAlign } from "../types";

// Security Sanitization Helper
export function sanitizeHtml(html: string): string {
  if (typeof window === "undefined") return html;
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");
    
    // Strip script tags
    const scripts = doc.querySelectorAll("script");
    scripts.forEach(s => s.remove());
    
    // Walk elements to clear inline scripting and protocols
    const allElements = doc.querySelectorAll("*");
    allElements.forEach(el => {
      const attrs = Array.from(el.attributes);
      attrs.forEach(attr => {
        const name = attr.name.toLowerCase();
        const value = attr.value.toLowerCase();
        
        if (name.startsWith("on")) {
          el.removeAttribute(attr.name);
        }
        if ((name === "href" || name === "src") && value.includes("javascript:")) {
          el.removeAttribute(attr.name);
        }
      });
    });
    
    return doc.body.innerHTML;
  } catch (e) {
    console.error("Sanitization failed, falling back to basic escape:", e);
    return html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "");
  }
}

// Markdown to HTML Parser
export function markdownToHtml(md: string): string {
  if (!md) return "";
  let html = md;
  
  // Replace headers
  html = html.replace(/^### (.*?)$/gm, "<h3>$1</h3>");
  html = html.replace(/^## (.*?)$/gm, "<h2>$1</h2>");
  html = html.replace(/^# (.*?)$/gm, "<h1>$1</h1>");
  
  // Replace list items
  html = html.replace(/^\s*[\-\*]\s+(.*?)$/gm, "<li>$1</li>");
  
  // Simple block grouping of <li> list elements
  html = html.replace(/(<li>.*?<\/li>)/gs, (match) => {
    return `<ul>${match}</ul>`;
  });
  html = html.replace(/<\/ul>\s*<ul>/g, "");
  
  // Blockquotes
  html = html.replace(/^>\s+(.*?)$/gm, "<blockquote>$1</blockquote>");
  html = html.replace(/<\/blockquote>\s*<blockquote>/g, "<br>");
  
  // Horizontal rules
  html = html.replace(/^---$/gm, "<hr />");
  
  // Inline formatting
  html = html.replace(/`([^`]+)`/g, "<code>$1</code>");
  html = html.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/\*(.*?)\*/g, "<em>$1</em>");
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
  
  // Split into paragraphs
  const paragraphs = html.split(/\n\s*\n+/);
  html = paragraphs.map(p => {
    const trimmed = p.trim();
    if (!trimmed) return "";
    if (trimmed.startsWith("<h") || trimmed.startsWith("<ul") || trimmed.startsWith("<ol") || trimmed.startsWith("<blockquote") || trimmed.startsWith("<hr") || trimmed.startsWith("<pre")) {
      return trimmed;
    }
    return `<p>${trimmed.replace(/\n/g, "<br>")}</p>`;
  }).filter(Boolean).join("");
  
  return html;
}

// HTML to Structured JSON RichTextBlock[]
export function htmlToRichTextBlocks(html: string): RichTextBlock[] {
  if (typeof window === "undefined") return [];
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  const blocks: RichTextBlock[] = [];

  function parseInlineNodes(element: Element | Node): RichTextInlineNode[] {
    const inlineNodes: RichTextInlineNode[] = [];
    
    function traverse(node: Node, activeFormatting: Partial<RichTextInlineNode> = {}) {
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent || "";
        if (text) {
          inlineNodes.push({
            type: "text",
            text,
            ...activeFormatting,
          });
        }
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const el = node as HTMLElement;
        const tag = el.tagName.toLowerCase();
        
        const currentFormatting = { ...activeFormatting };
        
        if (tag === "strong" || tag === "b") currentFormatting.bold = true;
        if (tag === "em" || tag === "i") currentFormatting.italic = true;
        if (tag === "u") currentFormatting.underline = true;
        if (tag === "s" || tag === "strike" || tag === "del") currentFormatting.strikethrough = true;
        if (tag === "code") currentFormatting.code = true;
        if (tag === "a") {
          currentFormatting.link = el.getAttribute("href") || "#";
        }
        
        if (el.style.fontFamily) {
          currentFormatting.fontFamily = el.style.fontFamily.replace(/['"]/g, '');
        } else if (el.getAttribute("face")) {
          currentFormatting.fontFamily = el.getAttribute("face")?.replace(/['"]/g, '');
        }
        
        if (el.style.fontSize) {
          currentFormatting.fontSize = el.style.fontSize;
        } else {
          const sizeAttr = el.getAttribute("size");
          if (sizeAttr) {
            if (sizeAttr === "1" || sizeAttr === "x-small") currentFormatting.fontSize = "12px";
            else if (sizeAttr === "2" || sizeAttr === "small") currentFormatting.fontSize = "14px";
            else if (sizeAttr === "3" || sizeAttr === "medium") currentFormatting.fontSize = "16px";
            else if (sizeAttr === "4" || sizeAttr === "large") currentFormatting.fontSize = "18px";
            else if (sizeAttr === "5" || sizeAttr === "x-large") currentFormatting.fontSize = "24px";
            else if (sizeAttr === "6" || sizeAttr === "xx-large") currentFormatting.fontSize = "32px";
          }
        }
        
        for (let i = 0; i < el.childNodes.length; i++) {
          traverse(el.childNodes[i], currentFormatting);
        }
      }
    }
    
    for (let i = 0; i < element.childNodes.length; i++) {
      traverse(element.childNodes[i]);
    }
    
    if (inlineNodes.length === 0) {
      inlineNodes.push({ type: "text", text: element.textContent || "" });
    }
    
    return inlineNodes;
  }

  const childNodes = Array.from(doc.body.childNodes);
  childNodes.forEach((node) => {
    if (node.nodeType !== Node.ELEMENT_NODE) {
      const text = node.textContent?.trim();
      if (text) {
        blocks.push({
          type: "paragraph",
          children: [{ type: "text", text }]
        });
      }
      return;
    }
    
    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();
    
    let align: RichTextAlign | undefined = undefined;
    if (el.style.textAlign === "left" || el.style.textAlign === "center" || el.style.textAlign === "right" || el.style.textAlign === "justify") {
      align = el.style.textAlign as RichTextAlign;
    } else if (el.getAttribute("align") === "left" || el.getAttribute("align") === "center" || el.getAttribute("align") === "right" || el.getAttribute("align") === "justify") {
      align = el.getAttribute("align") as RichTextAlign;
    }
    
    if (tag === "p" || tag === "div") {
      const textVal = el.textContent?.trim() || "";
      if (!textVal && !el.querySelector("img") && !el.querySelector("hr")) {
        return; // skip empty node spacing padding
      }
      blocks.push({
        type: "paragraph",
        align,
        children: parseInlineNodes(el)
      });
    } else if (/^h[1-6]$/.test(tag)) {
      const level = parseInt(tag.charAt(1)) as 1 | 2 | 3 | 4 | 5 | 6;
      blocks.push({
        type: "heading",
        headingLevel: level,
        align,
        children: parseInlineNodes(el)
      });
    } else if (tag === "blockquote") {
      blocks.push({
        type: "blockquote",
        align,
        children: parseInlineNodes(el)
      });
    } else if (tag === "pre") {
      const codeEl = el.querySelector("code");
      const codeText = codeEl ? codeEl.textContent || "" : el.textContent || "";
      const language = codeEl?.getAttribute("class") || undefined;
      blocks.push({
        type: "code-block",
        language,
        children: [{ type: "text", text: codeText }],
        items: codeText.split("\n")
      });
    } else if (tag === "ul") {
      const items: string[] = [];
      const liElements = el.querySelectorAll("li");
      liElements.forEach(li => {
        items.push(li.innerHTML || "");
      });
      const firstLi = liElements[0];
      blocks.push({
        type: "unordered-list",
        align,
        children: firstLi ? parseInlineNodes(firstLi) : [],
        items
      });
    } else if (tag === "ol") {
      const items: string[] = [];
      const liElements = el.querySelectorAll("li");
      liElements.forEach(li => {
        items.push(li.innerHTML || "");
      });
      const firstLi = liElements[0];
      blocks.push({
        type: "ordered-list",
        align,
        children: firstLi ? parseInlineNodes(firstLi) : [],
        items
      });
    } else if (tag === "img") {
      const url = el.getAttribute("src") || "";
      const caption = el.getAttribute("alt") || "";
      blocks.push({
        type: "image",
        url,
        caption,
        children: []
      });
    } else if (tag === "hr") {
      blocks.push({
        type: "horizontal-rule",
        children: []
      });
    } else {
      blocks.push({
        type: "paragraph",
        align,
        children: parseInlineNodes(el)
      });
    }
  });

  if (blocks.length === 0) {
    blocks.push({
      type: "paragraph",
      children: [{ type: "text", text: "" }]
    });
  }

  return blocks;
}

// Structured JSON RichTextBlock[] back to HTML
export function richTextBlocksToHtml(blocks: RichTextBlock[]): string {
  if (!blocks || !Array.isArray(blocks)) return "";
  
  return blocks.map(block => {
    const alignStyle = block.align ? `text-align: ${block.align};` : "";
    
    const inlineToHtml = (nodes: RichTextInlineNode[]): string => {
      if (!nodes || !Array.isArray(nodes)) return "";
      return nodes.map(node => {
        if (node.type !== 'text') return '';
        let text = node.text
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;");
        
        if (node.bold) text = `<strong>${text}</strong>`;
        if (node.italic) text = `<em>${text}</em>`;
        if (node.underline) text = `<u>${text}</u>`;
        if (node.strikethrough) text = `<s>${text}</s>`;
        if (node.code) text = `<code>${text}</code>`;
        if (node.link) text = `<a href="${node.link}">${text}</a>`;
        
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
    };

    switch (block.type) {
      case "paragraph": {
        const style = alignStyle ? ` style="${alignStyle}"` : "";
        return `<p${style}>${inlineToHtml(block.children)}</p>`;
      }
      case "heading": {
        const level = block.headingLevel || 2;
        const style = alignStyle ? ` style="${alignStyle}"` : "";
        return `<h${level}${style}>${inlineToHtml(block.children)}</h${level}>`;
      }
      case "blockquote": {
        const style = alignStyle ? ` style="${alignStyle}"` : "";
        return `<blockquote${style}>${inlineToHtml(block.children)}</blockquote>`;
      }
      case "code-block": {
        const codeText = block.children ? block.children.map(c => c.text).join("") : (block.items ? block.items.join("\n") : "");
        const langClass = block.language ? ` class="${block.language}"` : "";
        return `<pre><code${langClass}>${codeText}</code></pre>`;
      }
      case "unordered-list": {
        const style = alignStyle ? ` style="${alignStyle}"` : "";
        const listItems = block.items ? block.items.map(item => `<li>${item}</li>`).join("") : `<li>${inlineToHtml(block.children)}</li>`;
        return `<ul${style}>${listItems}</ul>`;
      }
      case "ordered-list": {
        const style = alignStyle ? ` style="${alignStyle}"` : "";
        const listItems = block.items ? block.items.map(item => `<li>${item}</li>`).join("") : `<li>${inlineToHtml(block.children)}</li>`;
        return `<ol${style}>${listItems}</ol>`;
      }
      case "image": {
        return `<img src="${block.url || ''}" alt="${block.caption || ''}" />`;
      }
      case "horizontal-rule": {
        return `<hr />`;
      }
      default:
        return "";
    }
  }).join("");
}

// Sensible default systems/web-safe fonts
const SYSTEM_FONTS = [
  { label: "Inter", value: "Inter, sans-serif" },
  { label: "Arial", value: "Arial, sans-serif" },
  { label: "Georgia", value: "Georgia, serif" },
  { label: "Times New Roman", value: "'Times New Roman', Times, serif" },
  { label: "Courier New", value: "'Courier New', Courier, monospace" },
  { label: "Verdana", value: "Verdana, Geneva, sans-serif" }
];

// Curated font size configurations
const FONT_SIZES = [
  { label: "Small", sizeValue: "2", cssVal: "14px" },
  { label: "Normal", sizeValue: "3", cssVal: "16px" },
  { label: "Large", sizeValue: "5", cssVal: "24px" },
  { label: "XL", sizeValue: "6", cssVal: "32px" }
];

interface RichTextEditorProps {
  value: string; // Plain markdown or structured JSON string
  onChange: (newValue: string) => void;
}

export default function RichTextEditor({ value, onChange }: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [fontFamily, setFontFamily] = useState("Inter, sans-serif");
  const [fontSize, setFontSize] = useState("3"); // Normal (size=3)
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingImage(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;
      const filePath = `uploads/${fileName}`;

      const { data, error } = await supabase.storage
        .from('blogs')
        .upload(filePath, file, { cacheControl: '3600', upsert: false });

      let publicUrl = "";
      if (error) {
        console.warn("Inline upload to 'blogs' failed, trying 'portfolio':", error);
        const { data: fallbackData, error: fallbackError } = await supabase.storage
          .from('portfolio')
          .upload(filePath, file, { cacheControl: '3600', upsert: false });

        if (fallbackError) {
          throw fallbackError;
        }
        const { data: urlData } = supabase.storage.from('portfolio').getPublicUrl(filePath);
        publicUrl = urlData.publicUrl;
      } else {
        const { data: urlData } = supabase.storage.from('blogs').getPublicUrl(filePath);
        publicUrl = urlData.publicUrl;
      }

      const caption = prompt("Enter Image caption/alt text:", "Uploaded attachment");
      const imgHtml = `<img src="${publicUrl}" alt="${caption || ''}" class="my-6 max-h-[480px] object-cover rounded-md border border-white/5 shadow-xl" referrerPolicy="no-referrer" />`;
      executeCommand("insertHTML", imgHtml);
    } catch (err: any) {
      console.error("Inline image upload failed:", err);
      alert(`Upload failed: ${err.message || 'Check storage configuration'}`);
    } finally {
      setIsUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };
  
  // Format state trackers for highlighting active buttons
  const [activeFormats, setActiveFormats] = useState({
    bold: false,
    italic: false,
    underline: false,
    strikethrough: false,
    alignLeft: false,
    alignCenter: false,
    alignRight: false,
    alignJustify: false,
    ul: false,
    ol: false,
    h1: false,
    h2: false,
    h3: false,
    blockquote: false
  });

  const [showShortcutHelp, setShowShortcutHelp] = useState(false);

  // Initialize editor contents on load
  useEffect(() => {
    if (!editorRef.current) return;
    
    // Guard: Prevent overwriting current user input if already loaded and focused
    if (document.activeElement === editorRef.current) return;

    let targetHtml = "";
    if (value && (value.trim().startsWith("[") || value.trim().startsWith("{"))) {
      try {
        const blocks = JSON.parse(value);
        if (Array.isArray(blocks)) {
          targetHtml = richTextBlocksToHtml(blocks);
        }
      } catch (e) {
        console.warn("Failed to parse editor JSON. Falling back to raw:", e);
        targetHtml = markdownToHtml(value);
      }
    } else if (value) {
      targetHtml = markdownToHtml(value);
    }

    if (!targetHtml) {
      targetHtml = "<p><br></p>";
    }

    editorRef.current.innerHTML = sanitizeHtml(targetHtml);
  }, [value]);

  // Command Execution Wrapper
  const executeCommand = (command: string, value: string = "") => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    document.execCommand(command, false, value);
    handleEditorUpdate();
    checkActiveFormats();
  };

  // Convert editor HTML back into stringified structured JSON blocks for output
  const handleEditorUpdate = () => {
    if (!editorRef.current) return;
    const rawHtml = editorRef.current.innerHTML;
    const sanitized = sanitizeHtml(rawHtml);
    const blocks = htmlToRichTextBlocks(sanitized);
    onChange(JSON.stringify(blocks));
  };

  // Update button active/highlight states based on selection/caret location
  const checkActiveFormats = () => {
    if (typeof document === "undefined") return;
    
    let isHeading1 = false;
    let isHeading2 = false;
    let isHeading3 = false;
    let isBlockquote = false;

    try {
      const blockValue = document.queryCommandValue("formatBlock");
      isHeading1 = blockValue === "h1";
      isHeading2 = blockValue === "h2";
      isHeading3 = blockValue === "h3";
      isBlockquote = blockValue === "blockquote";
    } catch (err) {
      // safe fallback
    }

    setActiveFormats({
      bold: document.queryCommandState("bold"),
      italic: document.queryCommandState("italic"),
      underline: document.queryCommandState("underline"),
      strikethrough: document.queryCommandState("strikeThrough"),
      alignLeft: document.queryCommandState("justifyLeft"),
      alignCenter: document.queryCommandState("justifyCenter"),
      alignRight: document.queryCommandState("justifyRight"),
      alignJustify: document.queryCommandState("justifyFull"),
      ul: document.queryCommandState("insertUnorderedList"),
      ol: document.queryCommandState("insertOrderedList"),
      h1: isHeading1,
      h2: isHeading2,
      h3: isHeading3,
      blockquote: isBlockquote
    });

    // Sync font family & size select boxes
    try {
      const activeFont = document.queryCommandValue("fontName");
      if (activeFont) {
        const cleanFont = activeFont.replace(/['"]/g, '');
        const found = SYSTEM_FONTS.find(f => f.value.includes(cleanFont) || cleanFont.includes(f.label));
        if (found) {
          setFontFamily(found.value);
        }
      }
      
      const activeSize = document.queryCommandValue("fontSize");
      if (activeSize) {
        setFontSize(activeSize.toString());
      }
    } catch (e) {
      // safe fallback
    }
  };

  // Safe Paste Handling
  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const html = e.clipboardData.getData("text/html");
    if (html) {
      const clean = sanitizeHtml(html);
      document.execCommand("insertHTML", false, clean);
    } else {
      const text = e.clipboardData.getData("text/plain");
      document.execCommand("insertText", false, text);
    }
    handleEditorUpdate();
  };

  // Insert custom blocks
  const handleInsertLink = () => {
    const url = prompt("Enter link URL:", "https://");
    if (url) {
      executeCommand("createLink", url);
    }
  };

  const handleInsertImage = () => {
    const option = prompt("Insert Image Options:\nType 1 to Upload from your computer\nType 2 to Provide an Image URL", "1");
    if (option === "1") {
      fileInputRef.current?.click();
    } else if (option === "2") {
      const url = prompt("Enter Image URL:", "https://images.unsplash.com/");
      if (!url) return;
      const caption = prompt("Enter Image caption/alt text:", "Editorial snapshot");
      const imgHtml = `<img src="${url}" alt="${caption || ''}" class="my-6 max-h-[480px] object-cover rounded-md border border-white/5 shadow-xl" referrerPolicy="no-referrer" />`;
      executeCommand("insertHTML", imgHtml);
    }
  };

  const handleInsertCodeBlock = () => {
    const codeSample = prompt("Paste your code here:", "");
    if (!codeSample) return;
    const lang = prompt("Programming language (e.g., javascript, rust, css):", "javascript");
    const codeHtml = `<pre class="bg-[#111113] p-4 rounded text-xs font-mono text-accent overflow-x-auto border border-white/10 my-4"><code class="${lang || ''}">${codeSample}</code></pre>`;
    executeCommand("insertHTML", codeHtml);
  };

  // Watch keyboard actions
  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Check custom shortcuts
    if (e.ctrlKey || e.metaKey) {
      if (e.key === "b" || e.key === "B") {
        e.preventDefault();
        executeCommand("bold");
      }
      if (e.key === "i" || e.key === "I") {
        e.preventDefault();
        executeCommand("italic");
      }
      if (e.key === "u" || e.key === "U") {
        e.preventDefault();
        executeCommand("underline");
      }
    }
  };

  return (
    <div className="w-full flex flex-col border border-white/10 rounded-md bg-[#111113]/90 relative">
      
      {/* WORD-STYLE TOOLBAR */}
      <div className="sticky top-0 z-50 flex flex-wrap items-center gap-1 p-2 bg-[#141416] border-b border-white/10 rounded-t-md select-none">
        
        {/* Font Family Dropdown */}
        <div className="flex items-center gap-1 px-1.5 border-r border-white/10">
          <Type className="w-3.5 h-3.5 text-text-muted" />
          <select
            value={fontFamily}
            onChange={(e) => {
              setFontFamily(e.target.value);
              executeCommand("fontName", e.target.value);
            }}
            className="bg-transparent border-none text-xs text-text-primary focus:outline-none py-1 pl-1 pr-4 font-mono uppercase tracking-wider cursor-pointer"
            title="Font Family"
          >
            {SYSTEM_FONTS.map(font => (
              <option key={font.value} value={font.value} className="bg-[#111113] text-white">
                {font.label}
              </option>
            ))}
          </select>
        </div>

        {/* Font Size Selector */}
        <div className="flex items-center gap-1 px-1.5 border-r border-white/10">
          <span className="text-[10px] font-mono text-text-muted">SIZE</span>
          <select
            value={fontSize}
            onChange={(e) => {
              setFontSize(e.target.value);
              executeCommand("fontSize", e.target.value);
            }}
            className="bg-transparent border-none text-xs text-text-primary focus:outline-none py-1 pl-1 pr-4 font-mono cursor-pointer"
            title="Font Size"
          >
            {FONT_SIZES.map(sz => (
              <option key={sz.sizeValue} value={sz.sizeValue} className="bg-[#111113] text-white">
                {sz.label}
              </option>
            ))}
          </select>
        </div>

        {/* Basic Text Formats */}
        <div className="flex items-center gap-0.5 px-1 border-r border-white/10">
          <button
            type="button"
            onClick={() => executeCommand("bold")}
            className={`p-1.5 rounded hover:bg-white/10 transition-colors ${activeFormats.bold ? "bg-accent/20 text-accent font-bold" : "text-text-muted hover:text-white"}`}
            title="Bold (Ctrl+B)"
          >
            <Bold className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => executeCommand("italic")}
            className={`p-1.5 rounded hover:bg-white/10 transition-colors ${activeFormats.italic ? "bg-accent/20 text-accent" : "text-text-muted hover:text-white"}`}
            title="Italic (Ctrl+I)"
          >
            <Italic className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => executeCommand("underline")}
            className={`p-1.5 rounded hover:bg-white/10 transition-colors ${activeFormats.underline ? "bg-accent/20 text-accent" : "text-text-muted hover:text-white"}`}
            title="Underline (Ctrl+U)"
          >
            <Underline className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => executeCommand("strikeThrough")}
            className={`p-1.5 rounded hover:bg-white/10 transition-colors ${activeFormats.strikethrough ? "bg-accent/20 text-accent" : "text-text-muted hover:text-white"}`}
            title="Strikethrough"
          >
            <Strikethrough className="w-4 h-4" />
          </button>
        </div>

        {/* Structural Blocks */}
        <div className="flex items-center gap-0.5 px-1 border-r border-white/10">
          <button
            type="button"
            onClick={() => executeCommand("formatBlock", activeFormats.h1 ? "<p>" : "<h1>")}
            className={`p-1.5 rounded hover:bg-white/10 transition-colors ${activeFormats.h1 ? "bg-accent/20 text-accent" : "text-text-muted hover:text-white"}`}
            title="Heading 1"
          >
            <Heading1 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => executeCommand("formatBlock", activeFormats.h2 ? "<p>" : "<h2>")}
            className={`p-1.5 rounded hover:bg-white/10 transition-colors ${activeFormats.h2 ? "bg-accent/20 text-accent" : "text-text-muted hover:text-white"}`}
            title="Heading 2"
          >
            <Heading2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => executeCommand("formatBlock", activeFormats.h3 ? "<p>" : "<h3>")}
            className={`p-1.5 rounded hover:bg-white/10 transition-colors ${activeFormats.h3 ? "bg-accent/20 text-accent" : "text-text-muted hover:text-white"}`}
            title="Heading 3"
          >
            <Heading3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => executeCommand("formatBlock", activeFormats.blockquote ? "<p>" : "<blockquote>")}
            className={`p-1.5 rounded hover:bg-white/10 transition-colors ${activeFormats.blockquote ? "bg-accent/20 text-accent" : "text-text-muted hover:text-white"}`}
            title="Blockquote"
          >
            <Quote className="w-4 h-4" />
          </button>
        </div>

        {/* Alignment controls */}
        <div className="flex items-center gap-0.5 px-1 border-r border-white/10">
          <button
            type="button"
            onClick={() => executeCommand("justifyLeft")}
            className={`p-1.5 rounded hover:bg-white/10 transition-colors ${activeFormats.alignLeft ? "bg-accent/20 text-accent" : "text-text-muted hover:text-white"}`}
            title="Align Left"
          >
            <AlignLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => executeCommand("justifyCenter")}
            className={`p-1.5 rounded hover:bg-white/10 transition-colors ${activeFormats.alignCenter ? "bg-accent/20 text-accent" : "text-text-muted hover:text-white"}`}
            title="Align Center"
          >
            <AlignCenter className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => executeCommand("justifyRight")}
            className={`p-1.5 rounded hover:bg-white/10 transition-colors ${activeFormats.alignRight ? "bg-accent/20 text-accent" : "text-text-muted hover:text-white"}`}
            title="Align Right"
          >
            <AlignRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => executeCommand("justifyFull")}
            className={`p-1.5 rounded hover:bg-white/10 transition-colors ${activeFormats.alignJustify ? "bg-accent/20 text-accent" : "text-text-muted hover:text-white"}`}
            title="Justify Alignment"
          >
            <AlignJustify className="w-4 h-4" />
          </button>
        </div>

        {/* List items formatting */}
        <div className="flex items-center gap-0.5 px-1 border-r border-white/10">
          <button
            type="button"
            onClick={() => executeCommand("insertUnorderedList")}
            className={`p-1.5 rounded hover:bg-white/10 transition-colors ${activeFormats.ul ? "bg-accent/20 text-accent" : "text-text-muted hover:text-white"}`}
            title="Bulleted List"
          >
            <List className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => executeCommand("insertOrderedList")}
            className={`p-1.5 rounded hover:bg-white/10 transition-colors ${activeFormats.ol ? "bg-accent/20 text-accent" : "text-text-muted hover:text-white"}`}
            title="Numbered List"
          >
            <ListOrdered className="w-4 h-4" />
          </button>
        </div>

        {/* Inserts dropdown elements */}
        <div className="flex items-center gap-0.5 px-1 border-r border-white/10">
          <button
            type="button"
            onClick={handleInsertLink}
            className="p-1.5 rounded text-text-muted hover:text-white hover:bg-white/10 transition-colors"
            title="Insert Hyperlink"
          >
            <Link2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleInsertImage}
            className="p-1.5 rounded text-text-muted hover:text-white hover:bg-white/10 transition-colors"
            title="Insert Image"
          >
            <ImageIcon className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => executeCommand("insertHorizontalRule")}
            className="p-1.5 rounded text-text-muted hover:text-white hover:bg-white/10 transition-colors"
            title="Insert Horizontal Divider"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleInsertCodeBlock}
            className="p-1.5 rounded text-text-muted hover:text-white hover:bg-white/10 transition-colors"
            title="Insert Code Block"
          >
            <Code className="w-4 h-4" />
          </button>
        </div>

        {/* Undo Redo Operations */}
        <div className="flex items-center gap-0.5 px-1">
          <button
            type="button"
            onClick={() => executeCommand("undo")}
            className="p-1.5 rounded text-text-muted hover:text-white hover:bg-white/10 transition-colors"
            title="Undo (Ctrl+Z)"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => executeCommand("redo")}
            className="p-1.5 rounded text-text-muted hover:text-white hover:bg-white/10 transition-colors"
            title="Redo (Ctrl+Y)"
          >
            <Redo2 className="w-4 h-4" />
          </button>
        </div>

        {/* Helpful instructions button */}
        <div className="ml-auto flex items-center pr-1">
          <button
            type="button"
            onClick={() => setShowShortcutHelp(!showShortcutHelp)}
            className={`p-1.5 rounded transition-colors ${showShortcutHelp ? "text-accent bg-accent/10" : "text-text-muted hover:text-white"}`}
            title="Keyboard Shortcuts Guide"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>

      </div>

      {/* SHORTCUTS GUIDELINES POPUP overlay */}
      {showShortcutHelp && (
        <div className="absolute top-12 right-2 bg-[#141416] border border-white/10 rounded p-4 text-xs shadow-2xl z-50 text-text-muted w-72 leading-relaxed">
          <h6 className="font-bold text-white mb-2 uppercase tracking-widest font-mono text-[10px]">Shortcuts Reference</h6>
          <ul className="space-y-1.5 font-sans">
            <li className="flex justify-between border-b border-white/5 pb-1"><span className="font-mono text-white">Ctrl + B</span><span>Toggle Bold</span></li>
            <li className="flex justify-between border-b border-white/5 pb-1"><span className="font-mono text-white">Ctrl + I</span><span>Toggle Italic</span></li>
            <li className="flex justify-between border-b border-white/5 pb-1"><span className="font-mono text-white">Ctrl + U</span><span>Toggle Underline</span></li>
            <li className="flex justify-between border-b border-white/5 pb-1"><span className="font-mono text-white">Ctrl + Z</span><span>Undo Change</span></li>
            <li className="flex justify-between"><span className="font-mono text-white">Ctrl + Y</span><span>Redo Change</span></li>
          </ul>
        </div>
      )}

      {/* Hidden file input for inline uploads */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept="image/*" 
        className="hidden" 
      />

      {isUploadingImage && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 rounded-md">
          <div className="flex flex-col items-center gap-3 bg-[#141416] border border-white/10 p-6 rounded shadow-2xl">
            <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
            <span className="font-mono text-xs text-text-primary uppercase tracking-widest">Uploading media node to storage...</span>
          </div>
        </div>
      )}

      {/* RICH TEXT WRITING CANVAS */}
      <div 
        ref={editorRef}
        contentEditable
        onInput={handleEditorUpdate}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        onMouseUp={checkActiveFormats}
        onKeyUp={checkActiveFormats}
        className="rich-editor-canvas min-h-[420px] max-h-[700px] overflow-y-auto p-6 md:p-8 bg-[#0F0F10] focus:bg-[#111113] outline-none text-white text-base leading-relaxed rounded-b-md transition-all font-sans"
        style={{ fontFamily: fontFamily }}
        data-placeholder="Start drafting your article with full Microsoft Word-style tools..."
      />

      {/* STYLE OVERRIDES TO FORCE IMMACULATE VISUAL INTEGRATION */}
      <style>{`
        .rich-editor-canvas:empty:before {
          content: attr(data-placeholder);
          color: rgba(255, 255, 255, 0.3);
          pointer-events: none;
          display: block;
        }
        
        .rich-editor-canvas h1 {
          font-family: 'Syne', sans-serif !important;
          font-size: 2.25rem !important;
          font-weight: 900 !important;
          margin-top: 1.5rem !important;
          margin-bottom: 1rem !important;
          color: #FFF !important;
          line-height: 1.25 !important;
        }

        .rich-editor-canvas h2 {
          font-family: 'Syne', sans-serif !important;
          font-size: 1.75rem !important;
          font-weight: 800 !important;
          margin-top: 1.25rem !important;
          margin-bottom: 0.75rem !important;
          color: #FFF !important;
          line-height: 1.3 !important;
        }

        .rich-editor-canvas h3 {
          font-family: 'Syne', sans-serif !important;
          font-size: 1.35rem !important;
          font-weight: 700 !important;
          margin-top: 1rem !important;
          margin-bottom: 0.5rem !important;
          color: #FFF !important;
          line-height: 1.4 !important;
        }

        .rich-editor-canvas p {
          margin-bottom: 1.25rem !important;
          color: rgba(255, 255, 255, 0.75) !important;
        }

        .rich-editor-canvas blockquote {
          border-left: 4px solid #007AFF !important;
          padding-left: 1.25rem !important;
          margin: 1.5rem 0 !important;
          font-style: italic !important;
          color: rgba(255, 255, 255, 0.6) !important;
        }

        .rich-editor-canvas ul {
          list-style-type: disc !important;
          padding-left: 2rem !important;
          margin-bottom: 1.25rem !important;
          color: rgba(255, 255, 255, 0.75) !important;
        }

        .rich-editor-canvas ol {
          list-style-type: decimal !important;
          padding-left: 2rem !important;
          margin-bottom: 1.25rem !important;
          color: rgba(255, 255, 255, 0.75) !important;
        }

        .rich-editor-canvas li {
          margin-bottom: 0.25rem !important;
        }

        .rich-editor-canvas code {
          background-color: rgba(255, 255, 255, 0.1) !important;
          color: #007AFF !important;
          padding: 0.125rem 0.375rem !important;
          border-radius: 0.25rem !important;
          font-family: monospace !important;
          font-size: 0.875rem !important;
        }

        .rich-editor-canvas pre {
          background-color: #111113 !important;
          border: 1px solid rgba(255, 255, 255, 0.1) !important;
          padding: 1rem !important;
          border-radius: 0.375rem !important;
          overflow-x: auto !important;
          margin: 1.5rem 0 !important;
        }

        .rich-editor-canvas pre code {
          background-color: transparent !important;
          color: #007AFF !important;
          padding: 0 !important;
          border-radius: 0 !important;
        }

        .rich-editor-canvas a {
          color: #007AFF !important;
          text-decoration: underline !important;
        }

        .rich-editor-canvas a:hover {
          color: #0062CC !important;
        }

        .rich-editor-canvas img {
          display: block !important;
          margin: 1.5rem auto !important;
          max-width: 100% !important;
          border-radius: 0.375rem !important;
          border: 1px solid rgba(255, 255, 255, 0.1) !important;
        }

        .rich-editor-canvas hr {
          border: none !important;
          border-top: 1px solid rgba(255, 255, 255, 0.1) !important;
          margin: 2rem 0 !important;
        }
      `}</style>

    </div>
  );
}
