import type { NodeGuidance } from '../types/lineage';

/**
 * Architectural decision guidance for every node in `ARCH_NODES`.
 * Covers necessity, when it's needed / skippable, direct alternatives,
 * what the industry currently follows, and column-based comparison tables
 * for nodes where teams choose among multiple options.
 */
export const NODE_GUIDANCE: Record<string, NodeGuidance> = {
  // ── LEVEL 0: Root ──────────────────────────────────────────────────────────
  user: {
    necessity: 'required',
    whenNeeded: 'Always—unless you are building a headless backend/API consumed purely by machines or cron jobs.',
    alternatives: ['Headless CLI clients', 'IoT / embedded sensors', 'Webhook / M2M API consumers'],
    industryTrends: 'Mobile-first and multi-device responsiveness are baseline expectations; PWAs and cross-platform apps reduce client maintenance.',
  },
  ui: {
    necessity: 'required',
    whenNeeded: 'Needed for any user-facing web or mobile product.',
    skipWhen: 'Internal data pipelines, webhooks, or pure B2B API products (API docs/portal only).',
    alternatives: ['Server-rendered HTML (HTMX/Rails/Django)', 'No-code / low-code builders', 'CLI / Slack-bot interfaces'],
    industryTrends: 'Teams default to React/Next.js for web and React Native, Flutter, or SwiftUI/Compose for mobile, converging on shared design systems.',
    optionsTable: {
      title: 'UI Delivery Approaches',
      columns: ['SSR Web', 'SPA (CSR)', 'Native Mobile', 'Cross-Platform'],
      rows: [
        { criterion: 'Delivery', values: ['HTML from server', 'JS bundle via CDN', 'App Store / Play', 'App Store / Play'] },
        { criterion: 'Best For', values: ['SEO, SaaS, e-comm', 'Heavy dashboards', 'Max perf & OS APIs', 'Fast dual-OS ship'] },
        { criterion: 'Offline / HW', values: ['Limited (PWA)', 'Limited (PWA)', 'Full access', 'Very strong'] },
        { criterion: 'Team Cost', values: ['Low–Med (1 team)', 'Low–Med (1 team)', 'High (2 teams)', 'Medium (1 team)'] },
        { criterion: 'Examples', values: ['Next.js, Nuxt, Rails', 'Vite + React/Vue', 'SwiftUI, Compose', 'RN, Flutter, KMP'] },
      ],
    },
  },
  edge: {
    necessity: 'required',
    whenNeeded: 'Always needed for internet-facing apps to handle DNS, TLS/HTTPS, and traffic routing.',
    skipWhen: 'Tiny localhost tools or air-gapped intranet scripts without HTTPS/scaling needs.',
    alternatives: ['Cloud PaaS managed edge (Vercel/Fly/Render)', 'Single reverse proxy (Caddy/Nginx)'],
    industryTrends: 'Most teams offload DNS + CDN + WAF + TLS to Cloudflare, Fastly, or CloudFront instead of self-managing edge servers.',
  },
  middleware: {
    necessity: 'recommended',
    whenNeeded: 'Essential once you have auth, multiple backend services, rate limits, or public APIs.',
    skipWhen: 'Very small single-service MVPs where routing/auth live directly in the web framework.',
    alternatives: ['Framework-embedded middleware (Express/FastAPI/Spring)', 'Reverse-proxy plugins (Envoy/Traefik)'],
    industryTrends: 'BFF (Backend-for-Frontend) and managed API gateways are standard for mobile + web apps sharing microservices.',
  },
  app_server: {
    necessity: 'required',
    whenNeeded: 'Needed for any custom business logic, secret API keys, payments, or protected data writes.',
    skipWhen: 'Purely static sites or thin CRUD apps backed directly by BaaS (Supabase/Firebase) with row-level security.',
    alternatives: ['Serverless Functions (Lambda/Cloud Functions)', 'BaaS (Supabase, Firebase, Convex)', 'Edge Workers'],
    industryTrends: 'Modular monoliths and serverless containers (Cloud Run, ECS Fargate) dominate early-to-mid scale over premature microservices.',
  },
  database: {
    necessity: 'required',
    whenNeeded: 'Needed whenever your app saves users, content, transactions, or state across sessions.',
    skipWhen: 'Stateless calculators, converters, or read-only static marketing sites.',
    alternatives: ['Flat files / Git CMS', 'Managed BaaS DBs (Firestore/Supabase)', 'Browser-only localStorage/IndexedDB'],
    industryTrends: 'PostgreSQL is the overwhelming industry default, extended with pgvector, JSONB, and Redis only as traffic demands.',
    optionsTable: {
      title: 'Database Families Compared',
      columns: ['Relational (SQL)', 'Document', 'Key-Value / Wide', 'Graph DB'],
      rows: [
        { criterion: 'Schema', values: ['Strict tables + FKs', 'Flexible JSON/BSON', 'Key / partition key', 'Nodes + edges'] },
        { criterion: 'Best For', values: ['Orders, auth, ERP', 'Catalogs, CMS, apps', 'Huge scale, sessions', 'Social, fraud, ACL'] },
        { criterion: 'Joins / ACID', values: ['Full ACID + joins', 'Single-doc typical', 'Limited / tuned', 'Fast traversals'] },
        { criterion: 'Scale Model', values: ['Vertical + replicas', 'Horizontal sharding', 'Linear horizontal', 'Usually vertical'] },
        { criterion: 'Top Picks', values: ['Postgres, MySQL', 'MongoDB, Firestore', 'DynamoDB, Cassandra', 'Neo4j, Neptune'] },
      ],
    },
  },
  async: {
    necessity: 'optional',
    whenNeeded: 'Needed when slow jobs (emails, video encoding, webhooks, billing, AI tasks) would block user requests.',
    skipWhen: 'Simple MVPs with low traffic where fast inline work or cron scripts suffice.',
    alternatives: ['In-process background tasks (FastAPI BackgroundTasks)', 'Simple DB-backed job table', 'Managed cron jobs'],
    industryTrends: 'Teams start with managed queues (SQS, Pub/Sub, BullMQ/Redis) and adopt Kafka/Temporal only for high-volume event streaming or complex workflows.',
  },
  infra: {
    necessity: 'required',
    whenNeeded: 'Always exists underneath—even serverless apps run on cloud OS kernels, CI/CD, and logging.',
    skipWhen: 'You can skip managing it directly by choosing PaaS/serverless (Vercel, Cloud Run, Render).',
    alternatives: ['Managed PaaS (Vercel, Railway, Heroku)', 'Serverless platforms', 'Self-hosted VPS (Hetzner/DigitalOcean)'],
    industryTrends: 'Platform engineering favors managed cloud containers + Terraform/IaC + OpenTelemetry rather than raw self-managed VMs.',
  },

  // ── LEVEL 1: ui ────────────────────────────────────────────────────────────
  ui_build: {
    necessity: 'recommended',
    whenNeeded: 'Needed when authoring TypeScript, JSX, Sass, Tailwind, or native mobile apps requiring compilation.',
    skipWhen: 'Simple vanilla HTML/CSS/JS pages or no-build CDN scripts.',
    alternatives: ['Zero-build ESM / Import Maps', 'Deno / Bun built-in bundler', 'HTMX server templates'],
    industryTrends: 'Rust/Go-powered toolchains (Vite + Rolldown/Oxc, Turbopack, esbuild, SWC) have largely replaced Webpack for new projects.',
    optionsTable: {
      title: 'Web Build Tools & Bundlers',
      columns: ['Vite', 'Turbopack', 'esbuild', 'Webpack'],
      rows: [
        { criterion: 'Written In', values: ['JS + esbuild/Rolldown', 'Rust', 'Go', 'JavaScript'] },
        { criterion: 'Dev Startup', values: ['Instant (native ESM)', 'Very fast', 'Blazing fast', 'Slow on large apps'] },
        { criterion: 'Ecosystem', values: ['React/Vue/Svelte', 'Next.js first-class', 'Lib & custom builds', 'Huge legacy plugin base'] },
        { criterion: 'Industry Status', values: ['Default SPA choice', 'Next.js default', 'Core infra engine', 'Maintenance / legacy'] },
      ],
    },
  },
  ui_assets: {
    necessity: 'required',
    whenNeeded: 'Every visual app serves or bundles CSS, scripts, images, icons, or fonts.',
    alternatives: ['Inlined critical CSS/SVG', 'Externally hosted media CDNs (Cloudinary/Imgix)'],
    industryTrends: 'Content-hashed immutable assets served with Brotli compression plus AVIF/WebP images and WOFF2 subset fonts.',
  },
  ui_webserver: {
    necessity: 'recommended',
    whenNeeded: 'Needed on self-hosted VMs/containers to serve static assets, terminate TLS, and reverse-proxy apps.',
    skipWhen: 'Deploying purely on Vercel, Netlify, Cloudflare Pages, or behind managed Cloud Load Balancers + CDN.',
    alternatives: ['Managed Cloud Edge (CloudFront/Cloudflare)', 'Ingress Controllers (Traefik/Envoy)', 'App server built-in static serving'],
    industryTrends: 'Nginx remains dominant for self-hosted reverse proxies; Caddy/Traefik grow for auto-HTTPS; managed edge platforms absorb greenfield web apps.',
    optionsTable: {
      title: 'Web Server Options',
      columns: ['Apache', 'Nginx', 'Caddy', 'Managed Edge'],
      rows: [
        { criterion: 'Architecture', values: ['MPM (proc/thread/event)', 'Async event loop', 'Go goroutines', 'Global serverless PoPs'] },
        { criterion: 'Auto HTTPS', values: ['Via Certbot/mod_ssl', 'Via Certbot/ACME', 'Built-in by default', 'Fully managed'] },
        { criterion: 'Best For', values: ['PHP, .htaccess, legacy', 'High scale & proxy', 'Simple self-hosting', 'Zero-ops global apps'] },
        { criterion: 'Memory / Concurrency', values: ['Higher (tuned OK)', 'Very low / huge', 'Low / high', 'Auto-scaled'] },
        { criterion: 'Examples', values: ['httpd 2.4', 'Nginx / OpenResty', 'Caddy 2', 'Cloudflare, Vercel'] },
      ],
    },
  },
  ui_web: {
    necessity: 'recommended',
    whenNeeded: 'Needed if users access your app through desktop or mobile web browsers.',
    skipWhen: 'Mobile-only apps (e.g., camera/AR/wearable apps) with only a static marketing site.',
    alternatives: ['Native mobile apps', 'Desktop apps (Electron/Tauri)', 'Embeddable widgets'],
    industryTrends: 'Hybrid SSR + streaming meta-frameworks (Next.js, Nuxt, SvelteKit, Astro) lead for consumer web; SPAs stay strong for internal SaaS dashboards.',
    optionsTable: {
      title: 'Web Rendering Models',
      columns: ['SPA (CSR)', 'SSR / Hybrid', 'SSG (Static)', 'PWA'],
      rows: [
        { criterion: 'Initial HTML', values: ['Empty shell', 'Rendered per req', 'Pre-built at deploy', 'Cached via SW'] },
        { criterion: 'SEO', values: ['Weaker / slower', 'Excellent', 'Excellent', 'Depends on host'] },
        { criterion: 'Dynamic Data', values: ['API calls in browser', 'Server + client mix', 'Build-time / ISR', 'Offline + sync'] },
        { criterion: 'Best For', values: ['Dashboards, editors', 'E-comm, feeds, SaaS', 'Docs, blogs, landing', 'Installable web app'] },
      ],
    },
  },
  ui_mobile: {
    necessity: 'optional',
    whenNeeded: 'Needed when users expect home-screen install, offline reliability, push alerts, biometrics, or deep device APIs.',
    skipWhen: 'Responsive web/PWA already solves your workflow (e.g., B2B admin panels, content sites).',
    alternatives: ['Responsive Web App', 'Installable PWA', 'WebView wrapper (Capacitor)'],
    industryTrends: 'Startups favor React Native or Flutter to ship both OSes fast; high-craft or hardware-heavy consumer apps pick SwiftUI + Jetpack Compose.',
    optionsTable: {
      title: 'Mobile App Stack Options',
      columns: ['iOS Native', 'Android Native', 'React Native', 'Flutter'],
      rows: [
        { criterion: 'Language', values: ['Swift', 'Kotlin', 'TypeScript / JS', 'Dart'] },
        { criterion: 'UI Rendering', values: ['SwiftUI / UIKit', 'Jetpack Compose', 'Native OS views (JSI)', 'Own GPU (Impeller)'] },
        { criterion: 'Code Share', values: ['Apple only', 'Android only', 'iOS + Android (+web)', 'iOS + Android + web'] },
        { criterion: 'Best For', values: ['Best Apple polish', 'Best Android integration', 'Web/React teams', 'Uniform pixel-perfect UI'] },
        { criterion: 'Perf Ceiling', values: ['Maximum', 'Maximum', 'Very high (New Arch)', 'Very high (AOT)'] },
      ],
    },
  },
  ui_state: {
    necessity: 'recommended',
    whenNeeded: 'Needed once client apps fetch, cache, paginate, or mutate remote API data across multiple screens.',
    skipWhen: 'Static pages or simple server-rendered forms submitting directly to backend routes.',
    alternatives: ['Server-rendered state (Next.js Server Components/HTMX)', 'Built-in React Context + fetch'],
    industryTrends: 'Industry shifted sharply from storing API data inside Redux toward dedicated server-state caches (TanStack Query, RTK Query, Apollo) plus tiny client stores (Zustand).',
    optionsTable: {
      title: 'Client State & Data Tools',
      columns: ['TanStack Query', 'Zustand', 'Redux Toolkit', 'Apollo Client'],
      rows: [
        { criterion: 'Primary Job', values: ['Server/API cache', 'Global UI state', 'Complex app state', 'GraphQL cache'] },
        { criterion: 'Boilerplate', values: ['Very low', 'Minimal', 'Medium', 'Medium'] },
        { criterion: 'Best For', values: ['REST/fetch caching', 'Modals, prefs, draft', 'Huge teams / strict', 'GraphQL APIs'] },
        { criterion: 'Industry Share', values: ['De facto standard', 'Fast-growing pick', 'Enterprise staple', 'Standard for GQL'] },
      ],
    },
  },

  // ── LEVEL 2: ui_webserver ──────────────────────────────────────────────────
  ws_apache: {
    necessity: 'optional',
    whenNeeded: 'Great when running PHP/WordPress/Drupal legacy stacks or needing dynamic per-directory `.htaccess` configs.',
    skipWhen: 'Greenfield Node/Go/Python/React apps—Nginx, Caddy, or managed cloud edges are simpler and leaner.',
    alternatives: ['Nginx', 'Caddy', 'LiteSpeed / OpenLiteSpeed', 'Managed Cloud Edge'],
    industryTrends: 'Still powers massive legacy/CMS footprints, though Nginx and cloud-native proxies (Envoy/Traefik/Caddy) dominate new architectures.',
  },
  ws_nginx: {
    necessity: 'recommended',
    whenNeeded: 'Top choice on VMs/containers for reverse proxying, serving static assets, TLS termination, and rate limiting.',
    skipWhen: 'Running purely serverless or managed PaaS where ingress/TLS are already automated.',
    alternatives: ['Caddy', 'HAProxy', 'Envoy Proxy', 'Traefik', 'Apache'],
    industryTrends: 'Industry standard self-hosted reverse proxy; Envoy and Traefik gain share inside Kubernetes service meshes and Ingress controllers.',
  },
  ws_caddy: {
    necessity: 'optional',
    whenNeeded: 'Caddy shines for fast zero-config auto-HTTPS self-hosting; IIS fits Windows Server/.NET enterprise estates.',
    skipWhen: 'Linux container teams already standardized on Nginx, Envoy, or cloud ALB/Ingress.',
    alternatives: ['Nginx', 'Traefik', 'Apache', 'Cloud Load Balancer'],
    industryTrends: 'Caddy is wildly popular for solo/startup VPS deploys (Docker + Coolify/Kamal); IIS gradually declines as .NET moves to Linux/Kestrel.',
  },
  ws_cgi: {
    necessity: 'recommended',
    whenNeeded: 'Needed whenever a public web server forwards dynamic routes to Python, PHP, Ruby, or Node/Java processes.',
    skipWhen: 'Serving purely static assets or exposing Go/Rust/Kestrel directly behind a cloud L7 load balancer.',
    alternatives: ['Direct L7 Load Balancer → App', 'Embedded runtime modules (mod_php — legacy)'],
    industryTrends: 'Plain HTTP reverse proxying over localhost/VPC or Unix sockets has largely unified behind Nginx/Envoy; ASGI grows for async Python.',
  },

  // ── LEVEL 3: ws_apache ─────────────────────────────────────────────────────
  ap_config: {
    necessity: 'required',
    whenNeeded: 'Required if you deploy Apache—defines domains, routes, MIME types, and security rules.',
    skipWhen: 'Using Nginx (`nginx.conf`), Caddy (`Caddyfile`), or managed serverless platforms.',
    alternatives: ['nginx.conf', 'Caddyfile', 'Kubernetes Ingress YAML'],
    industryTrends: 'Production Apache setups disable `.htaccess` (`AllowOverride None`) in favor of centralized version-controlled VirtualHost configs for speed.',
  },
  ap_mpm: {
    necessity: 'required',
    whenNeeded: 'Required Apache choice controlling process/thread concurrency.',
    skipWhen: 'Not running Apache.',
    alternatives: ['Nginx event loop', 'Go goroutine scheduler', 'Envoy worker threads'],
    industryTrends: '`mpm_event` is the modern default; `mpm_prefork` is avoided unless required by legacy non-thread-safe PHP extensions.',
    optionsTable: {
      title: 'Apache MPM Models',
      columns: ['prefork', 'worker', 'event'],
      rows: [
        { criterion: 'Model', values: ['1 proc / conn', 'Proc + threads', 'Async listener + pool'] },
        { criterion: 'Memory Use', values: ['High', 'Medium', 'Low'] },
        { criterion: 'Keep-Alive', values: ['Blocks process', 'Blocks thread', 'Non-blocking (epoll)'] },
        { criterion: 'Status', values: ['Legacy only', 'Balanced', 'Modern default'] },
      ],
    },
  },
  ap_modules: {
    necessity: 'recommended',
    whenNeeded: 'Needed in Apache to enable TLS (`mod_ssl`), URL rewrites, proxying, and Brotli/gzip compression.',
    skipWhen: 'Offloading TLS/compression/routing to Cloudflare, ALB, or Nginx.',
    alternatives: ['Nginx modules / OpenResty', 'Envoy HTTP filters', 'Cloudflare Workers'],
    industryTrends: 'Minimal module sets are recommended to shrink attack surface and RAM; heavy logic moved out of web server configs into app code or API gateways.',
  },
  ap_c_runtime: {
    necessity: 'required',
    whenNeeded: 'Built directly into Apache—not something you install separately.',
    alternatives: ['Rust-based proxies (Pingora/River)', 'Go servers (Caddy/Traefik)', 'Nginx C core'],
    industryTrends: 'Newer edge/proxy infrastructure increasingly adopts memory-safe Rust (e.g., Cloudflare Pingora) over C to eliminate memory-safety CVEs.',
  },

  // ── LEVEL 2: ui_web ────────────────────────────────────────────────────────
  web_languages: {
    necessity: 'required',
    whenNeeded: 'Every browser app executes HTML, CSS, and JavaScript (or WASM) regardless of framework.',
    alternatives: ['Compile-to-JS languages (TypeScript, Dart, Kotlin/JS, Elm)', 'Rust/C++ → WebAssembly'],
    industryTrends: 'TypeScript has become the overwhelming industry standard over plain JavaScript for almost all production web apps.',
    optionsTable: {
      title: 'Browser Languages Compared',
      columns: ['HTML / CSS', 'JavaScript', 'TypeScript', 'WebAssembly'],
      rows: [
        { criterion: 'Role', values: ['Structure & styling', 'Runtime logic', 'Typed JS authoring', 'Heavy compute'] },
        { criterion: 'Runs Natively', values: ['Yes', 'Yes', 'Compiles → JS', 'Yes (sandboxed)'] },
        { criterion: 'Best For', values: ['Layout, themes, a11y', 'Scripts, DOM, APIs', 'Large/team apps', 'CAD, video, SQLite'] },
        { criterion: 'Adoption', values: ['100% of web', '100% runtime', 'Industry default', 'Niche high-perf'] },
      ],
    },
  },
  web_frameworks: {
    necessity: 'recommended',
    whenNeeded: 'Strongly recommended for interactive apps with reusable UI components, routing, and complex client state.',
    skipWhen: 'Simple landing pages, documentation, or mostly-static sites (where Astro or vanilla HTML/CSS is faster).',
    alternatives: ['Vanilla HTML/CSS/JS', 'HTMX / Alpine.js (server-driven)', 'Astro (content-first)'],
    industryTrends: 'React (especially with Next.js) dominates hiring and ecosystem; Vue excels in balanced DX; Angular anchors large enterprises; Svelte leads lightweight ergonomics.',
    optionsTable: {
      title: 'UI Frameworks Compared',
      columns: ['React', 'Angular', 'Vue', 'Svelte'],
      rows: [
        { criterion: 'Philosophy', values: ['Composable library', 'Full enterprise framework', 'Progressive framework', 'Compile-time reactive'] },
        { criterion: 'Syntax / Lang', values: ['JSX / TSX', 'TypeScript + HTML', 'SFC templates + TS', 'HTML-like + TS'] },
        { criterion: 'State & Routing', values: ['Pick libs / Next.js', 'Built-in (RxJS/Signals)', 'Pinia + Vue Router', 'Runes + SvelteKit'] },
        { criterion: 'Bundle / Speed', values: ['Medium (VDOM)', 'Larger (fine Signals)', 'Small–Med (VDOM)', 'Tiny (no VDOM)'] },
        { criterion: 'Learning Curve', values: ['Medium', 'Steep', 'Gentle', 'Very gentle'] },
        { criterion: 'Ecosystem / Jobs', values: ['Largest by far', 'Strong enterprise', 'Large (global/Asia)', 'Growing rapidly'] },
        { criterion: 'Meta-Framework', values: ['Next.js / Remix', 'Angular SSR', 'Nuxt', 'SvelteKit'] },
      ],
    },
  },
  web_browser: {
    necessity: 'required',
    whenNeeded: 'Supplied by the user’s device—understanding it helps debug rendering jank, CORS, caching, and memory.',
    alternatives: ['Embedded WebView (iOS WKWebView / Android WebView)', 'Electron / Tauri desktop shells'],
    industryTrends: 'Chromium/Blink holds majority desktop/Android share while WebKit powers all iOS browsers; Interop efforts steadily align CSS/JS APIs.',
  },
  web_storage: {
    necessity: 'recommended',
    whenNeeded: 'Needed for persistent web login sessions (HttpOnly cookies), theme preferences, or offline PWA caching.',
    skipWhen: 'Purely anonymous, stateless public pages.',
    alternatives: ['Server-side sessions only', 'URL query state', 'In-memory state'],
    industryTrends: 'Security teams mandate HttpOnly + SameSite cookies over `localStorage` for auth tokens to reduce XSS token-theft risk; IndexedDB powers local-first apps.',
  },

  // ── LEVEL 3: web_languages & web_browser ───────────────────────────────────
  lang_html: {
    necessity: 'required',
    whenNeeded: 'Foundation of every web document, form, and accessibility tree.',
    alternatives: ['Generated via JSX/templates/MDX', 'Canvas-only rendering (rare; hurts a11y/SEO)'],
    industryTrends: 'Semantic HTML + built-in elements (`<dialog>`, `<popover>`) and ARIA compliance are prioritized for accessibility and SEO.',
  },
  lang_css: {
    necessity: 'required',
    whenNeeded: 'Required for layout, colors, responsive breakpoints, and motion on the web.',
    alternatives: ['Utility CSS (Tailwind)', 'CSS Modules / Vanilla Extract', 'CSS-in-JS (declining in SSR)'],
    industryTrends: 'Tailwind CSS and native CSS features (`:has()`, container queries, custom properties, cascade layers) are replacing runtime CSS-in-JS.',
  },
  lang_ts: {
    necessity: 'recommended',
    whenNeeded: 'Recommended for almost every web/Node codebase larger than a quick throwaway script.',
    skipWhen: 'Tiny single-file prototypes or quick browser console scripts.',
    alternatives: ['Plain JavaScript + JSDoc', 'ReScript / Elm / PureScript'],
    industryTrends: 'De facto default across startups and enterprises; Node.js and Vite/Bun increasingly strip types directly without heavy build steps.',
  },
  lang_js: {
    necessity: 'required',
    whenNeeded: 'Needed for any client-side interactivity, dynamic fetching, or SPA/framework execution.',
    skipWhen: 'Purely static content sites with zero interactivity.',
    alternatives: ['WebAssembly (for compute)', 'CSS-only interactions'],
    industryTrends: 'Modern ES2025+ features and smaller shipped JS budgets (islands / React Server Components) are major performance priorities.',
  },
  lang_wasm: {
    necessity: 'optional',
    whenNeeded: 'Needed only for CPU-intensive browser tasks: video/audio codecs, 3D/CAD, local AI inference, Figma-style editors, or in-browser SQLite.',
    skipWhen: 'Standard CRUD apps, dashboards, forms, and content sites (plain JS is simpler and faster to boot).',
    alternatives: ['Web Workers with JS', 'Offload compute to backend APIs / WebGPU'],
    industryTrends: 'Growing steadily for local-first databases (SQLite/PGlite), creative web tools, and edge/serverless WASI sandboxes.',
  },
  br_parse: {
    necessity: 'required',
    whenNeeded: 'Always runs inside the browser engine; optimize script loading (`defer`/`async`) to avoid blocking it.',
    alternatives: ['Streaming SSR to send DOM chunks earlier'],
    industryTrends: 'Core Web Vitals (LCP/INP) push teams to minimize render-blocking CSS/JS and avoid excessive DOM node counts.',
  },
  br_js_engine: {
    necessity: 'required',
    whenNeeded: 'Always executes browser JS/WASM (and powers Node.js/Deno/Bun server runtimes).',
    alternatives: ['JavaScriptCore (Safari/Bun)', 'SpiderMonkey (Firefox)', 'Hermes (React Native)'],
    industryTrends: 'Engines focus on faster cold startup, smaller memory footprints, and faster WASM/WebGPU integration.',
  },
  br_render: {
    necessity: 'required',
    whenNeeded: 'Always runs to display frames; animate `transform` & `opacity` to keep work on the GPU compositor thread.',
    alternatives: ['HTML5 Canvas / WebGL / WebGPU for custom games or dense data visualizations'],
    industryTrends: 'View Transitions API and compositor-only animations deliver native-feeling 60–120 fps web UX.',
  },

  // ── LEVEL 2: ui_mobile ─────────────────────────────────────────────────────
  mob_ios: {
    necessity: 'optional',
    whenNeeded: 'Needed when building dedicated Apple-first apps demanding top SwiftUI polish, widgets, WatchOS, VisionOS, or Metal graphics.',
    skipWhen: 'A single cross-platform codebase (React Native/Flutter) meets your needs with one team.',
    alternatives: ['React Native', 'Flutter', 'Kotlin Multiplatform (shared logic + SwiftUI UI)', 'PWA'],
    industryTrends: 'SwiftUI + Swift Concurrency have largely replaced UIKit/Objective-C for new iOS screens and apps.',
  },
  mob_android: {
    necessity: 'optional',
    whenNeeded: 'Needed when building dedicated Android apps, deep OS/WearOS integrations, or performance-critical native experiences.',
    skipWhen: 'One cross-platform codebase (React Native/Flutter) is enough for your team and product.',
    alternatives: ['React Native', 'Flutter', 'Kotlin Multiplatform', 'PWA'],
    industryTrends: 'Kotlin + Jetpack Compose + Coroutines are Google’s recommended standard, replacing Java + XML Views.',
  },
  mob_cross: {
    necessity: 'recommended',
    whenNeeded: 'Strong default when a single team wants to ship iOS and Android simultaneously with lower cost.',
    skipWhen: 'Platform-exclusive apps (e.g., Apple-only) or games (use Unity/Unreal/Godot).',
    alternatives: ['Separate native Swift + Kotlin teams', 'Capacitor / WebView wrapper', 'PWA'],
    industryTrends: 'React Native (New Arch / Expo) dominates JS/web teams; Flutter excels for branded custom UIs; KMP grows rapidly inside native-first companies.',
    optionsTable: {
      title: 'Cross-Platform Mobile Options',
      columns: ['React Native', 'Flutter', 'KMP (Kotlin MP)'],
      rows: [
        { criterion: 'Language', values: ['TypeScript / JS', 'Dart', 'Kotlin'] },
        { criterion: 'UI Layer', values: ['True native widgets', 'Custom Impeller canvas', 'Native SwiftUI/Compose'] },
        { criterion: 'OTA Updates', values: ['Yes (Expo EAS)', 'Limited / code push 3P', 'App Store standard'] },
        { criterion: 'Best For', values: ['Web/React teams', 'Identical custom UI', 'Shared logic + native UI'] },
        { criterion: 'Risk / Trade-off', values: ['Native bridge upgrades', 'Non-OEM look & feel', 'UI written twice'] },
      ],
    },
  },
  mob_store: {
    necessity: 'required',
    whenNeeded: 'Required to distribute mainstream consumer iOS and Android apps.',
    skipWhen: 'Enterprise MDM internal installs or web-only PWAs.',
    alternatives: ['PWA (bypasses stores)', 'TestFlight / Enterprise MDM', 'Alternative Android stores'],
    industryTrends: 'Automated release pipelines (Fastlane, Expo EAS) and phased rollouts with feature flags minimize painful store review cycles.',
  },
  mob_os_api: {
    necessity: 'recommended',
    whenNeeded: 'Needed for secure token storage (Keychain/Keystore), offline databases, push tokens, biometrics, or sensors.',
    skipWhen: 'Simple online-only content reader apps.',
    alternatives: ['Encrypted in-app SQLite (SQLCipher)', 'Cloud-only sessions (worse offline UX)'],
    industryTrends: 'Offline-first sync engines (PowerSync, ElectricSQL, Realm/Room) and passkey/biometric auth are increasingly standard.',
  },

  // ── LEVEL 1: edge ──────────────────────────────────────────────────────────
  edge_dns: {
    necessity: 'required',
    whenNeeded: 'Every domain-addressed web or mobile app needs DNS resolution.',
    alternatives: ['Cloudflare DNS', 'AWS Route 53', 'Google Cloud DNS', 'NS1'],
    industryTrends: 'Cloudflare dominates for speed, free TLS, and Anycast DDoS defense; Route 53 stays strong inside AWS-centric stacks.',
  },
  edge_cdn: {
    necessity: 'recommended',
    whenNeeded: 'Essential for global users, image/video-heavy products, static SPAs, and shielding origin servers from traffic spikes.',
    skipWhen: 'Single-region internal intranet apps with tiny traffic.',
    alternatives: ['Direct origin Web Server', 'Object storage direct serving (slower globally)'],
    industryTrends: 'CDNs have evolved into programmable edge platforms running caching, redirects, auth, and AI inference close to users.',
    optionsTable: {
      title: 'CDN & Edge Platforms',
      columns: ['Cloudflare', 'AWS CloudFront', 'Fastly', 'Vercel Edge'],
      rows: [
        { criterion: 'Strength', values: ['Speed, WAF, flat cost', 'Deep AWS / S3 / IAM', 'Instant purge & VCL', 'Zero-config frontend'] },
        { criterion: 'Edge Compute', values: ['Workers (V8)', 'Lambda@Edge / Fn', 'Compute (WASM)', 'Edge Middleware'] },
        { criterion: 'Best For', values: ['General & high-DDoS', 'All-in AWS teams', 'Media & instant invalidation', 'Next.js / web apps'] },
      ],
    },
  },
  edge_tls: {
    necessity: 'required',
    whenNeeded: 'TLS/HTTPS is mandatory for every public web/mobile app (browsers & iOS ATS block plaintext HTTP). WAF is recommended for public apps.',
    skipWhen: 'WAF rules can be deferred on tiny private prototypes, but never skip TLS.',
    alternatives: ['Managed TLS (ACM / Cloudflare / Let’s Encrypt)', 'Zero-trust tunnels (Cloudflare Tunnel)'],
    industryTrends: 'TLS 1.3 + automated cert renewal (ACME) are universal; bot management and API schema WAF rules are becoming standard.',
  },
  edge_proto: {
    necessity: 'required',
    whenNeeded: 'Every networked app speaks HTTP; WebSockets/SSE are optional for live bidirectional updates.',
    alternatives: ['Short/long polling (simpler than WS)', 'SSE (one-way server→client live updates)'],
    industryTrends: 'HTTP/3 (QUIC) is rapidly growing for mobile resilience; SSE often beats WebSockets for AI streaming & live feeds.',
    optionsTable: {
      title: 'Wire Protocols Compared',
      columns: ['HTTP/1.1', 'HTTP/2', 'HTTP/3 (QUIC)', 'WebSockets', 'gRPC'],
      rows: [
        { criterion: 'Transport', values: ['TCP', 'TCP', 'UDP (QUIC)', 'TCP (upgraded)', 'HTTP/2'] },
        { criterion: 'Direction', values: ['Req / Res', 'Multiplexed R/R', 'Multiplexed R/R', 'Full-duplex', 'Unary / Stream'] },
        { criterion: 'Payload', values: ['Text (JSON)', 'Text / Binary', 'Text / Binary', 'Text / Binary', 'Binary Protobuf'] },
        { criterion: 'Best For', values: ['Legacy / simple', 'Standard APIs', 'Mobile / lossy net', 'Chat, colab, games', 'Internal services'] },
      ],
    },
  },
  edge_lb: {
    necessity: 'recommended',
    whenNeeded: 'Needed as soon as you run ≥2 app server instances for high availability, zero-downtime deploys, or auto-scaling.',
    skipWhen: 'Single-server MVPs (where Nginx/Caddy sits directly in front of one app process).',
    alternatives: ['DNS round-robin (no health checks)', 'Reverse proxy on single VM', 'Managed serverless routing'],
    industryTrends: 'Cloud-managed L7 ALBs and Envoy-based Kubernetes Gateway APIs are standard over manually tuned hardware load balancers.',
    optionsTable: {
      title: 'Load Balancers Compared',
      columns: ['L4 (TCP/NLB)', 'L7 (HTTP/ALB)', 'Nginx / HAProxy', 'Envoy'],
      rows: [
        { criterion: 'OSI Layer', values: ['Layer 4 (TCP/UDP)', 'Layer 7 (HTTP/gRPC)', 'L4 & L7', 'L7 / gRPC native'] },
        { criterion: 'Latency', values: ['Ultra-low (µs)', 'Low (~1 ms)', 'Very low', 'Very low'] },
        { criterion: 'Path Routing', values: ['No', 'Yes (/api, hosts)', 'Yes', 'Advanced + canary'] },
        { criterion: 'Best For', values: ['Raw throughput, WS', 'AWS web/API apps', 'Self-hosted stacks', 'K8s / service mesh'] },
      ],
    },
  },

  // ── LEVEL 1: middleware ────────────────────────────────────────────────────
  mw_gateway: {
    necessity: 'optional',
    whenNeeded: 'Needed when coordinating multiple microservices, public developer APIs (API keys/billing), or web/mobile BFF aggregation.',
    skipWhen: 'Single monolith app behind a standard Load Balancer or reverse proxy.',
    alternatives: ['Reverse proxy (Nginx/Envoy)', 'GraphQL Federation router', 'Monolith router middleware'],
    industryTrends: 'Teams avoid bloated legacy ESBs; lightweight Envoy-based gateways and thin BFF layers dominate modern stacks.',
  },
  mw_auth: {
    necessity: 'required',
    whenNeeded: 'Needed for any app with user accounts, saved personal data, paid plans, or admin actions.',
    skipWhen: 'Fully public read-only websites or anonymous tools.',
    alternatives: ['Managed Auth (Clerk, Auth0, Supabase/Firebase Auth, Cognito)', 'Self-hosted (Keycloak, Better Auth, Lucia)'],
    industryTrends: 'Most teams avoid rolling auth crypto from scratch—opting for managed auth or hardened libraries, plus Passkeys/WebAuthn and SSO.',
    optionsTable: {
      title: 'Auth Strategies Compared',
      columns: ['Sessions (Cookie)', 'JWT + Refresh', 'OAuth 2.0 / OIDC', 'Passkeys'],
      rows: [
        { criterion: 'Storage', values: ['Redis / DB server', 'Client + rotated RT', 'External IdP', 'Device enclave'] },
        { criterion: 'Instant Revoke', values: ['Yes (instant)', 'On refresh / denylist', 'Via IdP revoke', 'Server key delete'] },
        { criterion: 'Best For', values: ['Web SaaS apps', 'Mobile + microsvcs', 'SSO / 3P sign-in', 'Phish-proof login'] },
        { criterion: 'Complexity', values: ['Low', 'Medium', 'Medium–High', 'Low (with SDK)'] },
      ],
    },
  },
  mw_contracts: {
    necessity: 'recommended',
    whenNeeded: 'Needed whenever frontend, mobile, and backend teams (or external partners) communicate via APIs.',
    alternatives: ['Server-rendered HTML forms / actions', 'Shared TypeScript monorepo packages'],
    industryTrends: 'REST + OpenAPI remains dominant publicly; gRPC dominates internal service-to-service; GraphQL is selective for complex mobile/data graphs; tRPC thrives in full-stack TS.',
    optionsTable: {
      title: 'API Styles Compared',
      columns: ['REST / OpenAPI', 'GraphQL', 'gRPC', 'tRPC'],
      rows: [
        { criterion: 'Format', values: ['JSON over HTTP', 'JSON query tree', 'Binary Protobuf', 'JSON + TS types'] },
        { criterion: 'Over/Under-fetch', values: ['Common', 'Solved by client', 'Strict schemas', 'Custom procedures'] },
        { criterion: 'Browser Support', values: ['Native + cacheable', 'Native (POST)', 'Needs grpc-web', 'Native (TS only)'] },
        { criterion: 'Best For', values: ['Public APIs, general', 'Rich mobile/data UI', 'Internal microsvcs', 'Full-stack TS mono'] },
        { criterion: 'Industry Share', values: ['Highest default', 'Selective / large', 'High internally', 'Popular in TS'] },
      ],
    },
  },
  mw_pipeline: {
    necessity: 'recommended',
    whenNeeded: 'Needed for reliable production APIs: schema validation, CORS, request IDs, timeouts, and structured error handling.',
    alternatives: ['API Gateway policies', 'Framework decorators / guards / filters'],
    industryTrends: 'Runtime schema validators (Zod, Pydantic, Valibot) paired with automatic OpenAPI generation and OpenTelemetry trace headers are standard.',
  },
  mw_serialize: {
    necessity: 'required',
    whenNeeded: 'Always happens whenever objects cross network boundaries.',
    alternatives: ['Zero-copy formats (FlatBuffers/Cap’n Proto) for gaming/HFT'],
    industryTrends: 'JSON dominates public web/mobile APIs for debuggability; Protobuf/Avro dominate internal gRPC & Kafka event pipelines.',
    optionsTable: {
      title: 'Serialization Formats',
      columns: ['JSON', 'Protobuf', 'MessagePack', 'Avro'],
      rows: [
        { criterion: 'Readable', values: ['Human-readable', 'Binary', 'Binary', 'Binary + schema'] },
        { criterion: 'Size / Speed', values: ['Baseline', '3–10× smaller/faster', 'Compact JSON', 'Great for streaming'] },
        { criterion: 'Schema Evolution', values: ['Informal / OpenAPI', 'Built-in field IDs', 'None', 'Schema Registry'] },
        { criterion: 'Best For', values: ['Web/mobile REST', 'gRPC microsvcs', 'Fast cache / RPC', 'Kafka / data lakes'] },
      ],
    },
  },

  // ── LEVEL 2: mw_auth ───────────────────────────────────────────────────────
  auth_oauth: {
    necessity: 'recommended',
    whenNeeded: 'Needed for "Sign in with Google/Apple", enterprise SSO, or granting third-party apps API access.',
    skipWhen: 'Internal apps using simple email/password + magic links (though SSO is still nicer!).',
    alternatives: ['Magic links / OTP', 'Email + password + MFA', 'SAML (legacy enterprise)'],
    industryTrends: 'OAuth 2.1 consolidates best practices—PKCE is now mandatory even for confidential web and mobile clients.',
  },
  auth_jwt: {
    necessity: 'required',
    whenNeeded: 'One of session cookie or JWT is required for logged-in state across stateless HTTP calls.',
    alternatives: ['mTLS client certs (service-to-service)', 'API keys (server-to-server)'],
    industryTrends: 'Hybrid model wins: short-lived access JWT (5–15 min) + rotating HttpOnly/Keychain refresh token, or classic Redis sessions for pure web apps.',
    optionsTable: {
      title: 'Session Token Options',
      columns: ['Opaque Session', 'Stateless JWT', 'JWT + Refresh'],
      rows: [
        { criterion: 'Lookup Cost', values: ['1 Redis/DB read', 'Zero (local verify)', 'Zero (short TTL)'] },
        { criterion: 'Revocation', values: ['Instant delete', 'Wait for expiry', 'Revoke refresh'] },
        { criterion: 'Token Size', values: ['Small (~32 B)', 'Larger (claims)', 'Medium'] },
        { criterion: 'Best For', values: ['Standard web apps', 'Short internal hops', 'Web + mobile scale'] },
      ],
    },
  },
  auth_rbac: {
    necessity: 'recommended',
    whenNeeded: 'Essential for multi-tenant SaaS, admin panels, or apps with teams/roles/shared documents.',
    skipWhen: 'Single-tier personal apps where every user only ever touches `user_id = me`.',
    alternatives: ['Simple ownership checks in SQL/ORM', 'Postgres Row-Level Security (RLS)'],
    industryTrends: 'Fine-grained ReBAC (Google Zanzibar models like SpiceDB/OpenFGA) and Policy-as-Code (OPA/Cedar) grow for complex SaaS permissions.',
  },
  auth_crypto: {
    necessity: 'required',
    whenNeeded: 'Always required when storing passwords, signing tokens, or holding third-party API secrets.',
    alternatives: ['Managed KMS (AWS KMS, GCP KMS, Azure Key Vault)', 'HashiCorp Vault / Doppler / Infisical'],
    industryTrends: 'Argon2id is the modern password hashing standard; Ed25519 replaces RSA for faster smaller JWT signing; zero hardcoded `.env` secrets in prod.',
  },

  // ── LEVEL 1: app_server ────────────────────────────────────────────────────
  app_arch: {
    necessity: 'required',
    whenNeeded: 'Every backend implicitly chooses a deployment shape—choosing thoughtfully prevents costly rewrites.',
    alternatives: ['BaaS-first (Supabase/Firebase)', 'Edge Functions (Cloudflare Workers)'],
    industryTrends: 'Strong industry swing BACK from over-fragmented microservices to well-structured modular monoliths and serverless containers.',
    optionsTable: {
      title: 'Backend Topologies Compared',
      columns: ['Modular Monolith', 'Microservices', 'Serverless (FaaS)'],
      rows: [
        { criterion: 'Complexity', values: ['Low', 'High (ops + tracing)', 'Low ops, cold starts'] },
        { criterion: 'Best For', values: ['Startups → large teams', '50+ eng, clear domains', 'Bursty / event workloads'] },
        { criterion: 'Deploys', values: ['1 atomic release', 'Independent per svc', 'Per-function'] },
        { criterion: 'DB Transactions', values: ['Simple ACID joins', 'Eventual / Sagas', 'Watch conn pooling'] },
        { criterion: 'Scaling', values: ['Scale whole app', 'Per hot service', 'Scale to zero → ∞'] },
      ],
    },
  },
  app_logic: {
    necessity: 'required',
    whenNeeded: 'Needed to keep business rules clean, testable, and decoupled from HTTP frameworks or SQL quirks.',
    alternatives: ['Simple route-handler CRUD (fine for small MVPs)', 'Vertical Slice Architecture'],
    industryTrends: 'Pragmatic Vertical Slice / feature-folder organization often beats rigid enterprise multi-layer boilerplate.',
  },
  app_langs: {
    necessity: 'required',
    whenNeeded: 'Every backend service executes in one or more programming languages.',
    alternatives: ['Low-code workflow engines (n8n/Retool) for internal ops'],
    industryTrends: 'TypeScript & Python dominate new startups/AI; Go rules cloud infra & fast APIs; Java/Kotlin/.NET anchor enterprise; Rust replaces hot perf-critical components.',
    optionsTable: {
      title: 'Backend Languages Compared',
      columns: ['Node / TS', 'Python', 'Java / Kotlin', 'Go', 'Rust'],
      rows: [
        { criterion: 'Strength', values: ['Shared web stack', 'AI, ML, data, speed', 'Enterprise stability', 'Simple concurrency', 'Max speed + safety'] },
        { criterion: 'Startup / RAM', values: ['Fast / Medium', 'Fast / Medium', 'Slower / Higher', 'Instant / Tiny', 'Instant / Tiny'] },
        { criterion: 'Concurrency', values: ['Event loop', 'async / workers', 'Virtual threads', 'Goroutines', 'Tokio async'] },
        { criterion: 'Top Frameworks', values: ['Fastify, Nest, Hono', 'FastAPI, Django', 'Spring Boot, Ktor', 'net/http, Gin', 'Axum, Actix'] },
        { criterion: 'Best For', values: ['Full-stack APIs, BFF', 'AI/LLM & SaaS', 'Fintech, scale', 'Cloud, gRPC, K8s', 'Proxies, DBs, perf'] },
      ],
    },
  },
  app_runtimes: {
    necessity: 'required',
    whenNeeded: 'Executes your compiled bytecode or source code and manages OS sockets and memory.',
    alternatives: ['Managed serverless runtimes (Lambda/Workers)', 'Static native binaries (no external VM)'],
    industryTrends: 'Native binaries (Go/Rust) and faster cold-start JS runtimes (Bun, Deno, Workerd) shine in containers & edge compute; JVM evolves via GraalVM & Virtual Threads.',
    optionsTable: {
      title: 'Backend Runtimes Compared',
      columns: ['HotSpot JVM', 'Node (V8/libuv)', 'WSGI / ASGI', 'Go / Rust Native'],
      rows: [
        { criterion: 'Execution', values: ['Bytecode + JIT', 'JS JIT + C loop', 'Interpreter + C', 'Compiled AOT'] },
        { criterion: 'Memory Base', values: ['~150–500 MB+', '~40–100 MB', '~50–150 MB', '~5–25 MB'] },
        { criterion: 'GC Pauses', values: ['Tiny (ZGC/G1)', 'Low–Med', 'Refcount + GC', 'Tiny (Go) / None (Rust)'] },
        { criterion: 'Cold Start', values: ['Slower (fast w/ AOT)', 'Fast', 'Fast–Med', 'Instant (<50 ms)'] },
      ],
    },
  },
  app_pool: {
    necessity: 'recommended',
    whenNeeded: 'Crucial in production whenever multiple app instances or serverless functions share a SQL database.',
    skipWhen: 'SQLite embedded single-process apps or HTTP-based serverless DB drivers (e.g., Neon/DynamoDB).',
    alternatives: ['Managed DB proxy (AWS RDS Proxy, Supabase Supavisor)', 'HTTP/edge-native DB drivers'],
    industryTrends: 'PgBouncer/Supavisor transaction pooling and lightweight structured concurrency (Goroutines, Virtual Threads) are standard practice.',
  },

  // ── LEVEL 2: app_langs ─────────────────────────────────────────────────────
  bl_node: {
    necessity: 'optional',
    whenNeeded: 'Ideal if your team already writes TypeScript on the frontend or needs fast I/O-bound JSON/WebSocket APIs.',
    alternatives: ['Go', 'Python (FastAPI)', 'Java/Kotlin', 'C#/.NET'],
    industryTrends: 'Fastify, Hono, and Bun/Deno are gaining ground alongside Express/NestJS; native TypeScript stripping simplifies tooling.',
  },
  bl_python: {
    necessity: 'optional',
    whenNeeded: 'Top choice for AI/LLM orchestration, data pipelines, scientific computing, and rapid Django/FastAPI SaaS backends.',
    alternatives: ['Node/TS', 'Go', 'Julia/R (data)'],
    industryTrends: 'FastAPI + uv (Rust package manager) + Ruff have modernized Python backend DX dramatically.',
  },
  bl_java: {
    necessity: 'optional',
    whenNeeded: 'Ideal for large enterprise systems, high-volume payments/banking, and teams leveraging Kafka/Spring maturity.',
    alternatives: ['C# / .NET', 'Go', 'Node/TS'],
    industryTrends: 'Java 21+ Virtual Threads and Kotlin/Ktor keep the JVM competitive on developer productivity and cloud efficiency.',
  },
  bl_go: {
    necessity: 'optional',
    whenNeeded: 'Best choice for cloud-native microservices, network proxies, high-concurrency gRPC APIs, and small fast containers.',
    alternatives: ['Rust', 'Node/TS', 'Java/Kotlin'],
    industryTrends: 'Go remains the undisputed lingua franca of cloud infrastructure (Docker, K8s, Prometheus, Terraform).',
  },
  bl_rust: {
    necessity: 'optional',
    whenNeeded: 'Choose when extreme throughput, predictable sub-ms p99 latency, memory safety, or minimal compute cost directly pay off.',
    skipWhen: 'Standard CRUD SaaS MVPs where TypeScript, Python, or Go ship features 2–3× faster.',
    alternatives: ['Go', 'C++', 'Zig'],
    industryTrends: 'Rapidly adopted for databases, proxies, JS/Python build tools (SWC, Ruff, uv, Rolldown), and latency-critical cloud services.',
  },

  // ── LEVEL 1: database ──────────────────────────────────────────────────────
  db_cache: {
    necessity: 'optional',
    whenNeeded: 'Needed when read latency, repeated expensive queries, sessions, or distributed rate limits bottleneck your database.',
    skipWhen: 'Early low-traffic apps where an indexed Postgres database handles reads in 1–5 ms easily.',
    alternatives: ['In-process LRU cache', 'CDN HTTP caching (`Cache-Control`)', 'Postgres `UNLOGGED` tables'],
    industryTrends: 'Redis/Valkey dominates distributed caching; after Redis license changes, open-source Valkey and Dragonfly saw broad adoption.',
    optionsTable: {
      title: 'Caching Options Compared',
      columns: ['Redis / Valkey', 'Memcached', 'In-Process LRU'],
      rows: [
        { criterion: 'Data Structures', values: ['Strings, hashes, lists, streams', 'Simple key → blob', 'Native language objs'] },
        { criterion: 'Shared Across Pods', values: ['Yes', 'Yes', 'No (per instance)'] },
        { criterion: 'Persistence', values: ['Optional (RDB/AOF)', 'No', 'No'] },
        { criterion: 'Best For', values: ['Sessions, locks, queues', 'Simple high-hit cache', 'Zero-network hot reads'] },
      ],
    },
  },
  db_sql: {
    necessity: 'required',
    whenNeeded: 'Best default primary system of record for almost every web & mobile app.',
    skipWhen: 'Rare workloads that are purely unstructured media, raw logs, or strictly massive key-value lookups.',
    alternatives: ['Document NoSQL (MongoDB/Firestore)', 'Key-Value (DynamoDB)', 'Distributed NewSQL (Spanner/CockroachDB)'],
    industryTrends: 'PostgreSQL has become the universal default database—absorbing JSON, full-text search, and vector embeddings (`pgvector`).',
    optionsTable: {
      title: 'Relational DB Engines',
      columns: ['PostgreSQL', 'MySQL', 'SQLite', 'CockroachDB'],
      rows: [
        { criterion: 'Best For', values: ['General default, JSON, AI', 'Classic LAMP / Vitess scale', 'Mobile, edge, single-node', 'Multi-region global SQL'] },
        { criterion: 'Extensions', values: ['Richest (PostGIS, pgvector)', 'Focused / fast', 'Tiny embedded library', 'Postgres-compatible'] },
        { criterion: 'Deploy Model', values: ['Managed (RDS/Neon/Supabase)', 'Managed (PlanetScale/RDS)', 'File / Turso / LiteFS', 'Distributed cluster'] },
        { criterion: 'Momentum', values: ['Highest growth', 'Steady enterprise', 'Surging (local-first)', 'Enterprise multi-region'] },
      ],
    },
  },
  db_nosql: {
    necessity: 'optional',
    whenNeeded: 'Needed for extreme horizontal write scale (billions of keys), deeply variable document shapes, or multi-hop graph traversals.',
    skipWhen: 'Your data has relationships, joins, or financial integrity—Postgres JSONB usually covers "flexible fields" cleanly!',
    alternatives: ['PostgreSQL with JSONB', 'Redis (for pure KV)', 'ClickHouse (for analytics)'],
    industryTrends: 'Teams increasingly start with SQL and adopt DynamoDB/MongoDB/Cassandra selectively for proven access patterns or serverless mobile sync (Firestore).',
    optionsTable: {
      title: 'NoSQL Engines Compared',
      columns: ['MongoDB', 'DynamoDB', 'Cassandra', 'Neo4j'],
      rows: [
        { criterion: 'Model', values: ['Document (BSON)', 'Key-Value / Doc', 'Wide-Column', 'Graph (Nodes/Edges)'] },
        { criterion: 'Ops Burden', values: ['Low (Atlas)', 'Zero (serverless)', 'High (or Scylla Cloud)', 'Medium'] },
        { criterion: 'Best For', values: ['Catalogs, CMS, agile', 'Predictable ms scale', 'Massive write telemetry', 'Social, recs, fraud'] },
        { criterion: 'Joins', values: ['Limited ($lookup)', 'None (single-table)', 'None (denormalize)', 'Native traversals'] },
      ],
    },
  },
  db_search: {
    necessity: 'optional',
    whenNeeded: 'Needed when users expect typo-tolerant search, faceted filters, instant autocomplete, or semantic AI retrieval (RAG).',
    skipWhen: 'Small catalogs where Postgres `ILIKE`, `tsvector`, or `pgvector` already meet latency & relevance goals.',
    alternatives: ['Postgres Full-Text Search + `pgvector`', 'Algolia (hosted search)', 'Typesense / Meilisearch'],
    industryTrends: 'Hybrid search (BM25 keyword + vector embeddings) is standard; many teams start with `pgvector` before introducing a separate search cluster.',
    optionsTable: {
      title: 'Search & Vector Options',
      columns: ['Elasticsearch', 'Meilisearch', 'pgvector', 'Qdrant / Pinecone'],
      rows: [
        { criterion: 'Primary Job', values: ['Logs + heavy search', 'Instant typo-free UX', 'Vectors inside Postgres', 'Dedicated vector AI'] },
        { criterion: 'Ops Weight', values: ['Heavy (JVM)', 'Light (Rust)', 'Zero extra infra', 'Low (managed)'] },
        { criterion: 'Best For', values: ['Large e-comm / logs', 'Fast product search', 'Early–mid RAG apps', 'Billion-scale AI RAG'] },
      ],
    },
  },
  db_blob: {
    necessity: 'recommended',
    whenNeeded: 'Required as soon as users upload avatars, images, PDFs, audio, video, or when storing backups/exports.',
    skipWhen: 'Apps storing zero user-uploaded files or media.',
    alternatives: ['Managed media services (Cloudinary/Mux)', 'Local server disk (bad for horizontal scaling)'],
    industryTrends: 'Direct-to-object-storage uploads via pre-signed URLs + zero-egress options (Cloudflare R2) are widely preferred.',
    optionsTable: {
      title: 'Object Storage Options',
      columns: ['Amazon S3', 'Cloudflare R2', 'Google Cloud Storage'],
      rows: [
        { criterion: 'Egress Fees', values: ['Charged per GB', 'Zero egress fee', 'Charged per GB'] },
        { criterion: 'Ecosystem', values: ['Industry standard API', 'S3-compatible', 'Strong GCP / AI link'] },
        { criterion: 'Best For', values: ['AWS & enterprise', 'Public media / CDN', 'GCP & BigQuery stacks'] },
      ],
    },
  },
  db_scale: {
    necessity: 'optional',
    whenNeeded: 'Read replicas & backups are recommended for production; horizontal sharding is only needed at huge scale (>multi-TB or saturated primary).',
    skipWhen: 'Small datasets—vertical scaling (bigger RAM/CPU) + indexes + caching go shockingly far before sharding.',
    alternatives: ['Bigger primary instance (vertical scaling)', 'Query optimization + indexes', 'Redis caching'],
    industryTrends: 'Automated Point-in-Time Recovery (PITR) + 1 standby replica are baseline production hygiene; sharding is postponed as long as possible.',
  },

  // ── LEVEL 2: db_sql ────────────────────────────────────────────────────────
  sql_parser: {
    necessity: 'required',
    whenNeeded: 'Built into every SQL database; inspect it with `EXPLAIN ANALYZE` whenever queries slow down.',
    alternatives: ['NoSQL pre-computed access patterns (bypass runtime planning)'],
    industryTrends: 'Modern DBs continuously improve adaptive query plans, parallel scans, and prepared-statement caching.',
  },
  sql_indexes: {
    necessity: 'required',
    whenNeeded: 'Needed on foreign keys, `WHERE`/`JOIN`/`ORDER BY` columns once tables grow past a few thousand rows.',
    skipWhen: 'Tiny lookup tables (<1,000 rows) where sequential scans already fit in RAM.',
    alternatives: ['Materialized views', 'Search engines (Elasticsearch)', 'Covering / partial indexes'],
    industryTrends: 'Partial indexes, covering indexes (`INCLUDE`), and GIN/HNSW indexes for JSONB & vectors cut cloud DB bills dramatically.',
  },
  sql_tx: {
    necessity: 'required',
    whenNeeded: 'Built into RDBMS engines—critical for money transfers, seat booking, inventory, and consistent multi-row writes.',
    alternatives: ['Distributed sagas / idempotency (across microservices)', 'Single-doc atomic writes (NoSQL)'],
    industryTrends: 'Read Committed + optimistic locking or `SELECT ... FOR UPDATE` covers most web apps; Serializable reserved for strict financial invariants.',
  },
  sql_storage: {
    necessity: 'required',
    whenNeeded: 'Physical layer of disk databases; size RAM buffer pool to fit your hot working set for consistent ms queries.',
    alternatives: ['Cloud-native decoupled storage (Aurora, Neon, AlloyDB)'],
    industryTrends: 'Cloud DBs increasingly separate stateless compute from distributed log-structured storage (Aurora/Neon) enabling branching and fast scale.',
  },

  // ── LEVEL 1: async ─────────────────────────────────────────────────────────
  as_broker: {
    necessity: 'optional',
    whenNeeded: 'Needed when background tasks (emails, exports, webhooks, retries) must survive server crashes cleanly.',
    skipWhen: 'Tiny MVPs where simple async calls or cron scripts are acceptable.',
    alternatives: ['Postgres-backed queue (`pg-boss` / Graphile Worker)', 'BullMQ (Redis)', 'Temporal'],
    industryTrends: 'Teams love zero-extra-infra queues (SQS, Cloud Tasks, or Postgres/Redis queues) before adopting heavier RabbitMQ clusters.',
    optionsTable: {
      title: 'Message Brokers Compared',
      columns: ['Amazon SQS', 'RabbitMQ', 'Google Pub/Sub', 'Redis Streams'],
      rows: [
        { criterion: 'Ops Burden', values: ['Zero (serverless)', 'Medium (cluster)', 'Zero (serverless)', 'Low (shared Redis)'] },
        { criterion: 'Routing', values: ['Simple queue (+SNS)', 'Rich exchanges', 'Topic fan-out', 'Consumer groups'] },
        { criterion: 'Best For', values: ['AWS job queues', 'Complex routing', 'GCP event fan-out', 'Fast lightweight apps'] },
      ],
    },
  },
  as_stream: {
    necessity: 'optional',
    whenNeeded: 'Needed for high-throughput event logs, multi-team fan-out, analytics replay, CDC pipelines, or real-time fraud detection.',
    skipWhen: 'Simple task queues—using Kafka just to send welcome emails adds needless operational complexity!',
    alternatives: ['SQS / Pub/Sub', 'Postgres CDC → warehouse', 'Redpanda / NATS JetStream'],
    industryTrends: 'Serverless Kafka/Redpanda and object-storage-backed streaming (WarpStream, Kafka tiered storage) sharply lower Kafka ops pain.',
    optionsTable: {
      title: 'Event Streaming Options',
      columns: ['Apache Kafka', 'Redpanda', 'AWS Kinesis'],
      rows: [
        { criterion: 'Architecture', values: ['JVM + KRaft', 'C++ (single binary)', 'Managed serverless'] },
        { criterion: 'API Compat', values: ['Standard', 'Kafka-compatible', 'Proprietary AWS'] },
        { criterion: 'Best For', values: ['Huge multi-team orgs', 'Lower latency & ops', 'Simple AWS pipelines'] },
      ],
    },
  },
  as_workers: {
    necessity: 'optional',
    whenNeeded: 'Needed alongside queues/streams for long-running jobs, media processing, reports, or scheduled cron billing.',
    skipWhen: 'Apps with zero delayed or heavy asynchronous tasks.',
    alternatives: ['Serverless functions triggered by queues', 'Durable workflow engines (Temporal, Inngest, Trigger.dev)'],
    industryTrends: 'Durable execution platforms (Temporal, Inngest, Trigger.dev) are surging for multi-step AI agents, payments, and retry-safe workflows.',
  },
  as_notify: {
    necessity: 'recommended',
    whenNeeded: 'Needed for account verification emails, password resets, receipts, or mobile push alerts.',
    skipWhen: 'Anonymous read-only tools with no user accounts or alerts.',
    alternatives: ['In-app notification center only', 'Third-party unified hubs (Novu, Knock, Courier)'],
    industryTrends: 'Modern DX favors clean API-first providers (Resend, Postmark, SES) plus APNs/FCM via Expo/Firebase for cross-platform mobile push.',
  },
  as_3p: {
    necessity: 'recommended',
    whenNeeded: 'Almost every commercial app delegates payments, maps, SMS, email, or LLM inference rather than rebuilding them.',
    alternatives: ['Self-hosted open-source equivalents (e.g., local LLMs, OpenStreetMap)'],
    industryTrends: 'Stripe dominates online billing; AI/LLM APIs (Gemini/OpenAI/Anthropic) are now first-class architectural dependencies requiring timeouts & fallbacks.',
  },

  // ── LEVEL 1: infra ─────────────────────────────────────────────────────────
  inf_os: {
    necessity: 'required',
    whenNeeded: 'Always executes underneath servers, databases, containers, and Android phones (you rarely touch it directly on serverless).',
    alternatives: ['Serverless / managed PaaS (abstracts OS patching completely)'],
    industryTrends: 'Minimal immutable Linux images (Alpine, Distroless, Bottlerocket) and eBPF kernel telemetry are modern cloud defaults.',
  },
  inf_k8s: {
    necessity: 'optional',
    whenNeeded: 'Docker containers are recommended everywhere; full Kubernetes is needed only for multi-service scale, custom networking, or dedicated platform teams.',
    skipWhen: 'Small-to-medium teams—Cloud Run, ECS Fargate, Fly.io, or Render run the exact same Docker images with 10% of the ops burden!',
    alternatives: ['Docker Compose (single VM)', 'Cloud Run / ECS Fargate', 'PaaS (Fly.io, Render, Railway)'],
    industryTrends: 'Strong push toward "containers without Kubernetes complexity" for lean teams, while enterprises standardize on managed GKE/EKS.',
    optionsTable: {
      title: 'Container Hosting Options',
      columns: ['Docker Compose', 'Cloud Run / Fargate', 'Kubernetes (EKS/GKE)', 'PaaS (Render/Fly)'],
      rows: [
        { criterion: 'Ops Complexity', values: ['Very low (1 VM)', 'Low (serverless)', 'High (steep curve)', 'Lowest'] },
        { criterion: 'Auto-Scaling', values: ['Manual', 'Yes (0 → N)', 'Rich (HPA/Karpenter)', 'Simple rules'] },
        { criterion: 'Best For', values: ['Small VPS / side proj', 'Modern lean prod', 'Large org / multi-svc', 'Fastest MVP launch'] },
      ],
    },
  },
  inf_cloud: {
    necessity: 'recommended',
    whenNeeded: 'Needed for production security (isolating DBs in private subnets, IAM least-privilege) and repeatable environments via IaC.',
    skipWhen: 'Tiny hobby projects on a single PaaS dashboard.',
    alternatives: ['Bare-metal / VPS (Hetzner/OVH)', 'OpenTofu / Pulumi / AWS CDK'],
    industryTrends: 'Terraform/OpenTofu and CDK/Pulumi dominate IaC; private VPC DB access and short-lived OIDC IAM tokens replace long-lived access keys.',
  },
  inf_cicd: {
    necessity: 'recommended',
    whenNeeded: 'Essential for any team app to run tests automatically and deploy safely without manual SSH copying.',
    skipWhen: 'Throwaway prototypes.',
    alternatives: ['Platform Git-push deploys (Vercel/Render)', 'Self-hosted runners / Kamal'],
    industryTrends: 'GitHub Actions leads CI; ArgoCD/Flux GitOps lead Kubernetes delivery; preview environments per pull request are standard.',
    optionsTable: {
      title: 'CI/CD Tools Compared',
      columns: ['GitHub Actions', 'GitLab CI', 'ArgoCD (GitOps)'],
      rows: [
        { criterion: 'Role', values: ['Full CI + CD', 'Full CI + CD', 'K8s continuous sync'] },
        { criterion: 'Setup Effort', values: ['Very low', 'Low–Med', 'Medium (K8s only)'] },
        { criterion: 'Best For', values: ['GitHub repos', 'All-in-one GitLab', 'Multi-cluster K8s'] },
      ],
    },
  },
  inf_obs: {
    necessity: 'recommended',
    whenNeeded: 'Essential before real users depend on your app—without logs, metrics, and traces you debug production blind.',
    skipWhen: 'Pure local prototypes.',
    alternatives: ['Managed APM (Datadog/New Relic/Honeycomb)', 'Self-hosted Grafana LGTM stack', 'Simple error tracker (Sentry)'],
    industryTrends: 'OpenTelemetry (OTel) has won as the vendor-neutral telemetry standard, preventing lock-in across Grafana, Datadog, and Honeycomb.',
    optionsTable: {
      title: 'Observability Stacks',
      columns: ['OTel + Grafana', 'Datadog', 'Sentry'],
      rows: [
        { criterion: 'Focus', values: ['Metrics, logs, traces', 'Full APM + infra', 'Errors, crashes, replays'] },
        { criterion: 'Cost Model', values: ['Cheapest / OSS', 'Premium (powerful)', 'Generous + focused'] },
        { criterion: 'Best For', values: ['Vendor-neutral scale', 'Zero-ops enterprise', 'Frontend/mobile + API bugs'] },
      ],
    },
  },

  // ── LEVEL 2: inf_os ────────────────────────────────────────────────────────
  os_kernel: {
    necessity: 'required',
    whenNeeded: 'Always runs on every Linux server, container host, and Android phone.',
    alternatives: ['BSD / macOS Darwin (Apple devices)', 'Windows NT kernel', 'Unikernels / Firecracker microVMs'],
    industryTrends: 'eBPF powers next-gen zero-overhead tracing, profiling, and Cilium networking; `io_uring` accelerates ultra-high-IOPS servers.',
  },
  os_mem: {
    necessity: 'required',
    whenNeeded: 'Managed automatically by the OS—understanding Page Cache and cgroup limits prevents surprise OOM kills.',
    alternatives: ['Tuned heap flags (JVM `-Xmx`, Node `--max-old-space-size`)'],
    industryTrends: 'Container memory limits matched carefully to runtime GC heaps prevent silent throttling and restarts.',
  },
  os_net: {
    necessity: 'required',
    whenNeeded: 'Always runs beneath HTTP, TLS, WebSockets, and database sockets.',
    alternatives: ['Kernel-bypass DPDK / XDP (extreme HFT / DDoS gear only)'],
    industryTrends: 'TCP BBR congestion control and eBPF-based packet routing (Cilium) replace legacy `iptables` bottlenecks in large clusters.',
  },
  os_fs: {
    necessity: 'required',
    whenNeeded: 'Always underlies local logs, static files, and database durability (`fsync`).',
    alternatives: ['Direct network block / object storage (EBS, S3)'],
    industryTrends: 'NVMe SSDs + XFS/ext4 dominate database nodes; stateless app containers mount minimal ephemeral read-only filesystems.',
  },
};
