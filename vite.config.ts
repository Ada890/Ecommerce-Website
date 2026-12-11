import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';
import { fileURLToPath } from 'url';

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const SITE_URL = 'https://navbharat-khadi.web.app';

interface SitemapEntry {
    loc: string;
    changefreq: 'daily' | 'weekly' | 'monthly' | 'yearly';
    priority: string;
    lastmod?: string;
}

const CORE_ROUTES: SitemapEntry[] = [
    { loc: '/', changefreq: 'daily', priority: '1.0' },
    { loc: '/allproducts', changefreq: 'daily', priority: '0.9' },
    { loc: '/about-us', changefreq: 'monthly', priority: '0.6' },
    { loc: '/terms-and-conditions', changefreq: 'yearly', priority: '0.3' },
];

const escapeXml = (value: string) =>
    value.replace(/[<>&'"]/g, char => {
        switch (char) {
            case '<': return '&lt;';
            case '>': return '&gt;';
            case '&': return '&amp;';
            case "'": return '&apos;';
            default: return '&quot;';
        }
    });

const renderSitemap = (entries: SitemapEntry[]) => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
    .map(
        ({ loc, changefreq, priority, lastmod }) => `  <url>
    <loc>${escapeXml(`${SITE_URL}${loc}`)}</loc>
${lastmod ? `    <lastmod>${lastmod}</lastmod>\n` : ''}    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`,
    )
    .join('\n')}
</urlset>
`;

interface FirestoreDocument {
    name: string;
    fields?: {
        time?: { timestampValue?: string };
        category?: { stringValue?: string };
    };
}

const toSlug = (value: string) =>
    value
        .trim()
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9-]/g, '');

/**
 * Reads the public catalogue from the Firestore REST API at build time and emits
 * a sitemap containing every product and category URL. Falls back to the core
 * routes when the network or credentials are unavailable, so builds never fail.
 */
async function fetchCatalogueEntries(projectId: string, apiKey: string): Promise<SitemapEntry[]> {
    const endpoint =
        `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/products` +
        `?pageSize=300&key=${apiKey}&mask.fieldPaths=time&mask.fieldPaths=category`;

    const response = await fetch(endpoint);
    if (!response.ok) throw new Error(`Firestore REST responded ${response.status}`);

    const payload = (await response.json()) as { documents?: FirestoreDocument[] };
    const docs = payload.documents ?? [];

    const products: SitemapEntry[] = docs.flatMap(doc => {
        const id = doc.name.split('/').pop();
        if (!id) return [];
        const lastmod = doc.fields?.time?.timestampValue?.slice(0, 10);
        return [{ loc: `/productInfo/${id}`, changefreq: 'weekly' as const, priority: '0.8', lastmod }];
    });

    const categories = new Set<string>();
    for (const doc of docs) {
        const category = doc.fields?.category?.stringValue;
        if (category) categories.add(category);
    }

    const categoryEntries: SitemapEntry[] = [...categories].map(category => ({
        loc: `/category/${toSlug(category)}`,
        changefreq: 'weekly',
        priority: '0.7',
    }));

    return [...products, ...categoryEntries];
}

function sitemapPlugin(env: Record<string, string>): Plugin {
    let entries: SitemapEntry[] = CORE_ROUTES;

    return {
        name: 'khadi-sitemap',
        apply: 'build',
        async buildStart() {
            const projectId = env.VITE_FIREBASE_PROJECT_ID;
            const apiKey = env.VITE_FIREBASE_API_KEY;
            if (!projectId || !apiKey) {
                this.warn('Sitemap: Firestore env vars missing — emitting core routes only.');
                return;
            }

            try {
                const catalogue = await fetchCatalogueEntries(projectId, apiKey);
                if (catalogue.length > 0) entries = [...CORE_ROUTES, ...catalogue];
            } catch (error) {
                this.warn(
                    `Sitemap: could not read the catalogue (${error instanceof Error ? error.message : String(error)}) — emitting core routes only.`,
                );
            }
        },
        generateBundle() {
            this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: renderSitemap(entries) });
        },
    };
}

/** Keep vendor code in stable, cacheable chunks instead of one giant bundle. */
const manualChunks = (id: string): string | undefined => {
    if (!id.includes('node_modules')) return undefined;
    if (id.includes('firebase') || id.includes('@firebase')) return 'firebase';
    if (id.includes('react-router')) return 'router';
    if (id.includes('@reduxjs') || id.includes('react-redux') || id.includes('redux')) return 'state';
    if (id.includes('react-dom') || id.includes('/react/') || id.includes('scheduler')) return 'react';
    return 'vendor';
};

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, rootDir, '');

    return {
        plugins: [react(), tailwindcss(), sitemapPlugin(env)],
        resolve: {
            dedupe: ['react', 'react-dom'],
            alias: {
                '@components': path.resolve(rootDir, 'src/components'),
                '@assets': path.resolve(rootDir, 'src/assets'),
                '@context': path.resolve(rootDir, 'src/context'),
                '@/firebase': path.resolve(rootDir, 'src/firebase'),
                '@utility': path.resolve(rootDir, 'src/utility'),
                '@pages': path.resolve(rootDir, 'src/pages'),
                '@redux': path.resolve(rootDir, 'src/redux'),
                '@constants': path.resolve(rootDir, 'src/constants'),
                '@services': path.resolve(rootDir, 'src/services'),
                '@hooks': path.resolve(rootDir, 'src/hooks'),
                '@/types': path.resolve(rootDir, 'src/types'),
                '@': path.resolve(rootDir, 'src'),
            },
        },
        server: {
            port: 5173,
            strictPort: false,
        },
        preview: {
            port: 4173,
        },
        optimizeDeps: {
            include: ['react', 'react-dom', 'react-router-dom', 'react-redux'],
        },
        build: {
            outDir: 'dist',
            target: 'es2020',
            cssCodeSplit: true,
            sourcemap: false,
            chunkSizeWarningLimit: 900,
            rollupOptions: {
                output: { manualChunks },
            },
        },
    };
});