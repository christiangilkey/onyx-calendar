// The whiteboard's zoom: a wheel notch, a trackpad pinch and the slider (src/renderer/boards.js, app.js boardZoom).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const B = require('../src/renderer/boards.js');

const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} is not ${b}`);

test('a mouse notch zooms 10%, in or out, whatever its size or mode', () => {
  near(B.wheelZoom(-100, 0), 1.1);
  near(B.wheelZoom(100, 0), 1 / 1.1);
  near(B.wheelZoom(-120, 0), 1.1); // a wheel sending 120 a notch
  near(B.wheelZoom(-1000, 0), 1.1); // a fast spin: capped, no jump
  near(B.wheelZoom(-3, 1), 1.1); // Firefox: 3 lines
  near(B.wheelZoom(-1, 2), 1.1); // a page
  near(B.wheelZoom(0, 0), 1);
  near(B.wheelZoom(undefined), 1);
});

test('a trackpad pinch (small deltas) keeps its feel: 1% a pixel', () => {
  near(B.wheelZoom(-2, 0), Math.exp(0.02));
  near(B.wheelZoom(5, 0), Math.exp(-0.05));
  near(B.wheelZoom(-0.5, 0), Math.exp(0.005));
  // continuous at the cap
  assert.ok(B.wheelZoom(-9, 0) < B.wheelZoom(-10, 0) + 1e-12);
});

test('ten notches go from full size to about 2.6x, where one notch used to be 2.7x', () => {
  let z = 1;
  for (let i = 0; i < 10; i++) z *= B.wheelZoom(-100, 0);
  near(z, Math.pow(1.1, 10), 1e-9);
});

test('the slider is a log scale over the whole zoom range, and goes both ways', () => {
  near(B.zoomToSlider(B.ZMIN), 0);
  near(B.zoomToSlider(B.ZMAX), 1);
  near(B.sliderToZoom(0), B.ZMIN);
  near(B.sliderToZoom(1), B.ZMAX);
  near(B.sliderToZoom(0.5), Math.sqrt(B.ZMIN * B.ZMAX));
  for (const z of [0.25, 0.4, 0.55, 1, 1.7, 2.5]) near(B.sliderToZoom(B.zoomToSlider(z)), z, 1e-9);
  // the same move of the slider is the same step anywhere
  near(B.sliderToZoom(0.3) / B.sliderToZoom(0.2), B.sliderToZoom(0.9) / B.sliderToZoom(0.8));
  // out of range: held to the ends
  near(B.zoomToSlider(10), 1);
  near(B.zoomToSlider(0.01), 0);
  near(B.sliderToZoom(-1), B.ZMIN);
  near(B.sliderToZoom(7), B.ZMAX);
});

test('the board uses them: the wheel, the slider beside the board, one zoom control', () => {
  const boards = fs.readFileSync(path.join(__dirname, '../src/renderer/boards.js'), 'utf8');
  assert.match(boards, /wheelZoom\(e\.deltaY, e\.deltaMode\)/);
  assert.doesNotMatch(boards, /Math\.exp\(-e\.deltaY/);
  assert.match(boards, /zoomTo: \(z\)/);
  const app = fs.readFileSync(path.join(__dirname, '../src/renderer/app.js'), 'utf8');
  assert.equal((app.match(/class: 'wb-zoom'/g) || []).length, 1, 'one zoom control, not two');
  assert.match(app, /onCam: \(c\) => \{ syncBoardZoom\(c\.z\)/);
  assert.match(app, /'aria-label': 'Zoom'/);
});
