import React, { useContext } from 'react';
import { TaskContext } from '../contexts/TaskContext';
import { AuthContext } from '../contexts/AuthContext';

export default function TaskCard({ task }) {
  const { updateTask } = useContext(TaskContext);
  const { user } = useContext(AuthContext);

  const toggleDone = async () => {
    const status = task.status === 'done' ? 'todo' : 'done';
    try {
      await updateTask(task._id, { status });
    } catch (err) {
      alert('Error updating task');
    }
  };

  const canEdit = user.role === 'manager' || String(task.assignedTo?._id) === String(user.id);

  return (
    <div className="p-4 bg-white dark:bg-gray-800 rounded shadow">
      <h3 className="font-semibold">{task.title}</h3>
      <p className="text-sm">{task.description}</p>
      <p className="text-xs mt-2">Status: {task.status}</p>
      <div className="mt-2 flex gap-2">
        <button onClick={toggleDone} className="px-2 py-1 border rounded">Toggle Done</button>
        {canEdit && <button className="px-2 py-1 border rounded">Edit</button>}
      </div>
    </div>
  );
}
