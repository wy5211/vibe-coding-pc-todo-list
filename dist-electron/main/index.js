"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const path_1 = __importDefault(require("path"));
const data_source_1 = require("./database/data-source");
const todo_ipc_1 = require("./ipc/todo-ipc");
const tag_ipc_1 = require("./ipc/tag-ipc");
const Tag_1 = require("./database/entity/Tag");
const createWindow = () => {
    const win = new electron_1.BrowserWindow({
        width: 1000,
        height: 800,
        minWidth: 800,
        minHeight: 600,
        webPreferences: {
            preload: path_1.default.join(__dirname, '../preload/index.js'),
            nodeIntegration: false,
            contextIsolation: true,
        },
    });
    if (process.env.VITE_DEV_SERVER_URL) {
        win.loadURL(process.env.VITE_DEV_SERVER_URL);
        win.webContents.openDevTools({ mode: 'detach' });
    }
    else {
        win.loadFile(path_1.default.join(__dirname, '../../dist/index.html'));
    }
};
electron_1.app.whenReady().then(async () => {
    // Initialize Database
    try {
        await data_source_1.AppDataSource.initialize();
        console.log('Database initialized');
        // Initial tags if empty
        const tagRepo = data_source_1.AppDataSource.getRepository(Tag_1.Tag);
        const count = await tagRepo.count();
        if (count === 0) {
            await tagRepo.save([
                { name: '工作', color: '#3B82F6' },
                { name: '个人', color: '#10B981' },
                { name: '紧急', color: '#EF4444' },
                { name: '重要', color: '#F59E0B' },
            ]);
            console.log('Default tags created');
        }
    }
    catch (error) {
        console.error('Database initialization failed:', error);
    }
    // Register IPC
    (0, todo_ipc_1.registerTodoHandlers)();
    (0, tag_ipc_1.registerTagHandlers)();
    createWindow();
    electron_1.app.on('activate', () => {
        if (electron_1.BrowserWindow.getAllWindows().length === 0)
            createWindow();
    });
});
electron_1.app.on('window-all-closed', () => {
    if (process.platform !== 'darwin')
        electron_1.app.quit();
});
//# sourceMappingURL=index.js.map