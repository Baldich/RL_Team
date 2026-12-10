import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const password = 'ProTube-e2e-password';

function uniqueToken() {
  return randomUUID().replaceAll('-', '');
}

async function register(page, email) {
  await page.getByRole('link', { name: 'Register', exact: true }).click();
  const form = page.getByRole('form', { name: 'Registration' });
  await form.getByLabel('Email').fill(email);
  await form.getByLabel('Password').fill(password);
  await form.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByText(`Signed in as ${email}`, { exact: true })).toBeVisible();
}

async function search(page, query) {
  const form = page.getByRole('form', { name: 'Search videos' });
  await form.getByRole('searchbox').fill(query);
  await form.getByRole('button', { name: 'Search', exact: true }).click();
}

test('a registered viewer can upload, find, play and comment on a video', async ({ page }, testInfo) => {
  const token = uniqueToken();
  const email = `viewer-${token}@example.com`;
  const title = `Browser test ${token}`;
  const comment = `Played this video in Chromium ${token}`;
  const login = page.getByRole('form', { name: 'Login' });

  await test.step('Register, log out and log back in through the UI', async () => {
    await page.goto('/');
    await register(page, email);
    await page.getByRole('button', { name: 'Log out' }).click();
    await expect(page.getByText(`Signed in as ${email}`, { exact: true })).toHaveCount(0);
    await page.getByRole('link', { name: 'Log in', exact: true }).click();
    await login.getByLabel('Email').fill(email);
    await login.getByLabel('Password').fill(password);
    await login.getByRole('button', { name: 'Log in', exact: true }).click();
    await expect(page.getByText(`Signed in as ${email}`, { exact: true })).toBeVisible();
  });

  await test.step('Upload a generated MP4', async () => {
    mkdirSync(testInfo.outputDir, { recursive: true });
    const clip = testInfo.outputPath('fixture.mp4');
    execFileSync('ffmpeg', [
      '-nostdin', '-v', 'error', '-f', 'lavfi', '-i', 'color=c=blue:s=64x64:d=3',
      '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', clip,
    ], { timeout: 15_000 });

    await page.getByRole('link', { name: 'Upload Video', exact: true }).click();
    const upload = page.getByRole('form', { name: 'Upload video' });
    await upload.getByLabel('Video file').setInputFiles(clip);
    await upload.getByLabel('Title').fill(title);
    await upload.getByLabel('Description').fill('Automatically generated for the delivery browser test.');
    await upload.getByRole('button', { name: 'Upload', exact: true }).click();
    await expect(page).toHaveURL(/\/videos\/\d+$/);
    await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
  });

  await test.step('Find the uploaded video by searching, then verify actual playback', async () => {
    await page.getByRole('link', { name: 'ProTube home', exact: true }).click();
    const missing = `unmatched${token}`;
    await search(page, missing);
    await expect(page.getByText(`No videos found for "${missing}".`, { exact: true })).toBeVisible();
    await search(page, token);
    await page.getByRole('link', { name: title, exact: true }).click();
    await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
    const player = page.getByLabel('Video player', { exact: true });
    await expect(player).toBeVisible();
    await expect.poll(() => player.evaluate((video) => video.currentTime)).toBeGreaterThan(0.1);
    expect(await player.evaluate((video) => video.error)).toBeNull();
  });

  await test.step('Post a comment and verify it survives a page reload', async () => {
    await page.getByRole('textbox', { name: 'Add a comment', exact: true }).fill(comment);
    await page.getByRole('button', { name: 'Post comment', exact: true }).click();
    const postedComment = page.getByText(comment, { exact: true });
    await expect(postedComment).toBeVisible();
    await page.reload();
    await expect(postedComment).toBeVisible();
  });
});

test('analytics works from the menu, a direct URL and a refresh while preserving authentication', async ({ page }) => {
  expect((await page.goto('/analytics'))?.status()).toBe(200);
  await expect(page.getByRole('heading', { name: 'Log in', exact: true })).toBeVisible();
  await expect(page).toHaveURL(/\/login$/);
  expect((await page.request.get('/api/analytics')).status()).toBe(401);

  await register(page, `creator-${uniqueToken()}@example.com`);
  const analytics = page.getByRole('heading', { name: 'My analytics', exact: true });
  await page.getByRole('link', { name: 'My analytics', exact: true }).click();
  await expect(analytics).toBeVisible();
  await expect(page).toHaveURL(/\/analytics$/);

  expect((await page.goto('/analytics'))?.status()).toBe(200);
  await expect(analytics).toBeVisible();
  expect((await page.reload())?.status()).toBe(200);
  await expect(analytics).toBeVisible();
});
