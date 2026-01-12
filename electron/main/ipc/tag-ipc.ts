import { ipcMain } from 'electron';
import { AppDataSource } from '../database/data-source';
import { Tag } from '../database/entity/Tag';

export const registerTagHandlers = () => {
  const tagRepo = AppDataSource.getRepository(Tag);

  ipcMain.handle('tag:getAll', async () => {
    return await tagRepo.find();
  });

  ipcMain.handle(
    'tag:create',
    async (_, data: { name: string; color: string }) => {
      const tag = new Tag();
      tag.name = data.name;
      tag.color = data.color;
      return await tagRepo.save(tag);
    }
  );

  ipcMain.handle('tag:delete', async (_, id: number) => {
    return await tagRepo.delete(id);
  });
};
