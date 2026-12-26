import { useState, useEffect } from 'react';
import { fetchPosts, createPost, deletePost } from '../api';

const usePosts = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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

  const refreshPosts = async () => {
    try {
      const data = await fetchPosts();
      setPosts(data);
    } catch (err) {
      setError(err.message);
    }
  };

  const addPost = async (postData) => {
    try {
      const newPost = await createPost(postData);
      setPosts((prev) => [...prev, newPost]);
      return newPost;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const removePost = async (id) => {
    try {
      await deletePost(id);
      setPosts((prev) => prev.filter((post) => post._id !== id));
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  return {
    posts,
    loading,
    error,
    refreshPosts,
    addPost,
    removePost,
  };
};

export default usePosts;
