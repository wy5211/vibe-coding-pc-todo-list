import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electron', {
  todo: {
    getAll: (filters: any) => ipcRenderer.invoke('todo:getAll', filters),
    create: (data: any) => ipcRenderer.invoke('todo:create', data),
    update: (id: number, data: any) =>
      ipcRenderer.invoke('todo:update', id, data),
    delete: (id: number) => ipcRenderer.invoke('todo:delete', id),
  },
  tag: {
    getAll: () => ipcRenderer.invoke('tag:getAll'),
    create: (data: any) => ipcRenderer.invoke('tag:create', data),
    delete: (id: number) => ipcRenderer.invoke('tag:delete', id),
  },
});
