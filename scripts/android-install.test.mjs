import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseDevices, parseUsers, parseWebView, pickDevice } from './android-devices.mjs';

test('Liest Geräte, Profile und das Browserfenster', () => {
  assert.deepEqual(parseDevices('List of devices attached\r\nG0001\tdevice\r\nG0002\tunauthorized\r\n\r\n'), [{ id: 'G0001', state: 'device' }, { id: 'G0002', state: 'unauthorized' }]);
  assert.deepEqual(parseUsers('Users:\n\tUserInfo{0:Alex:c13} running\n\tUserInfo{10:Robin:1030}\n'), [0, 10]);
  assert.equal(parseWebView('  Current WebView package (name, version): (com.example.webview, 118.0.1)'), 'com.example.webview, 118.0.1');
  assert.equal(parseWebView(''), null);
});

test('Nimmt genau ein bereites Gerät und erklärt sonst, was fehlt', () => {
  const ready = { id: 'A', state: 'device' };
  assert.equal(pickDevice([ready]), 'A');
  assert.equal(pickDevice([ready, { id: 'B', state: 'device' }], 'B'), 'B');
  assert.throws(() => pickDevice([]), /USB-Debugging/);
  assert.throws(() => pickDevice([ready, { id: 'B', state: 'device' }]), /Mehrere Geräte/);
  assert.throws(() => pickDevice([{ id: 'A', state: 'unauthorized' }]), /Zulassen/);
  assert.throws(() => pickDevice([{ id: 'A', state: 'offline' }]), /nicht bereit/);
});
