"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerTodoHandlers = void 0;
const electron_1 = require("electron");
const data_source_1 = require("../database/data-source");
const Todo_1 = require("../database/entity/Todo");
const Tag_1 = require("../database/entity/Tag");
const typeorm_1 = require("typeorm");
const registerTodoHandlers = () => {
    const todoRepo = data_source_1.AppDataSource.getRepository(Todo_1.Todo);
    const tagRepo = data_source_1.AppDataSource.getRepository(Tag_1.Tag);
    electron_1.ipcMain.handle('todo:getAll', async (_, filters = {}) => {
        const queryBuilder = todoRepo
            .createQueryBuilder('todo')
            .leftJoinAndSelect('todo.tags', 'tag')
            .orderBy('todo.createdAt', 'DESC');
        if (filters.status === 'completed') {
            queryBuilder.andWhere('todo.isFinished = :isFinished', {
                isFinished: true,
            });
        }
        else if (filters.status === 'uncompleted') {
            queryBuilder.andWhere('todo.isFinished = :isFinished', {
                isFinished: false,
            });
        }
        if (filters.priority) {
            queryBuilder.andWhere('todo.priority = :priority', {
                priority: filters.priority,
            });
        }
        if (filters.tagId) {
            queryBuilder.andWhere('tag.id = :tagId', { tagId: filters.tagId });
        }
        if (filters.search) {
            queryBuilder.andWhere('(todo.title LIKE :search OR todo.content LIKE :search)', { search: `%${filters.search}%` });
        }
        if (filters.dateRange) {
            queryBuilder.andWhere('todo.dueDate BETWEEN :start AND :end', {
                start: filters.dateRange.start,
                end: filters.dateRange.end,
            });
        }
        // Sort
        if (filters.sort) {
            if (filters.sort === 'dueDate') {
                queryBuilder.addOrderBy('todo.dueDate', 'ASC');
            }
            else if (filters.sort === 'priority') {
                // Priority is string (low, medium, high), sorting might need CASE WHEN or mapping
                // For simplicity, let's assume alphabetical or rely on frontend to sort if complex
                // Or use a CASE statement for SQLite
                queryBuilder.addOrderBy(`CASE todo.priority 
                    WHEN 'high' THEN 1 
                    WHEN 'medium' THEN 2 
                    WHEN 'low' THEN 3 
                    ELSE 4 END`, 'ASC');
            }
        }
        return await queryBuilder.getMany();
    });
    electron_1.ipcMain.handle('todo:create', async (_, data) => {
        const todo = new Todo_1.Todo();
        todo.title = data.title;
        todo.content = data.content || '';
        todo.priority = data.priority || 'medium';
        todo.dueDate = data.dueDate ? new Date(data.dueDate) : undefined;
        if (data.tags && data.tags.length > 0) {
            const tags = await tagRepo.findBy({ id: (0, typeorm_1.In)(data.tags) });
            todo.tags = tags;
        }
        return await todoRepo.save(todo);
    });
    electron_1.ipcMain.handle('todo:update', async (_, id, data) => {
        const todo = await todoRepo.findOne({
            where: { id },
            relations: ['tags'],
        });
        if (!todo)
            throw new Error('Todo not found');
        if (data.title !== undefined)
            todo.title = data.title;
        if (data.content !== undefined)
            todo.content = data.content;
        if (data.isFinished !== undefined)
            todo.isFinished = data.isFinished;
        if (data.priority !== undefined)
            todo.priority = data.priority;
        if (data.dueDate !== undefined)
            todo.dueDate = data.dueDate ? new Date(data.dueDate) : null;
        if (data.tags) {
            const tags = await tagRepo.findBy({ id: (0, typeorm_1.In)(data.tags) });
            todo.tags = tags;
        }
        return await todoRepo.save(todo);
    });
    electron_1.ipcMain.handle('todo:delete', async (_, id) => {
        return await todoRepo.delete(id);
    });
};
exports.registerTodoHandlers = registerTodoHandlers;
//# sourceMappingURL=todo-ipc.js.map