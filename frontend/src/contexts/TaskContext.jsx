import React, { createContext, useState, useContext, useEffect } from 'react';
import API from '../api/api';
import { AuthContext } from './AuthContext';

export const TaskContext = createContext();

export const TaskProvider = ({ children }) => {
  const { user, socket } = useContext(AuthContext);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchTasks = async (page=1, limit=10) => {
    setLoading(true);
    const params = { page, limit };
    const res = await API.get('/tasks', { params });
    setTasks(res.data.items);
    setLoading(false);
    return res.data;
  };

  useEffect(() => {
    if (!socket) return;
    socket.on('task-created', (task) => {
      setTasks(prev => [task, ...prev]);
    });
    socket.on('task-updated', (task) => {
      setTasks(prev => prev.map(t => t._id === task._id ? task : t));
    });
    socket.on('task-deleted', ({ id }) => {
      setTasks(prev => prev.filter(t => t._id !== id));
    });
    return () => {
      socket.off('task-created');
      socket.off('task-updated');
      socket.off('task-deleted');
    };
  }, [socket]);

  const createTask = (payload) => API.post('/tasks', payload);
  const updateTask = (id, payload) => API.put(`/tasks/${id}`, payload);
  const deleteTask = (id) => API.delete(`/tasks/${id}`);

  return (
    <TaskContext.Provider value={{ tasks, fetchTasks, createTask, updateTask, deleteTask, loading }}>
      {children}
    </TaskContext.Provider>
  );
};
