import assert from 'node:assert/strict';
import test from 'node:test';
import { loadAnalytics, noticeKey, noticeText } from '../src/analytics.ts';

const meta = (analytics) => ({ counts: {}, sources: [], caveats: [], site: { operator: null, contact: null, footer_links: [], llm: null, analytics } });
const umami = { src: 'https://stats.example.org/script.js', website_id: 'site-1' };

/** The three document methods the loader uses, recording what it adds. */
function page() {
  const added = [];
  return {
    added,
    getElementById: (id) => added.find((s) => s.id === id) ?? null,
    createElement: () => ({ dataset: {} }),
    head: { appendChild: (s) => added.push(s) },
  };
}

test('no visit counter is loaded unless the deployer configured one', () => {
  const doc = page();
  loadAnalytics(meta(null), doc);
  assert.equal(doc.added.length, 0);
});

test('the configured counter is loaded with its website id and without query strings', () => {
  const doc = page();
  loadAnalytics(meta(umami), doc);
  assert.equal(doc.added.length, 1);
  assert.equal(doc.added[0].src, umami.src);
  assert.equal(doc.added[0].dataset.websiteId, 'site-1');
  assert.equal(doc.added[0].dataset.excludeSearch, 'true');
});

test('React running the effect twice still counts a visit once', () => {
  const doc = page();
  loadAnalytics(meta(umami), doc);
  loadAnalytics(meta(umami), doc);
  assert.equal(doc.added.length, 1);
});

test('the notice mentions visit counting only where visits are counted', () => {
  assert.match(noticeText(meta(umami)), /visits are counted/i);
  assert.doesNotMatch(noticeText(meta(null)), /visits/i);
});

test('someone who dismissed the notice before visits were counted sees it again', () => {
  assert.notEqual(noticeKey(meta(umami)), noticeKey(meta(null)));
});
