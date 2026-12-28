import fs from 'node:fs';
import path from 'node:path';

const SITE_URL = 'https://teja-ramidi-portfolio.pages.dev';
const DIST_DIR = path.resolve(process.cwd(), 'dist');
const BASE_HTML_PATH = path.join(DIST_DIR, 'index.html');

const ROUTES = [
  {
    routePath: '/',
    filePath: 'index.html',
    title: 'Teja Ramidi | AI & Machine Learning Portfolio',
    description:
      "Explore Teja Ramidi's AI engineering portfolio, featuring machine learning, generative AI, intelligent agents, deep learning projects and an interactive 3D AI Lab.",
    breadcrumbName: 'Home',
    bodyHtml: `
      <main style="max-width:960px;margin:0 auto;padding:48px 24px;color:#F2FFF3;font-family:Inter,system-ui,sans-serif">
        <header>
          <p style="color:#D4AF64;font-size:12px;letter-spacing:0.2em;text-transform:uppercase">Teja Ramidi · Warangal, India</p>
          <h1>Teja Ramidi — AI &amp; Machine Learning Portfolio</h1>
          <p>B.Tech in Computer Science and Engineering (Artificial Intelligence) at Amrita Vishwa Vidyapeetham. Explore the Classic Portfolio or the Interactive 3D AI Lab.</p>
        </header>
        <nav aria-label="Portfolio sections" style="margin:24px 0;display:flex;gap:16px;flex-wrap:wrap">
          <a href="/classic">Classic Portfolio</a>
          <a href="/classic/about">About &amp; Education</a>
          <a href="/classic/skills">Technical Skills</a>
          <a href="/classic/projects">Featured Projects</a>
          <a href="/classic/connect">Contact</a>
          <a href="/lab">Interactive 3D AI Lab</a>
        </nav>
        <section>
          <h2>Featured AI Engineering Work</h2>
          <ul>
            <li><a href="/classic/projects">EchoMind</a> — Multilingual emotion-aware journaling and pgvector RAG wellness system.</li>
            <li><a href="/classic/projects">PhysioGraph</a> — Explainable spatio-temporal graph neural networks (GAT + Causal TCN) for early ICU deterioration modeling.</li>
            <li><a href="/classic/projects">Sign Language Translation</a> — ResNet-18 transfer learning and gated residual adaptation for hand gesture recognition.</li>
            <li><a href="/classic/projects">TrustCheck AI</a> — Multimodal factual claim verification and synthetic media screening platform.</li>
            <li><a href="/classic/projects">StratDeck</a> — Profile-aware dynamic difficulty adjustment using Masked Self-Play PPO.</li>
          </ul>
        </section>
        <footer>
          <a href="https://github.com/Tejaramidi0118">GitHub</a> ·
          <a href="https://www.linkedin.com/in/tejaramidi1234/">LinkedIn</a> ·
          <a href="https://leetcode.com/u/teja_r/">LeetCode</a>
        </footer>
      </main>`,
  },
  {
    routePath: '/classic',
    filePath: 'classic/index.html',
    title: 'Teja Ramidi | AI Engineer & Machine Learning Portfolio',
    description:
      'Classic portfolio of Teja Ramidi (Ramidi Teja), B.Tech AI student at Amrita Vishwa Vidyapeetham building machine learning, generative AI, and software engineering systems.',
    breadcrumbName: 'Classic Portfolio',
    bodyHtml: `
      <main style="max-width:960px;margin:0 auto;padding:48px 24px;color:#F2FFF3;font-family:Inter,system-ui,sans-serif">
        <h1>Teja Ramidi</h1>
        <p>AI Engineer, Machine Learning Engineer, Generative AI Developer &amp; Software Developer.</p>
        <p>Building intelligent systems connecting machine learning, data, and software engineering.</p>
        <nav aria-label="Classic navigation">
          <a href="/classic/projects">Explore Projects</a> ·
          <a href="/classic/about">About Teja</a> ·
          <a href="/classic/skills">Technical Skills</a> ·
          <a href="/classic/connect">Connect</a> ·
          <a href="/lab">Enter 3D AI Lab</a>
        </nav>
      </main>`,
  },
  {
    routePath: '/classic/about',
    filePath: 'classic/about/index.html',
    title: 'About Teja Ramidi | Education, Journey & AI Engineering',
    description:
      'Academic journey of Teja Ramidi from Warangal to Amrita Vishwa Vidyapeetham (B.Tech Artificial Intelligence), open-source GitHub activity, and technical progression.',
    breadcrumbName: 'About',
    bodyHtml: `
      <main style="max-width:960px;margin:0 auto;padding:48px 24px;color:#F2FFF3;font-family:Inter,system-ui,sans-serif">
        <h1>About Teja Ramidi — Behind the Intelligence</h1>
        <section>
          <h2>Education</h2>
          <ul>
            <li>Amrita Vishwa Vidyapeetham, Amritapuri — Bachelor's in Artificial Intelligence</li>
            <li>Resonance Junior College, Warangal — Higher Secondary Education</li>
            <li>St. Peter's Central Public School, Warangal — Secondary School</li>
          </ul>
        </section>
        <nav aria-label="Classic navigation">
          <a href="/classic">Home</a> · <a href="/classic/projects">Projects</a> · <a href="/classic/skills">Skills</a> · <a href="/classic/connect">Contact</a>
        </nav>
      </main>`,
  },
  {
    routePath: '/classic/skills',
    filePath: 'classic/skills/index.html',
    title: 'Technical Skills | Teja Ramidi — PyTorch, LLMs & Full-Stack AI',
    description:
      'Technical stack of Teja Ramidi spanning PyTorch, PyTorch Geometric, LangChain, FastAPI, React, TypeScript, PostgreSQL, pgvector, and reinforcement learning.',
    breadcrumbName: 'Skills',
    bodyHtml: `
      <main style="max-width:960px;margin:0 auto;padding:48px 24px;color:#F2FFF3;font-family:Inter,system-ui,sans-serif">
        <h1>Technical Skills — Teja Ramidi</h1>
        <p>Applied skills across PyTorch, PyTorch Geometric, Transformers, LangChain, RAG, FastAPI, React, TypeScript, PostgreSQL, pgvector, PySpark, and MaskablePPO.</p>
        <nav aria-label="Classic navigation">
          <a href="/classic">Home</a> · <a href="/classic/projects">Projects</a> · <a href="/classic/about">About</a> · <a href="/classic/connect">Contact</a>
        </nav>
      </main>`,
  },
  {
    routePath: '/classic/projects',
    filePath: 'classic/projects/index.html',
    title: 'Projects | Teja Ramidi — EchoMind, PhysioGraph, TrustCheck AI & StratDeck',
    description:
      'Featured AI and software engineering projects by Teja Ramidi including EchoMind, PhysioGraph ICU deterioration prediction, Sign Language recognition, TrustCheck AI, StratDeck, and LifeOS.',
    breadcrumbName: 'Projects',
    bodyHtml: `
      <main style="max-width:960px;margin:0 auto;padding:48px 24px;color:#F2FFF3;font-family:Inter,system-ui,sans-serif">
        <h1>Featured AI &amp; Engineering Projects by Teja Ramidi</h1>
        <ul>
          <li><h2>EchoMind</h2><p>Multilingual NLP, speech emotion analysis, and 3-source Supabase pgvector RAG wellness journaling.</p></li>
          <li><h2>PhysioGraph</h2><p>Explainable spatio-temporal graph neural network (GAT + Causal TCN) for early ICU deterioration modeling on MIMIC-IV.</p></li>
          <li><h2>Sign Language Translation</h2><p>Computer vision hand gesture recognition using ResNet-18, gated residual adaptation, MediaPipe, and Grad-CAM.</p></li>
          <li><h2>TrustCheck AI</h2><p>Multimodal factual claim verification and synthetic media screening with FastAPI, React, Groq, Gemini, Frontier, and GPTTrace.</p></li>
          <li><h2>StratDeck</h2><p>Profile-aware dynamic difficulty adjustment using Masked Self-Play PPO and grounded XAI.</p></li>
          <li><h2>Drone Delivery System</h2><p>Real-time multi-stop route planning around restricted airspace polygons using Flask, React, Leaflet, and GeoPandas.</p></li>
          <li><h2>Urban Heat Island Detection</h2><p>25-year NASA MODIS satellite temperature analysis and forecasting with PySpark and Spark MLlib.</p></li>
          <li><h2>LifeOS</h2><p>Agentic personal productivity and planning system integrating local Ollama inference and semantic retrieval.</p></li>
        </ul>
      </main>`,
  },
  {
    routePath: '/classic/connect',
    filePath: 'classic/connect/index.html',
    title: 'Contact Teja Ramidi | GitHub, LinkedIn, LeetCode & Email',
    description:
      'Connect with Teja Ramidi via GitHub (@Tejaramidi0118), LinkedIn, LeetCode, or email for AI engineering, machine learning, and software development opportunities.',
    breadcrumbName: 'Connect',
    bodyHtml: `
      <main style="max-width:960px;margin:0 auto;padding:48px 24px;color:#F2FFF3;font-family:Inter,system-ui,sans-serif">
        <h1>Contact Teja Ramidi</h1>
        <ul>
          <li><a href="https://github.com/Tejaramidi0118">GitHub (@Tejaramidi0118)</a></li>
          <li><a href="https://www.linkedin.com/in/tejaramidi1234/">LinkedIn</a></li>
          <li><a href="https://leetcode.com/u/teja_r/">LeetCode</a></li>
          <li>Email: teja.ramidi3006@gmail.com</li>
        </ul>
      </main>`,
  },
  {
    routePath: '/lab',
    filePath: 'lab/index.html',
    title: "Teja's AI Lab | Interactive 3D AI Research Campus by Teja Ramidi",
    description:
      "Explore Teja Ramidi's interactive 3D AI Research Campus in Three.js with the NEXUS hover robot, 10 specialized AI labs, A* navigation, and project demonstrations.",
    breadcrumbName: 'AI Lab',
    bodyHtml: `
      <main style="max-width:960px;margin:0 auto;padding:48px 24px;color:#F2FFF3;font-family:Inter,system-ui,sans-serif">
        <h1>Teja's Interactive 3D AI Lab</h1>
        <p>An interactive 3D AI research campus built with Three.js and React Three Fiber where visitors pilot the NEXUS hover robot across 10 specialized laboratories covering NLP (EchoMind), Verification (TrustCheck AI), Computer Vision (Sign Language), Healthcare AI (PhysioGraph), Reinforcement Learning (StratDeck), Agentic AI (LifeOS), Robotics &amp; Drone Delivery, and MLOps.</p>
        <nav aria-label="Fallback navigation">
          <a href="/classic">Switch to Classic Portfolio</a> · <a href="/classic/projects">Browse All Projects</a>
        </nav>
      </main>`,
  },
];

function escapeAttr(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function buildRouteHtml(baseHtml, route) {
  const canonicalUrl = `${SITE_URL}${route.routePath === '/' ? '/' : route.routePath}`;
  const breadcrumbJsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement:
      route.routePath === '/'
        ? [{ '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` }]
        : [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
            {
              '@type': 'ListItem',
              position: 2,
              name: route.breadcrumbName,
              item: canonicalUrl,
            },
          ],
  });

  let html = baseHtml;
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeAttr(route.title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escapeAttr(route.description)}" />`,
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
    `<link rel="canonical" href="${canonicalUrl}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:url" content="${canonicalUrl}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:title" content="${escapeAttr(route.title)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:description" content="${escapeAttr(route.description)}" />`,
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:title" content="${escapeAttr(route.title)}" />`,
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:description" content="${escapeAttr(route.description)}" />`,
  );
  html = html.replace(
    '</head>',
    `  <script id="route-jsonld" type="application/ld+json">${breadcrumbJsonLd}</script>\n  </head>`,
  );
  html = html.replace('<div id="root"></div>', `<div id="root">${route.bodyHtml}\n    </div>`);
  return html;
}

const baseHtml = fs.readFileSync(BASE_HTML_PATH, 'utf8');
for (const route of ROUTES) {
  const outPath = path.join(DIST_DIR, route.filePath);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, buildRouteHtml(baseHtml, route), 'utf8');
}
console.log(`Prerendered SEO HTML for ${ROUTES.length} routes into dist/.`);
