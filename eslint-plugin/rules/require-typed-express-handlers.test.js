/**
 * Тесты для правила require-typed-express-handlers
 */

const { RuleTester } = require('eslint');
const rule = require('./require-typed-express-handlers');

const ruleTester = new RuleTester({
    languageOptions: {
        parser: require('@typescript-eslint/parser'),
        parserOptions: {
            ecmaVersion: 2022,
            sourceType: 'module',
        },
    },
    plugins: {},
    rules: {},
});

ruleTester.run('require-typed-express-handlers', rule, {
    valid: [
        {
            name: 'Корректная типизация с индексированным доступом (переменная server)',
            code: `
                import express from 'express';
                import { PingApi } from '@introductory-assignment/common';
                const server = express();
                server.get('/ping', (req: Request<PingApi['payload']>, res: Response<PingApi['response']>) => {
                    res.json({ success: true });
                });
            `,
        },
        {
            name: 'Разные имена параметров (request/response)',
            code: `
                import { PingApi } from '@introductory-assignment/common';
                const app = express();
                app.get('/test', (request: Request<PingApi['payload']>, response: Response<PingApi['response']>) => {});
            `,
        },
        {
            name: 'Параметры с подчёркиванием (_req, _res)',
            code: `
                import { PingApi } from '@introductory-assignment/common';
                const app = express();
                app.post('/test', (_req: Request<PingApi['payload']>, _res: Response<PingApi['response']>) => {});
            `,
        },
        {
            name: 'Метод router с корректной типизацией',
            code: `
                import { PingApi } from '@introductory-assignment/common';
                const router = express.Router();
                router.get('/test', (req: Request<PingApi['payload']>, res: Response<PingApi['response']>) => {});
            `,
        },
        {
            name: 'Обработчик без типизации, но имена параметров не req/res',
            code: `
                const app = express();
                app.get('/test', (data, callback) => {});
            `,
        },
        {
            name: 'Обычная функция, не обработчик Express',
            code: `
                function normalFunc(req, res) {}
            `,
        },
        {
            name: 'Стрелочная функция вне контекста Express',
            code: `
                const x = (data, callback) => {};
            `,
        },
    ],

    invalid: [
        {
            name: 'Полное отсутствие типов у req и res',
            code: `
                import express from 'express';
                const app = express();
                app.get('/ping', (req, res) => {
                    res.json({});
                });
            `,
            errors: [{ messageId: 'missingTypes' }],
        },
        {
            name: 'req типизирован как Request<any> (не индексный доступ)',
            code: `
                import express from 'express';
                const app = express();
                app.get('/ping', (req: Request<any>, res) => {});
            `,
            errors: [
                { messageId: 'missingRequest' },
                { messageId: 'missingResponse' },
            ],
        },
        {
            name: 'res типизирован неверно',
            code: `
                import express from 'express';
                const app = express();
                app.get('/ping', (req, res: Response<any>) => {});
            `,
            errors: [
                { messageId: 'missingRequest' },
                { messageId: 'missingResponse' },
            ],
        },
        {
            name: 'Оба параметра с литеральными объектами вместо индексного доступа',
            code: `
                import express from 'express';
                const app = express();
                app.get('/ping', (req: Request<{ id: string }>, res: Response<{ ok: boolean }>) => {});
            `,
            errors: [
                { messageId: 'missingRequest' },
                { messageId: 'missingResponse' },
            ],
        },
        {
            name: 'Пропущен generic-аргумент у Request',
            code: `
                import { PingApi } from '@introductory-assignment/common';
                const app = express();
                app.get('/ping', (req: Request, res: Response<PingApi['response']>) => {});
            `,
            errors: [{ messageId: 'missingRequest' }],
        },
        {
            name: 'Пропущен generic-аргумент у Response',
            code: `
                import { PingApi } from '@introductory-assignment/common';
                const app = express();
                app.get('/ping', (req: Request<PingApi['payload']>, res: Response) => {});
            `,
            errors: [{ messageId: 'missingResponse' }],
        },
        {
            name: 'Использование типа не из common',
            code: `
                import { MyLocalType } from './local';
                const app = express();
                app.get('/ping', (req: Request<MyLocalType['payload']>, res: Response<MyLocalType['response']>) => {});
            `,
            errors: [
                { messageId: 'missingRequest' },
                { messageId: 'missingResponse' },
            ],
        },
    ],
});

console.log('✅ Все тесты для правила require-typed-express-handlers прошли успешно');