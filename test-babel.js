// @memoized
function sum(a, b) {
    return a + b;
}

// @memoized
const getFullName = (name, surname) => `${name} ${surname}`;

console.log('Это должно быть удалено');

// @debug
console.log('Это должно остаться');

debugger; // Удалить

// @debug
debugger; // Оставить

if (isDev) {
    console.log('Весь блок должен исчезнуть');
}

// @debug
if (isDev) {
    console.log('Этот блок останется');
}