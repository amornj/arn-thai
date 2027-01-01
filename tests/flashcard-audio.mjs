import assert from 'node:assert/strict';
import { chromium, webkit } from 'playwright';

const base = process.argv[2] || 'http://localhost:3000';
const browser = await (process.env.BROWSER === 'webkit' ? webkit : chromium).launch({ headless: true });

async function openDeck(page, mode = 'flash', typing = false) {
  await page.goto(base);
  await page.evaluate(({ mode, typing }) => {
    selectStudent('Audio test');
    selectedDeck = { type: 'premade', subtype: 'part', level: 1, part: 1 };
    showModeSelect();
    setDeckTypingEnabled(typing);
    if (mode === 'srs') startSRSMode();
    else startFlashMode();
  }, { mode, typing });
}

async function newPage() {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    window.audioChecks = { starts: 0, live: 0, nonzero: false, finite: true, sampleRate: 0 };
    const start = AudioBufferSourceNode.prototype.start;
    const stop = AudioBufferSourceNode.prototype.stop;
    AudioBufferSourceNode.prototype.start = function (...args) {
      const checks = window.audioChecks;
      checks.starts++;
      checks.live++;
      checks.sampleRate = this.buffer.sampleRate;
      const samples = this.buffer.getChannelData(0);
      checks.nonzero ||= samples.some(sample => Math.abs(sample) > 0.001);
      checks.finite &&= samples.every(Number.isFinite);
      let ended = false;
      this.addEventListener('ended', () => { if (!ended) { ended = true; checks.live--; } });
      this.__finishCheck = () => { if (!ended) { ended = true; checks.live--; } };
      return start.apply(this, args);
    };
    AudioBufferSourceNode.prototype.stop = function (...args) {
      this.__finishCheck?.();
      return stop.apply(this, args);
    };
  });
  return { page, context, errors };
}

try {
  {
    const { page, context, errors } = await newPage();
    const models = [];
    page.on('request', request => { if (/capy\/.*(?:\.bin|\.gz)/.test(request.url())) models.push(request.url()); });
    await openDeck(page);
    assert.equal(models.length, 0, 'Opening a card must not download the model or play audio');
    assert.ok(await page.locator('#readCardButton').evaluate(el => el.getBoundingClientRect().height >= 44));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await page.locator('#readCardButton').click();
    await page.waitForFunction(() => audioChecks.starts > 0);
    assert.equal(await page.locator('#flashcard').evaluate(el => el.classList.contains('flipped')), false);
    assert.equal(models.length, 2, 'The speech and text models must load from this deployment');
    const audio = await page.evaluate(() => audioChecks);
    assert.equal(audio.sampleRate, 24000);
    assert.ok(audio.nonzero && audio.finite, 'The real model must produce audible, finite samples');
    await page.waitForFunction(() => document.getElementById('readCardButton').getAttribute('aria-pressed') === 'false');
    await page.locator('#flashcard').click();
    const previous = await page.evaluate(() => audioChecks.starts);
    await page.locator('#readCardButton').focus();
    await page.keyboard.press('Space');
    await page.waitForFunction(n => audioChecks.starts > n, previous);
    assert.equal(await page.locator('#flashcard').evaluate(el => el.classList.contains('flipped')), true, 'Space on Listen must not flip the card');
    assert.equal(models.length, 2, 'Repeated reading must reuse the loaded model');
    await page.locator('#nextButton').click();
    assert.equal(await page.evaluate(() => audioChecks.live), 0, 'Changing cards must stop all audio');
    await page.locator('#readCardButton').click();
    await page.locator('#readCardButton').click();
    assert.equal(await page.locator('#readCardButton').getAttribute('aria-pressed'), 'false');
    await page.evaluate(() => exitStudy());
    assert.equal(await page.evaluate(() => audioChecks.live), 0);
    assert.deepEqual(errors, []);
    await context.close();
    console.log('PASS: real audio, lazy loading, both faces, replay, keyboard, Stop and navigation');
  }
  {
    const { page, context, errors } = await newPage();
    await page.route('**/capy/model.bin', async route => {
      await new Promise(resolve => setTimeout(resolve, 800));
      await route.continue();
    });
    await openDeck(page);
    await page.locator('#readCardButton').click();
    await page.locator('#nextButton').click();
    await page.waitForTimeout(1800);
    assert.equal(await page.evaluate(() => audioChecks.starts), 0, 'A late response must not read the previous card');
    assert.deepEqual(errors, []);
    await context.close();
    console.log('PASS: navigation cancels audio while the model is loading');
  }
  {
    const { page, context, errors } = await newPage();
    await page.route('**/capy/model.bin', route => route.abort());
    await openDeck(page);
    await page.locator('#readCardButton').click();
    await page.waitForFunction(() => document.getElementById('cardAudioStatus').textContent.includes('try again'));
    assert.equal(await page.locator('#readCardButton').getAttribute('aria-pressed'), 'false');
    await page.unroute('**/capy/model.bin');
    await page.locator('#readCardButton').click();
    await page.waitForFunction(() => audioChecks.starts > 0);
    assert.deepEqual(errors, []);
    await context.close();
    console.log('PASS: failed model download shows an error and can be retried');
  }
  {
    const { page, context, errors } = await newPage();
    await openDeck(page, 'srs', true);
    await page.locator('#readCardButton').click();
    await page.waitForFunction(() => audioChecks.starts > 0);
    assert.equal(await page.locator('#flipButton').isDisabled(), true, 'Reading must preserve the typing lock');
    const word = await page.locator('.flashcard-front .word').textContent();
    await page.locator('#typingInput').fill(word);
    await page.locator('#typingInput').press('Enter');
    assert.equal(await page.locator('#flashcard').evaluate(el => el.classList.contains('flipped')), true);
    await page.locator('.rate-good').click();
    assert.equal(await page.evaluate(() => audioChecks.live), 0, 'SRS rating must stop audio immediately');
    await page.waitForFunction(() => !studyCardPending);
    assert.equal(await page.locator('#typingInput').inputValue(), '');
    assert.deepEqual(errors, []);
    await context.close();
    console.log('PASS: SRS rating and Thai typing practice remain functional');
  }
  {
    const { page, context, errors } = await newPage();
    await openDeck(page);
    await page.evaluate(() => exitStudy());
    await page.locator('.typing-launch').click();
    await page.getByRole('button', { name: 'No time limit', exact: true }).click();
    assert.equal(await page.evaluate(() => thaiTrainer.duration), 0);
    assert.ok((await page.locator('#trainerInstructions').textContent()).includes('No time limit'));
    await page.evaluate(() => closeThaiTyping());
    assert.equal(await page.locator('#thaiTrainer').count(), 0);
    assert.deepEqual(errors, []);
    await context.close();
    console.log('PASS: existing standalone typing mode retains No time limit');
  }
} finally {
  await browser.close();
}
