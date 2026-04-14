/**
 * Тесты для правила no-direct-fetch
 */

const { RuleTester } = require('eslint');
const rule = require('./no-direct-fetch');

const ruleTester = new RuleTester({
    languageOptions: {
        parser: require('@typescript-eslint/parser'),
        parserOptions: {
            ecmaVersion: 2020,
            sourceType: 'module',
        },
    },
});

ruleTester.run('no-direct-fetch', rule, {
    valid: [
        {
            code: `
                import { fetchJSON } from '@introductory-assignment/common';
                export async function getData() {
                    const data = await fetchJSON('/api/test', { method: 'GET' });
                    return data;
                }
            `,
        },
        {
            code: `
                import { fetchResponse } from '@introductory-assignment/common';
                export async function getData() {
                    const response = await fetchResponse('/api/test');
                    return response.json();
                }
            `,
        },
        {
            code: `
                function fetchJSON(url, options) {
                    return fetch(url, options).then(r => r.json());
                }
            `,
        },
        {
            code: `
                const fetchResponse = async (url) => {
                    const res = await fetch(url);
                    return res;
                };
            `,
        },
        {
            code: `
                const fetchJSON = (...args) => fetch(...args).then(r => r.json());
            `,
        },
        {
            code: `const x = 42; function test() {}`,
        },
        {
            code: `const myLib = { fetch: () => {} }; myLib.fetch();`,
        },
        {
            code: `
                const fetchJSON = () => {};
                fetchJSON('/test');
            `,
        },
        {
            code: `
                function fetchJSON() { return fetch('/test'); }
            `,
        },
    ],

    invalid: [
        {
            code: `
                export async function getData() {
                    const response = await fetch('/api/test');
                    return response.json();
                }
            `,
            output: `
                import { fetchJSON } from '@introductory-assignment/common';
export async function getData() {
                    const response = await fetchJSON('/api/test');
                    return response.json();
                }
            `,
            errors: [{ messageId: 'noDirectFetch' }],
        },
        {
            code: `
                export function Component() {
                    useEffect(() => {
                        fetch('/api/data').then(r => r.json());
                    }, []);
                }
            `,
            output: `
                import { fetchJSON } from '@introductory-assignment/common';
export function Component() {
                    useEffect(() => {
                        fetchJSON('/api/data').then(r => r.json());
                    }, []);
                }
            `,
            errors: [{ messageId: 'noDirectFetch' }],
        },
        {
            code: `export async function getData() { const data = await fetchJSON('/api/test'); return data; }`,
            errors: [{ messageId: 'missingImport', data: { name: 'fetchJSON' } }],
        },
        {
            code: `fetchResponse('/test');`,
            errors: [{ messageId: 'missingImport', data: { name: 'fetchResponse' } }],
        },
        {
            code: `
                fetch('/a');
                fetch('/b');
            `,
            output: `
                import { fetchJSON } from '@introductory-assignment/common';
fetchJSON('/a');
                fetchJSON('/b');
            `,
            errors: [{ messageId: 'noDirectFetch' }, { messageId: 'noDirectFetch' }],
        },
        {
            code: `
                function myFunction() {
                    fetch('/test');
                }
            `,
            output: `
                import { fetchJSON } from '@introductory-assignment/common';
function myFunction() {
                    fetchJSON('/test');
                }
            `,
            errors: [{ messageId: 'noDirectFetch' }],
        },
    ],
});

console.log('✅ Все тесты для правила no-direct-fetch прошли успешно');