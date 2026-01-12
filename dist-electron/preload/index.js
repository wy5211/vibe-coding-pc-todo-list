"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
electron_1.contextBridge.exposeInMainWorld('electron', {
    todo: {
        getAll: (filters) => electron_1.ipcRenderer.invoke('todo:getAll', filters),
        create: (data) => electron_1.ipcRenderer.invoke('todo:create', data),
        update: (id, data) => electron_1.ipcRenderer.invoke('todo:update', id, data),
        delete: (id) => electron_1.ipcRenderer.invoke('todo:delete', id),
    },
    tag: {
        getAll: () => electron_1.ipcRenderer.invoke('tag:getAll'),
        create: (data) => electron_1.ipcRenderer.invoke('tag:create', data),
        delete: (id) => electron_1.ipcRenderer.invoke('tag:delete', id),
    },
});
//# sourceMappingURL=index.js.map