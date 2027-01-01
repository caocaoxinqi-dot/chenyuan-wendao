import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openGame, startFresh } from '../tests/v60-helpers.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'reports', 'ux', '08-integration', 'before');
fs.mkdirSync(outDir, { recursive:true });

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const game = await openGame({ viewport:{ width:390, height:844 } });

try {
  await startFresh(game.page);
  await game.page.waitForFunction(
    () => !document.documentElement.classList.contains('v10-curtain-on'),
    null,
    { timeout:6000 }
  ).catch(() => {});
  await game.page.waitForTimeout(180);

  const evidence = await game.page.evaluate(() => {
    const bookBefore = (state.mingTu && Array.isArray(state.mingTu.book)) ? state.mingTu.book.length : 0;
    const firstChoiceBeforeTick = !!(window.V5Guide && V5Guide.stepDone(state, 'firstChoice'));
    if (window.V5Guide && V5Guide.tick) V5Guide.tick(state);
    const guideAfterTick = state.v5plus && state.v5plus.guide && state.v5plus.guide.steps
      ? JSON.parse(JSON.stringify(state.v5plus.guide.steps))
      : {};
    const buttons = [...document.querySelectorAll('[data-v4="chooseScene"]')];
    const describeButton = button => {
      if (!button) return null;
      return {
        text:(button.innerText || '').trim().slice(0, 80),
        dataV4:button.getAttribute('data-v4') || '',
        dataIdx:button.getAttribute('data-idx') || '',
        dataV10Ui:button.getAttribute('data-v10ui') || '',
        id:button.id || '',
        className:typeof button.className === 'string' ? button.className : ''
      };
    };
    const points = button => {
      const rect = button.getBoundingClientRect();
      const left = Math.max(0, rect.left + 8);
      const right = Math.min(innerWidth - 1, rect.right - 8);
      const top = Math.max(0, rect.top + 4);
      const bottom = Math.min(innerHeight - 1, rect.bottom - 4);
      const middleX = (left + right) / 2;
      const middleY = (top + bottom) / 2;
      return {
        center:[middleX, middleY],
        top:[middleX, top],
        bottom:[middleX, bottom],
        left:[left, middleY],
        right:[right, middleY],
        topLeft:[left, top],
        topRight:[right, top],
        bottomLeft:[left, bottom],
        bottomRight:[right, bottom]
      };
    };
    const choices = buttons.map((button, index) => {
      const rect = button.getBoundingClientRect();
      const hits = {};
      for (const [name, pair] of Object.entries(points(button))) {
        const element = document.elementFromPoint(pair[0], pair[1]);
        const nearestButton = element && element.closest ? element.closest('button') : null;
        hits[name] = {
          x:Math.round(pair[0] * 10) / 10,
          y:Math.round(pair[1] * 10) / 10,
          hitTag:element ? element.tagName : '',
          hitClass:element && typeof element.className === 'string' ? element.className : '',
          nearestButton:describeButton(nearestButton),
          ownButton:nearestButton === button
        };
      }
      return {
        index,
        label:(button.innerText || '').trim().slice(0, 80),
        rect:{
          top:Math.round(rect.top * 10) / 10,
          bottom:Math.round(rect.bottom * 10) / 10,
          left:Math.round(rect.left * 10) / 10,
          right:Math.round(rect.right * 10) / 10,
          width:Math.round(rect.width * 10) / 10,
          height:Math.round(rect.height * 10) / 10
        },
        hits,
        allPointsOwn:Object.values(hits).every(row => row.ownButton)
      };
    });
    const kicker = document.querySelector('[data-page="mingtu"] .v6-kicker');
    return {
      version:window.CY_VERSION,
      build:window.CY_BUILD,
      viewport:{ width:innerWidth, height:innerHeight },
      kicker:kicker ? kicker.innerText : '',
      birthFoldShown:!!(kicker && /第\s*2\s*折/.test(kicker.innerText)),
      bookBefore,
      bookSample:(state.mingTu && state.mingTu.book || []).slice(0, 2),
      firstChoiceBeforeTick,
      firstChoiceAfterTick:!!V5Guide.stepDone(state, 'firstChoice'),
      guideAfterTick,
      overflow:Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > innerWidth + 1,
      fixedMainNavs:[...document.querySelectorAll('body *')].filter(element => {
        const position = getComputedStyle(element).position;
        const rect = element.getBoundingClientRect();
        return (position === 'fixed' || position === 'sticky') && rect.height > 20 &&
          element.querySelector('[data-nav]') && rect.width > innerWidth * 0.6;
      }).map(element => element.id || element.className),
      choices
    };
  });

  evidence.capturedAt = new Date().toISOString();
  evidence.pageErrors = [...game.errors];
  await game.page.screenshot({
    path:path.join(outDir, 'birth-390x844.png'),
    fullPage:false
  });
  fs.writeFileSync(
    path.join(outDir, 'baseline-startup.json'),
    JSON.stringify(evidence, null, 2) + '\n',
    'utf8'
  );
  console.log(JSON.stringify({
    kicker:evidence.kicker,
    bookBefore:evidence.bookBefore,
    firstChoiceBeforeTick:evidence.firstChoiceBeforeTick,
    firstChoiceAfterTick:evidence.firstChoiceAfterTick,
    thirdChoice:evidence.choices[2] && evidence.choices[2].hits,
    pageErrors:evidence.pageErrors
  }, null, 2));
} finally {
  await Promise.race([game.close().catch(() => {}), sleep(1500)]);
  process.exit(0);
}
