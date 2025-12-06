import React, { useContext, useState, useEffect } from 'react';
import { TaskContext } from '../contexts/TaskContext';
import API from '../api/api';
import { AuthContext } from '../contexts/AuthContext';

export default function TaskManager() {
  const { createTask } = useContext(TaskContext);
  const { user } = useContext(AuthContext);
  const [title, setTitle] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [users, setUsers] = useState([]);
  const [description, setDescription] = useState('');

  useEffect(()=> {
    API.get('/users').then(res => setUsers(res.data)).catch(()=>{/* optional */});
  },[]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await createTask({ title, description, assignedTo });
      alert('Task created');
      setTitle(''); setDescription(''); setAssignedTo('');
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    }
  };

  return (
    <div className="p-4">
      <h2 className="text-lg mb-3">Create Task</h2>
      <form onSubmit={handleCreate} className="space-y-2 max-w-md">
        <input required placeholder="title" value={title} onChange={e=>setTitle(e.target.value)} className="w-full p-2 border" />
        <textarea placeholder="description" value={description} onChange={e=>setDescription(e.target.value)} className="w-full p-2 border" />
        <select value={assignedTo} onChange={e=>setAssignedTo(e.target.value)} className="w-full p-2 border">
          <option value="">Select assignee (or paste user id)</option>
          {users.map(u => <option key={u._id} value={u._id}>{u.name} ({u.email})</option>)}
        </select>
        <button className="px-4 py-2 bg-green-600 text-white rounded">Create</button>
      </form>

      <div className="mt-8">
        <p>Tip: Drag-and-drop UI for task statuses can be added using react-beautiful-dnd. The backend supports status updates with PUT /api/tasks/:id (body: { status: 'in-progress' }).</p>
      </div>
    </div>
  );
}
