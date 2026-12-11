import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';

const password = 'ProTube-e2e-password';
const fixture = fileURLToPath(new URL('../../store/0.mp4', import.meta.url));

function uniqueToken() {
  return randomUUID().replaceAll('-', '');
}

async function register(page, email) {
  await page.goto('/register');
  const form = page.getByRole('form', { name: 'Registration' });
  await form.getByLabel('Email').fill(email);
  await form.getByLabel('Password').fill(password);
  await form.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByText(`Signed in as ${email}`, { exact: true })).toBeVisible();
}

async function login(page, email) {
  await page.goto('/login');
  const form = page.getByRole('form', { name: 'Login' });
  await form.getByLabel('Email').fill(email);
  await form.getByLabel('Password').fill(password);
  await form.getByRole('button', { name: 'Log in', exact: true }).click();
  await expect(page.getByText(`Signed in as ${email}`, { exact: true })).toBeVisible();
}

async function logout(page) {
  await page.getByRole('button', { name: 'Log out' }).click();
  await expect(page.getByText(/Signed in as /)).toHaveCount(0);
}

async function search(page, query) {
  const form = page.getByRole('form', { name: 'Search videos' });
  await form.getByRole('searchbox').fill(query);
  await form.getByRole('button', { name: 'Search', exact: true }).click();
}

async function upload(page, title, description = 'Uploaded by the delivery browser test.') {
  await page.goto('/upload');
  const form = page.getByRole('form', { name: 'Upload video' });
  await form.getByLabel('Video file').setInputFiles(fixture);
  await form.getByLabel('Title').fill(title);
  await form.getByLabel('Description').fill(description);
  await form.getByRole('button', { name: 'Upload', exact: true }).click();
  await expect(page).toHaveURL(/\/videos\/\d+$/);
  await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
  return Number(page.url().match(/\/videos\/(\d+)$/)?.[1]);
}

test('registration, duplicate registration and login failures are handled correctly', async ({ page }) => {
  const token = uniqueToken();
  const email = `auth-${token}@example.com`;

  await page.goto('/register');
  let form = page.getByRole('form', { name: 'Registration' });
  await form.getByLabel('Email').fill('not-an-email');
  await form.getByLabel('Password').fill('short');
  await form.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByText('Enter a valid email address.', { exact: true })).toBeVisible();
  await expect(page.getByText('Password must contain at least 8 characters.', { exact: true })).toBeVisible();

  await form.getByLabel('Email').fill(email);
  await form.getByLabel('Password').fill(password);
  await form.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByText(`Signed in as ${email}`, { exact: true })).toBeVisible();
  await logout(page);

  await page.goto('/login');
  form = page.getByRole('form', { name: 'Login' });
  await form.getByLabel('Email').fill(email);
  await form.getByLabel('Password').fill('wrong-password');
  await form.getByRole('button', { name: 'Log in', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Invalid email or password.');

  await page.goto('/register');
  form = page.getByRole('form', { name: 'Registration' });
  await form.getByLabel('Email').fill(email);
  await form.getByLabel('Password').fill(password);
  await form.getByRole('button', { name: 'Create account' }).click();
  await expect(form.locator('#email-error')).toHaveText('This email is already registered.');
});

test('private routes redirect visitors and invalid uploads do not create videos', async ({ page }) => {
  await page.goto('/upload');
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole('heading', { name: 'Log in', exact: true })).toBeVisible();

  const email = `upload-${uniqueToken()}@example.com`;
  await register(page, email);
  await page.goto('/upload');
  const form = page.getByRole('form', { name: 'Upload video' });
  await form.getByLabel('Title').fill('Invalid upload');
  await form.getByLabel('Description').fill('This upload must be rejected.');
  await form.getByRole('button', { name: 'Upload', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Select a non-empty MP4 video');

  await page.goto('/analytics');
  await expect(page.getByRole('heading', { name: 'My analytics', exact: true })).toBeVisible();
  await expect(page.getByText('You have not uploaded any videos yet.', { exact: true })).toBeVisible();
});

test('owner can upload, edit metadata, search, play, comment, reply, like and view analytics', async ({ page }) => {
  test.setTimeout(180_000);
  const token = uniqueToken();
  const email = `owner-${token}@example.com`;
  const title = `Browser test ${token}`;
  const comment = `Played this video in Chromium ${token}`;
  const reply = `Nested reply ${token}`;

  await register(page, email);
  const videoId = await upload(page, title);

  await test.step('edit profile', async () => {
    await page.getByRole('link', { name: 'My profile', exact: true }).click();
    const profile = page.getByRole('form', { name: 'Edit profile' });
    await profile.getByLabel('Display name').fill(`Browser owner ${token}`);
    await profile.getByLabel('Description').fill('Profile persisted by the browser E2E suite.');
    await profile.getByRole('button', { name: 'Save profile' }).click();
    await expect(profile.getByRole('status')).toContainText('Profile saved.');
    await expect(page.getByRole('heading', { name: `Browser owner ${token}`, exact: true })).toBeVisible();
  });

  await test.step('edit owned video metadata and deny ownership is respected', async () => {
    await page.goto(`/videos/${videoId}`);
    const metadata = page.getByRole('form', { name: 'Edit video metadata' });
    await metadata.getByLabel('Description').fill('Metadata updated by the owner.');
    await metadata.getByLabel('Category').fill('Browser testing');
    await metadata.getByLabel('Tags').fill('e2e, playback, owner');
    await metadata.getByRole('button', { name: 'Save metadata' }).click();
    await expect(metadata.getByRole('status')).toContainText('Video metadata saved.');
    await expect(page.getByRole('paragraph').filter({ hasText: 'Metadata updated by the owner.' })).toBeVisible();
    await expect(page.getByText('Category: Browser testing', { exact: true })).toBeVisible();
    await expect(page.getByText('Tags: e2e, playback, owner', { exact: true })).toBeVisible();
  });

  await test.step('search, empty state and real playback', async () => {
    await page.goto('/');
    const missing = `unmatched-${token}`;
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

  await test.step('post, reply, like and unlike', async () => {
    await page.getByRole('textbox', { name: 'Add a comment', exact: true }).fill(comment);
    await page.getByRole('button', { name: 'Post comment', exact: true }).click();
    const root = page.getByRole('article').filter({ hasText: comment });
    await expect(root).toBeVisible();
    await root.getByRole('button', { name: 'Reply', exact: true }).click();
    const replyForm = page.getByRole('form', { name: /^Reply to / });
    await replyForm.getByRole('textbox').fill(reply);
    await replyForm.getByRole('button', { name: 'Post reply', exact: true }).click();
    await expect(page.getByText(reply, { exact: true })).toBeVisible();
    await root.getByRole('button', { name: 'Like', exact: true }).click();
    await expect(root.getByRole('button', { name: 'Unlike', exact: true })).toBeVisible();
    await expect(root.getByText('1 likes', { exact: true })).toBeVisible();
    await root.getByRole('button', { name: 'Unlike', exact: true }).click();
    await expect(root.getByRole('button', { name: 'Like', exact: true })).toBeVisible();
    await root.getByRole('button', { name: 'Like', exact: true }).click();
  });

  await test.step('persist comment and discussion after reload', async () => {
    await page.reload();
    await expect(page.getByText(comment, { exact: true })).toBeVisible();
    await expect(page.getByText(reply, { exact: true })).toBeVisible();
    await expect(page.getByRole('article').filter({ hasText: comment }).getByRole('button', { name: 'Unlike' })).toBeVisible();
  });

  await test.step('view analytics with uploaded video metrics', async () => {
    await page.getByRole('link', { name: 'My analytics', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'My analytics', exact: true })).toBeVisible();
    await expect(page.getByRole('table', { name: 'Performance of my videos' })).toContainText(title);
  });

  await test.step('public profile hides edit controls after logout', async () => {
    await page.goto('/profile');
    const publicLink = page.getByRole('link', { name: 'Public profile', exact: true });
    const publicUrl = await publicLink.getAttribute('href');
    expect(publicUrl).toMatch(/^\/users\/\d+$/);
    await logout(page);
    await page.goto(publicUrl);
    await expect(page.getByRole('heading', { name: `Browser owner ${token}`, exact: true })).toBeVisible();
    await expect(page.getByRole('form', { name: 'Edit profile' })).toHaveCount(0);
  });
});

test('non-owner cannot see the metadata editor and visitors cannot mutate comments', async ({ page }) => {
  test.setTimeout(180_000);
  const ownerToken = uniqueToken();
  const ownerEmail = `owner-${ownerToken}@example.com`;
  await register(page, ownerEmail);
  const videoId = await upload(page, `Ownership test ${ownerToken}`);
  await logout(page);

  await page.goto(`/videos/${videoId}`);
  await expect(page.getByRole('textbox', { name: 'Add a comment', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Log in to comment', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Log in to comment', exact: true }).click();
  await expect(page).toHaveURL(/\/login$/);

  const viewerEmail = `viewer-${uniqueToken()}@example.com`;
  await register(page, viewerEmail);
  await page.goto(`/videos/${videoId}`);
  await expect(page.getByRole('form', { name: 'Edit video metadata' })).toHaveCount(0);

  await page.goto('/profile');
  const publicLink = page.getByRole('link', { name: 'Public profile', exact: true });
  const ownUrl = await publicLink.getAttribute('href');
  expect(ownUrl).toMatch(/^\/users\/\d+$/);
});

test('missing video and analytics deep links preserve expected states', async ({ page }) => {
  expect((await page.goto('/videos/999999999'))?.status()).toBe(200);
  await expect(page.getByRole('heading', { name: 'Video not found', exact: true })).toBeVisible();

  expect((await page.goto('/analytics'))?.status()).toBe(200);
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole('heading', { name: 'Log in', exact: true })).toBeVisible();
  expect((await page.request.get('/api/analytics')).status()).toBe(401);

  await page.goto('/login');
  await expect(page.getByRole('heading', { name: 'Log in', exact: true })).toBeVisible();
});
