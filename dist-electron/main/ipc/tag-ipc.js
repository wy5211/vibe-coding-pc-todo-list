"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerTagHandlers = void 0;
const electron_1 = require("electron");
const data_source_1 = require("../database/data-source");
const Tag_1 = require("../database/entity/Tag");
const registerTagHandlers = () => {
    const tagRepo = data_source_1.AppDataSource.getRepository(Tag_1.Tag);
    electron_1.ipcMain.handle('tag:getAll', async () => {
        return await tagRepo.find();
    });
    electron_1.ipcMain.handle('tag:create', async (_, data) => {
        const tag = new Tag_1.Tag();
        tag.name = data.name;
        tag.color = data.color;
        return await tagRepo.save(tag);
    });
    electron_1.ipcMain.handle('tag:delete', async (_, id) => {
        return await tagRepo.delete(id);
    });
};
exports.registerTagHandlers = registerTagHandlers;
//# sourceMappingURL=tag-ipc.js.map