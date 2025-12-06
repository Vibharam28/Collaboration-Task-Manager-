import React, { useState, useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Signup() {
  const { signup } = useContext(AuthContext);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');
  const nav = useNavigate();

  const handle = async (e) => {
    e.preventDefault();
    try {
      await signup({ name, email, password, role });
      nav('/dashboard');
    } catch (err) {
      alert(err.response?.data?.message || 'Signup failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center">
      <form className="w-full max-w-md p-6 bg-white dark:bg-gray-800 rounded shadow" onSubmit={handle}>
        <h2 className="text-2xl mb-4">Signup</h2>
        <input className="w-full p-2 mb-3 border" placeholder="Name" value={name} onChange={e => setName(e.target.value)} />
        <input className="w-full p-2 mb-3 border" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
        <input type="password" className="w-full p-2 mb-3 border" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />
        <select className="w-full p-2 mb-3 border" value={role} onChange={e => setRole(e.target.value)}>
          <option value="user">User</option>
          <option value="manager">Manager</option>
        </select>
        <button className="w-full p-2 bg-green-600 text-white rounded">Signup</button>
      </form>
    </div>
  );
}
