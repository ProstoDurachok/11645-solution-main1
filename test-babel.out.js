"use strict";

// @memoized
var _cache_sum = new Map();
var _original_sum = function _original_sum(a, b) {
  return a + b;
};
function sum(a, b) {
  var key = JSON.stringify([a, b]);
  if (_cache_sum.has(key)) return _cache_sum.get(key);
  var result = _original_sum.apply(this, [a, b]);
  _cache_sum.set(key, result);
  return result;
} // @memoized
var _cache_getFullName = new Map();
var _original_getFullName = function _original_getFullName(name, surname) {
  return "".concat(name, " ").concat(surname);
};
const getFullName = function (name, surname) {
  const key = JSON.stringify([name, surname]);
  if (_cache_getFullName.has(key)) return _cache_getFullName.get(key);
  const result = _original_getFullName.apply(this, [name, surname]);
  _cache_getFullName.set(key, result);
  return result;
};
// @debug
console.log('Это должно остаться');
// Удалить

// @debug
debugger; // Оставить

// @debug
if (isDev) {}
