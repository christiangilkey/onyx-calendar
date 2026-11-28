// 1.149.0: a note on the wake-up screen; the phone may change its alarms; its own screens fed with the PC off.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const D = require('../src/main/dayalarms');

const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

test('the note is kept with the wake-up alarm: plain text, trimmed, at most 600 characters', () => {
  const s = D.settingsOf({ dayAlarms: { wake: { on: true, at: '06:00', note: '  Phone on the desk.\r\nWater first.  ' } } });
  assert.equal(s.wake.note, 'Phone on the desk.\nWater first.');
  assert.equal(s.sleep.note, '');
  assert.equal(D.noteOf('x'.repeat(900)).length, D.NOTE_MAX);
  assert.equal(D.noteOf(42), '');
});

test('the note goes to the phone with the alarm, and its screen shows it above the plan', () => {
  const app = read('src/renderer/app.js');
  assert.match(app, /why: 'alarm', \.\.\.\(days\[k\]\.note \? \{ note: days\[k\]\.note \} : \{\}\)/);
  assert.match(app, /class: 'day-alarm-note'/);
  const java = read('mobile/android/app/src/main/java/com/onyxcalendar/app/AlarmActivity.java');
  assert.match(java, /static String noteOf\(Context ctx, String kind\)/);
  assert.match(java, /"YOUR NOTE"/);
  assert.ok(java.indexOf('root.addView(noteCard(note), cp)') < java.indexOf('root.addView(card, cp);'), 'the note comes before the plan');
});

test('the phone may change the wake-up and bedtime alarms (1.148.0 dropped them)', () => {
  assert.match(read('src/main/api.js'), /const PHONE_SETTINGS = \[[^\]]*'dayAlarms'/);
});

test('with the PC out of reach, the app hands the lock screen and widgets the phone\'s own copy', () => {
  const remote = read('src/renderer/remote.js');
  assert.match(remote, /engine\.call\('native:feed'/);
  assert.match(remote, /if \(!own \|\| \(conn && online\)\) return null;/, 'only when the PC does not answer');
  const plugin = read('mobile/android/app/src/main/java/com/onyxcalendar/app/OnyxWidgetPlugin.java');
  assert.match(plugin, /public void feed\(PluginCall call\)/);
  assert.match(plugin, /public void feedRange\(PluginCall call\)/);
  for (const f of ['LauncherData.java', 'WidgetData.java']) {
    const java = read(`mobile/android/app/src/main/java/com/onyxcalendar/app/${f}`);
    assert.match(java, /static void feed\(Context ctx, JSONObject data\)/, f);
    assert.match(java, /if \(!fedLately\(ctx\)\) prefs\(ctx\)\.edit\(\)\.putString\("error"/, `${f}: no "can't reach the PC" while fed`);
  }
});
