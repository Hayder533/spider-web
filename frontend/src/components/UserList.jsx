import { useState, useEffect } from 'react';
import { fetchUsers, createUser, deleteUser } from '../api';

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const data = await fetchUsers();
        setUsers(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadUsers();
  }, []);

  const handleDelete = async (id) => {
    try {
      await deleteUser(id);
      setUsers(users.filter((user) => user._id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <p>Loading users...</p>;

  return (
    <div>
      <h2>Users</h2>
      <button onClick={() => alert('Add user form not implemented yet')}>
        Add User
      </button>
      <ul>
        {users.map((user) => (
          <li key={user._id}>
            <span>{user.name} ({user.email})</span>
            <button style={{ marginLeft: '10px', color: 'red' }} onClick={() => handleDelete(user._id)}>
              Delete
            </button>
          </li>
        ))}
      </ul>
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}
    </div>
  );
};

export default UserList;
