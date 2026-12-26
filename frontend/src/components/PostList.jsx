import { useState, useEffect } from 'react';
import { fetchPosts, createPost, deletePost } from '../api';

const PostList = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadPosts = async () => {
      try {
        const data = await fetchPosts();
        setPosts(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadPosts();
  }, []);

  const handleDelete = async (id) => {
    try {
      await deletePost(id);
      setPosts(posts.filter((post) => post._id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <p>Loading posts...</p>;

  return (
    <div>
      <h2>Posts</h2>
      <button onClick={() => alert('Create post form not implemented yet')}>
        Add Post
      </button>
      <ul>
        {posts.map((post) => (
          <li key={post._id}>
            <h3>{post.title}</h3>
            <p>{post.content.substring(0, 100)}{post.content.length > 100 ? '...' : ''}</p>
            <button style={{ marginLeft: '10px', color: 'red' }} onClick={() => handleDelete(post._id)}>
              Delete
            </button>
          </li>
        ))}
      </ul>
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}
    </div>
  );
};

export default PostList;
