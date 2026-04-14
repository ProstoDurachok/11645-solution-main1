/**
 * Тесты для правила require-exported-api-constructor
 */

const { RuleTester } = require('eslint');
const rule = require('./require-exported-api-constructor');

const ruleTester = new RuleTester({
    languageOptions: {
        parser: require('@typescript-eslint/parser'),
        parserOptions: {
            ecmaVersion: 2020,
            sourceType: 'module',
        },
    },
});

ruleTester.run('require-exported-api-constructor', rule, {
    valid: [
        {
            name: 'Экспортированный тип с прямым ApiConstructor',
            code: `
                export type PingApi = ApiConstructor<
                    '/api/ping',
                    ApiResponse<{ message: 'pong' }>,
                    ApiPayload<'GET'>
                >;
            `,
        },
        {
            name: 'Экспортированный интерфейс, расширяющий ApiConstructor',
            code: `
                export interface UserApi extends ApiConstructor<
                    '/api/user',
                    ApiResponse<User>,
                    ApiPayload<'GET'>
                > {}
            `,
        },
        {
            name: 'Экспортированный тип с вложенным ApiConstructor в объектном свойстве',
            code: `
                export type Container = {
                    api: ApiConstructor<'/api/test', any, any>;
                };
            `,
        },
        {
            name: 'Экспортированный тип с ApiConstructor внутри Promise',
            code: `
                export type AsyncApi = Promise<ApiConstructor<'/api/async', any, any>>;
            `,
        },
        {
            name: 'Экспортированный интерфейс со свойством ApiConstructor',
            code: `
                export interface ApiHolder {
                    fetch: ApiConstructor<'/fetch', any, any>;
                }
            `,
        },
        {
            name: 'Обычный тип без ApiConstructor (не требует экспорта)',
            code: `
                type SimpleType = { name: string };
            `,
        },
        {
            name: 'Обычный интерфейс без ApiConstructor',
            code: `
                interface SimpleInterface { name: string }
            `,
        },
    ],

    invalid: [
        {
            name: 'Неэкспортированный тип с прямым ApiConstructor',
            code: `
                type PingApi = ApiConstructor<'/ping', any, any>;
            `,
            errors: [{ messageId: 'missingExport', data: { typeName: 'PingApi' } }],
        },
        {
            name: 'Неэкспортированный интерфейс, расширяющий ApiConstructor',
            code: `
                interface UserApi extends ApiConstructor<'/user', any, any> {}
            `,
            errors: [{ messageId: 'missingExport', data: { typeName: 'UserApi' } }],
        },
        {
            name: 'Неэкспортированный тип с ApiConstructor в union',
            code: `
                type Mixed = ApiConstructor<'/a', any, any> | null;
            `,
            errors: [{ messageId: 'missingExport', data: { typeName: 'Mixed' } }],
        },
        {
            name: 'Неэкспортированный тип с ApiConstructor внутри объектного свойства',
            code: `
                type Container = { api: ApiConstructor<'/test', any, any> };
            `,
            errors: [{ messageId: 'missingExport', data: { typeName: 'Container' } }],
        },
        {
            name: 'Неэкспортированный интерфейс со свойством ApiConstructor',
            code: `
                interface Holder { fetch: ApiConstructor<'/fetch', any, any> }
            `,
            errors: [{ messageId: 'missingExport', data: { typeName: 'Holder' } }],
        },
        {
            name: 'Неэкспортированный тип с ApiConstructor в Promise',
            code: `
                type Async = Promise<ApiConstructor<'/async', any, any>>;
            `,
            errors: [{ messageId: 'missingExport', data: { typeName: 'Async' } }],
        },
        {
            name: 'Неэкспортированный тип с ApiConstructor в параметре функции',
            code: `
                type Handler = (api: ApiConstructor<'/api', any, any>) => void;
            `,
            errors: [{ messageId: 'missingExport', data: { typeName: 'Handler' } }],
        },
    ],
});

console.log('✅ Все тесты для правила require-exported-api-constructor прошли успешно');