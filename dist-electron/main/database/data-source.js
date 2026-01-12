"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppDataSource = void 0;
require("reflect-metadata");
const typeorm_1 = require("typeorm");
const Todo_1 = require("./entity/Todo");
const Tag_1 = require("./entity/Tag");
const path_1 = __importDefault(require("path"));
const electron_1 = require("electron");
const dbPath = path_1.default.join(electron_1.app.getPath('userData'), 'todo.sqlite');
exports.AppDataSource = new typeorm_1.DataSource({
    type: 'sqlite',
    database: dbPath,
    synchronize: true, // In production, use migrations
    logging: false,
    entities: [Todo_1.Todo, Tag_1.Tag],
    migrations: [],
    subscribers: [],
});
//# sourceMappingURL=data-source.js.map