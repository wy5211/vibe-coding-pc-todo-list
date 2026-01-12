import { ipcMain } from 'electron';
import { AppDataSource } from '../database/data-source';
import { Todo } from '../database/entity/Todo';
import { Tag } from '../database/entity/Tag';
import { In } from 'typeorm';

export const registerTodoHandlers = () => {
  const todoRepo = AppDataSource.getRepository(Todo);
  const tagRepo = AppDataSource.getRepository(Tag);

  ipcMain.handle('todo:getAll', async (_, filters: any = {}) => {
    const queryBuilder = todoRepo
      .createQueryBuilder('todo')
      .leftJoinAndSelect('todo.tags', 'tag')
      .orderBy('todo.createdAt', 'DESC');

    if (filters.status === 'completed') {
      queryBuilder.andWhere('todo.isFinished = :isFinished', {
        isFinished: true,
      });
    } else if (filters.status === 'uncompleted') {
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
      queryBuilder.andWhere(
        '(todo.title LIKE :search OR todo.content LIKE :search)',
        { search: `%${filters.search}%` }
      );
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
      } else if (filters.sort === 'priority') {
        // Priority is string (low, medium, high), sorting might need CASE WHEN or mapping
        // For simplicity, let's assume alphabetical or rely on frontend to sort if complex
        // Or use a CASE statement for SQLite
        queryBuilder.addOrderBy(
          `CASE todo.priority 
                    WHEN 'high' THEN 1 
                    WHEN 'medium' THEN 2 
                    WHEN 'low' THEN 3 
                    ELSE 4 END`,
          'ASC'
        );
      }
    }

    return await queryBuilder.getMany();
  });

  ipcMain.handle(
    'todo:create',
    async (_, data: Partial<Todo> & { tags?: number[] }) => {
      const todo = new Todo();
      todo.title = data.title!;
      todo.content = data.content || '';
      todo.priority = data.priority || 'medium';
      todo.dueDate = data.dueDate ? new Date(data.dueDate) : (undefined as any);

      if (data.tags && data.tags.length > 0) {
        const tags = await tagRepo.findBy({ id: In(data.tags) });
        todo.tags = tags;
      }

      return await todoRepo.save(todo);
    }
  );

  ipcMain.handle(
    'todo:update',
    async (_, id: number, data: Partial<Todo> & { tags?: number[] }) => {
      const todo = await todoRepo.findOne({
        where: { id },
        relations: ['tags'],
      });
      if (!todo) throw new Error('Todo not found');

      if (data.title !== undefined) todo.title = data.title;
      if (data.content !== undefined) todo.content = data.content;
      if (data.isFinished !== undefined) todo.isFinished = data.isFinished;
      if (data.priority !== undefined) todo.priority = data.priority;
      if (data.dueDate !== undefined)
        todo.dueDate = data.dueDate ? new Date(data.dueDate) : (null as any);

      if (data.tags) {
        const tags = await tagRepo.findBy({ id: In(data.tags) });
        todo.tags = tags;
      }

      return await todoRepo.save(todo);
    }
  );

  ipcMain.handle('todo:delete', async (_, id: number) => {
    return await todoRepo.delete(id);
  });
};
