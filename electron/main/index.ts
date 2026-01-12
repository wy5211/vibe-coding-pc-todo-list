import { app, BrowserWindow } from 'electron';
import path from 'path';
import { AppDataSource } from './database/data-source';
import { registerTodoHandlers } from './ipc/todo-ipc';
import { registerTagHandlers } from './ipc/tag-ipc';
import { Tag } from './database/entity/Tag';

const createWindow = () => {
  const win = new BrowserWindow({
    width: 1000,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  if (process.env.VITE_DEV_SERVER_URL) {
    win.loadURL(process.env.VITE_DEV_SERVER_URL);
    win.webContents.openDevTools({ mode: 'detach' });
  } else {
    win.loadFile(path.join(__dirname, '../../dist/index.html'));
  }
};

app.whenReady().then(async () => {
  // Initialize Database
  try {
    await AppDataSource.initialize();
    console.log('Database initialized');

    // Initial tags if empty
    const tagRepo = AppDataSource.getRepository(Tag);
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
  } catch (error) {
    console.error('Database initialization failed:', error);
  }

  // Register IPC
  registerTodoHandlers();
  registerTagHandlers();

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
