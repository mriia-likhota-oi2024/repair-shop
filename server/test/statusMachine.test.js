import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canTransition, allowedTransitions, assertTransition } from '../src/services/statusMachine.js';

test('повний ланцюжок майстра', () => {
  assert.ok(canTransition('new', 'assessment', 'master'));
  assert.ok(canTransition('assessment', 'in_progress', 'master'));
  assert.ok(canTransition('in_progress', 'ready', 'master'));
  assert.ok(canTransition('ready', 'issued', 'master'));
});

test('клієнт не може просувати заявку', () => {
  assert.equal(canTransition('new', 'assessment', 'client'), false);
  assert.equal(canTransition('in_progress', 'ready', 'client'), false);
});

test('клієнт може скасувати до початку роботи, але не після', () => {
  assert.ok(canTransition('new', 'cancelled', 'client'));
  assert.ok(canTransition('approval', 'cancelled', 'client'));
  assert.equal(canTransition('in_progress', 'cancelled', 'client'), false);
  assert.ok(canTransition('in_progress', 'cancelled', 'master'));
});

test('заборонені стрибки та вихід із кінцевих статусів', () => {
  assert.equal(canTransition('new', 'ready', 'master'), false);
  assert.equal(canTransition('issued', 'new', 'master'), false);
  assert.equal(canTransition('cancelled', 'new', 'master'), false);
});

test('погодження доступне лише через system (пропозиції)', () => {
  assert.equal(canTransition('assessment', 'approval', 'master'), false);
  assert.ok(canTransition('assessment', 'approval', 'system'));
  assert.ok(canTransition('approval', 'in_progress', 'system'));
});

test('allowedTransitions і assertTransition', () => {
  assert.deepEqual(allowedTransitions('new', 'client'), ['cancelled']);
  assert.throws(() => assertTransition('new', 'issued', 'master'), /недопустимий/);
});
