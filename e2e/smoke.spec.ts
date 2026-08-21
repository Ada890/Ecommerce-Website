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
