const fs = require("fs");
const path = require("path");
const { marked } = require("marked");

const SRC_DIR = __dirname;
const OUT_DIR = path.join(__dirname, "_site");

// Directories to skip
const SKIP_DIRS = new Set([".git", ".netlify", "node_modules", "_site"]);

function getAllMarkdownFiles(dir, fileList = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      getAllMarkdownFiles(fullPath, fileList);
    } else if (
      entry.isFile() &&
      entry.name.toLowerCase().endsWith(".md") &&
      entry.name.toLowerCase() !== "license"
    ) {
      fileList.push(fullPath);
    }
  }
  return fileList;
}

function getTitle(markdown) {
  const match = markdown.match(/^#\s+(.+)$/m);
  return match ? match[1].replace(/[*_`]/g, "") : "OpenRSP Documentation";
}

// Rewrite .md links to .html links in rendered HTML
function rewriteLinks(html) {
  return html.replace(/(<a\s[^>]*href="([^"]*))\.md(")/gi, (match, prefix, href, suffix) => {
    // Don't rewrite external links
    if (href.startsWith("http://") || href.startsWith("https://")) return match;
    return prefix + ".html" + suffix;
  });
}

function buildNav() {
  return `<nav>
  <a href="/index.html">Home</a>
  <a href="/CI/Readme.html">Certificate Issuer</a>
  <a href="/eUICC/Readme.html">eUICC</a>
  <a href="/LPA/Readme.html">LPA</a>
  <a href="/SM-DP+/Readme.html">SM-DP+</a>
  <a href="/SM-DS/Readme.html">SM-DS</a>
  <a href="/Interfaces/Readme.html">Interfaces</a>
  <a href="/Principles/Readme.html">Principles</a>
  <a href="/Profile%20Package/README.html">Profile Package</a>
  <a href="/Profile%20Policy/Readme.html">Profile Policy</a>
</nav>`;
}

function wrapHtml(title, bodyHtml) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} - OpenRSP</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, sans-serif;
      line-height: 1.7;
      color: #1a1a2e;
      background: #f8f9fa;
    }
    nav {
      background: #1a1a2e;
      padding: 1rem 2rem;
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem 1.5rem;
      align-items: center;
    }
    nav a {
      color: #e0e0e0;
      text-decoration: none;
      font-size: 0.9rem;
      padding: 0.25rem 0;
    }
    nav a:first-child {
      font-weight: bold;
      color: #fff;
      margin-right: 1rem;
    }
    nav a:hover { color: #fff; text-decoration: underline; }
    .content {
      max-width: 900px;
      margin: 2rem auto;
      padding: 2rem;
      background: #fff;
      border-radius: 8px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.08);
    }
    h1 { font-size: 2rem; margin: 1.5rem 0 1rem; border-bottom: 2px solid #e9ecef; padding-bottom: 0.5rem; }
    h2 { font-size: 1.5rem; margin: 1.5rem 0 0.75rem; }
    h3 { font-size: 1.25rem; margin: 1.25rem 0 0.5rem; }
    h4 { font-size: 1.1rem; margin: 1rem 0 0.5rem; }
    h5 { font-size: 1rem; margin: 1rem 0 0.5rem; font-style: italic; }
    p { margin: 0.75rem 0; }
    a { color: #2563eb; }
    a:hover { text-decoration: underline; }
    blockquote {
      border-left: 4px solid #2563eb;
      padding: 0.75rem 1rem;
      margin: 1rem 0;
      background: #f0f4ff;
      border-radius: 0 4px 4px 0;
    }
    blockquote p { margin: 0.4rem 0; }
    code {
      background: #f1f3f5;
      padding: 0.15rem 0.4rem;
      border-radius: 3px;
      font-size: 0.9em;
    }
    pre {
      background: #1a1a2e;
      color: #e0e0e0;
      padding: 1rem;
      border-radius: 6px;
      overflow-x: auto;
      margin: 1rem 0;
    }
    pre code { background: none; padding: 0; color: inherit; }
    img { max-width: 100%; height: auto; margin: 1rem 0; border-radius: 4px; }
    ul, ol { margin: 0.75rem 0; padding-left: 2rem; }
    li { margin: 0.3rem 0; }
    table {
      border-collapse: collapse;
      width: 100%;
      margin: 1rem 0;
    }
    th, td {
      border: 1px solid #dee2e6;
      padding: 0.5rem 0.75rem;
      text-align: left;
    }
    th { background: #f1f3f5; font-weight: 600; }
    hr { border: none; border-top: 1px solid #e9ecef; margin: 2rem 0; }
    .markdown-alert {
      padding: 0.75rem 1rem;
      margin: 1rem 0;
      border-radius: 4px;
      border-left: 4px solid #2563eb;
      background: #f0f4ff;
    }
    @media (max-width: 768px) {
      .content { margin: 1rem; padding: 1rem; }
      nav { padding: 0.75rem 1rem; }
    }
  </style>
</head>
<body>
  ${buildNav()}
  <div class="content">
    ${bodyHtml}
  </div>
</body>
</html>`;
}

function copyAssets(srcDir, outDir) {
  if (!fs.existsSync(srcDir)) return;
  const entries = fs.readdirSync(srcDir, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(outDir, entry.name);
    if (entry.isDirectory()) {
      fs.mkdirSync(destPath, { recursive: true });
      copyAssets(srcPath, destPath);
    } else if (entry.isFile() && !entry.name.toLowerCase().endsWith(".md")) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

// Main build
function build() {
  // Clean output
  if (fs.existsSync(OUT_DIR)) {
    fs.rmSync(OUT_DIR, { recursive: true });
  }
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const mdFiles = getAllMarkdownFiles(SRC_DIR);
  console.log(`Found ${mdFiles.length} markdown files`);

  for (const mdFile of mdFiles) {
    const relPath = path.relative(SRC_DIR, mdFile);
    const markdown = fs.readFileSync(mdFile, "utf-8");
    const title = getTitle(markdown);

    let html = marked(markdown);
    html = rewriteLinks(html);

    const outFileName = relPath.replace(/\.md$/i, ".html");
    const outPath = path.join(OUT_DIR, outFileName);

    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, wrapHtml(title, html));
    console.log(`  ${relPath} -> ${outFileName}`);
  }

  // Handle README.md -> index.html for root
  const rootReadme = path.join(SRC_DIR, "README.md");
  if (fs.existsSync(rootReadme)) {
    const markdown = fs.readFileSync(rootReadme, "utf-8");
    const title = getTitle(markdown);
    let html = marked(markdown);
    html = rewriteLinks(html);
    fs.writeFileSync(path.join(OUT_DIR, "index.html"), wrapHtml(title, html));
    console.log("  README.md -> index.html (homepage)");
  }

  // Copy non-markdown assets (images, etc.)
  const assetsSrc = path.join(SRC_DIR, "assets");
  const assetsDest = path.join(OUT_DIR, "assets");
  if (fs.existsSync(assetsSrc)) {
    fs.mkdirSync(assetsDest, { recursive: true });
    copyAssets(assetsSrc, assetsDest);
    console.log("  Copied assets/");
  }

  console.log(`\nBuild complete! Output in ${OUT_DIR}`);
}

build();
