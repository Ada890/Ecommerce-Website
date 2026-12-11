import { expect, test } from '@playwright/test';

test.describe('Smoke — public pages', () => {
    test('home page renders brand hero', async ({ page }) => {
        await page.goto('/');
        await expect(page).toHaveTitle(/NavBharat Khadi/);
        await expect(page.getByRole('heading', { level: 1, name: /woven by hand/i })).toBeVisible();
        await expect(page.getByRole('link', { name: /all products/i }).first()).toBeVisible();
    });

    test('login page shows form and links to signup', async ({ page }) => {
        await page.goto('/login');
        await expect(page.getByLabel('Email')).toBeVisible();
        await expect(page.getByRole('textbox', { name: 'Password' })).toBeVisible();
        await expect(page.getByRole('button', { name: 'Login', exact: true })).toBeVisible();
        await expect(page.getByRole('link', { name: /sign up/i })).toBeVisible();
    });

    test('signup page renders all fields', async ({ page }) => {
        await page.goto('/signup');
        await expect(page.getByRole('textbox', { name: 'Name' })).toBeVisible();
        await expect(page.getByRole('textbox', { name: 'Phone Number' })).toBeVisible();
        await expect(page.getByRole('textbox', { name: 'Email' })).toBeVisible();
        await expect(page.locator('#password')).toBeVisible();
        await expect(page.locator('#confirmPassword')).toBeVisible();
    });

    test('protected routes redirect guests to login', async ({ page }) => {
        await page.addInitScript(() => localStorage.removeItem('user'));
        await page.goto('/orders');
        await expect(page).toHaveURL(/\/login$/);
    });

    test('unknown route shows not-found page', async ({ page }) => {
        await page.goto('/this-page-does-not-exist');
        await expect(page.getByText(/404|not found/i).first()).toBeVisible();
    });

    test('robots.txt is served', async ({ request }) => {
        const res = await request.get('/robots.txt');
        expect(res.status()).toBe(200);
        expect(await res.text()).toContain('Sitemap');
    });
});

test.describe('Catalogue interactions', () => {
    test('skip link is the first Tab stop', async ({ page }) => {
        await page.goto('/');
        await page.keyboard.press('Tab');
        await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused();
    });

    test('product cards expose a link with sibling actions, not nested buttons', async ({ page }) => {
        await page.goto('/allproducts');
        await expect(page.locator('article a[href^="/productInfo/"]').first()).toBeVisible();
        expect(await page.locator('article a button').count()).toBe(0);
        await expect(page.locator('article button[aria-pressed]').first()).toBeVisible();
        await expect(page.locator('article button[aria-label*="to cart"]').first()).toBeVisible();
    });

    test('search filters the catalogue and announces the result count', async ({ page }) => {
        await page.goto('/allproducts');
        await expect(page.locator('article').first()).toBeVisible();
        const initialCount = await page.locator('article').count();
        expect(initialCount).toBeGreaterThan(1);

        await page.getByLabel('Search products').fill('kurta');
        await expect
            .poll(async () => page.locator('article').count())
            .toBeLessThan(initialCount);
        await expect(
            page.locator('section[aria-label="Product catalogue"] p[role="status"]'),
        ).toContainText(/results?/);

        await page.getByRole('button', { name: 'Clear search' }).click();
        await expect(page.locator('article')).toHaveCount(initialCount);
    });

    test('sorting by price ascending orders the first cards', async ({ page }) => {
        await page.goto('/allproducts');
        await expect(page.locator('article').first()).toBeVisible();
        await page.getByLabel('Sort', { exact: true }).selectOption('price-asc');
        await page.waitForTimeout(500);

        const prices = await page.locator('article').evaluateAll(articles =>
            articles
                .slice(0, 3)
                .map(article =>
                    Number(article.textContent?.match(/₹([\d,]+)/)?.[1].replace(/,/g, '')),
                ),
        );
        expect(prices).toHaveLength(3);
        expect(prices[0]).toBeLessThanOrEqual(prices[1] ?? 0);
        expect(prices[1]).toBeLessThanOrEqual(prices[2] ?? 0);
    });

    test('mobile filter dialog opens and closes with Escape', async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 844 });
        await page.goto('/allproducts');
        await page.getByRole('button', { name: /Filters/ }).first().click();
        await expect(page.locator('dialog[open]')).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(page.locator('dialog[open]')).toHaveCount(0);
    });

    test('opening a product records a guest recent view shown on Home', async ({ page }) => {
        await page.goto('/allproducts');
        const href = await page.locator('a[href^="/productInfo/"]').first().getAttribute('href');
        expect(href).toBeTruthy();
        const productId = href?.split('/').pop();

        await page.goto(href as string);
        await expect
            .poll(async () =>
                page.evaluate<number>(() => {
                    try {
                        const parsed: unknown = JSON.parse(
                            localStorage.getItem('navbharat:recentViews:guest') || '[]',
                        );
                        return Array.isArray(parsed) ? parsed.length : 0;
                    } catch {
                        return 0;
                    }
                }),
            )
            .toBeGreaterThan(0);

        const firstStoredId = await page.evaluate<string | undefined>(() => {
            const parsed: unknown = JSON.parse(
                localStorage.getItem('navbharat:recentViews:guest') || '[]',
            );
            const first = Array.isArray(parsed) ? (parsed[0] as { id?: string } | undefined) : undefined;
            return first?.id;
        });
        expect(firstStoredId).toBe(productId);

        await page.goto('/');
        await expect(page.getByRole('heading', { name: 'Recent views' })).toBeVisible();
    });
});