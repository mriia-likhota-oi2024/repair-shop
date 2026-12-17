import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculatePrice, estimateDays, MIN_PRICE } from '../src/services/pricing.js';

test('базовий розрахунок без коефіцієнтів', () => {
  const { price } = calculatePrice({ basePrice: 200, garmentCoef: 1, complexity: 1, urgent: false, quantity: 1 });
  assert.equal(price, 200);
});

test('усі коефіцієнти: 200·1.2·1.3·1.5·1 = 468', () => {
  const { price, breakdown } = calculatePrice({ basePrice: 200, garmentCoef: 1.2, complexity: 2, urgent: true, quantity: 1 });
  assert.equal(price, 468);
  assert.equal(breakdown.urgencyCoef, 1.5);
});

test('кількість множить вартість', () => {
  assert.equal(calculatePrice({ basePrice: 100, garmentCoef: 1, quantity: 3 }).price, 300);
});

test('мінімальне замовлення', () => {
  assert.equal(calculatePrice({ basePrice: 10, garmentCoef: 1 }).price, MIN_PRICE);
});

test('округлення вгору до гривні', () => {
  assert.equal(calculatePrice({ basePrice: 90, garmentCoef: 1.1, complexity: 2 }).price, 129); // 128.7
});

test('некоректні вхідні дані', () => {
  assert.throws(() => calculatePrice({ basePrice: 100, garmentCoef: 1, complexity: 5 }), RangeError);
  assert.throws(() => calculatePrice({ basePrice: 100, garmentCoef: 1, quantity: 0 }), RangeError);
  assert.throws(() => calculatePrice({ basePrice: -1, garmentCoef: 1 }), RangeError);
});

test('оцінка терміну', () => {
  assert.equal(estimateDays(4, 1, false), 4);
  assert.equal(estimateDays(4, 3, false), 6);
  assert.equal(estimateDays(4, 1, true), 2);
  assert.equal(estimateDays(1, 1, true), 1);
});
