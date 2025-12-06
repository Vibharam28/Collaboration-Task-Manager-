import React, { useContext, useEffect } from 'react';
import { TaskContext } from '../contexts/TaskContext';
import { AuthContext } from '../contexts/AuthContext';
import TaskCard from '../components/TaskCard';
import DarkModeToggle from '../components/DarkModeToggle';

export default function Dashboard(){
  const { tasks, fetchTasks, loading } = useContext(TaskContext);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    fetchTasks();
  }, []);

  return (
    <div className="p-4">
      <header className="flex justify-between items-center mb-4">
        <h1 className="text-xl">Welcome, {user?.name}</h1>
        <DarkModeToggle />
      </header>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {loading ? <div>Loading...</div> :
          tasks.map(t => <TaskCard key={t._id} task={t} />)
        }
      </div>
    </div>
  );
}
