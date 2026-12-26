import { useState } from 'react';

const Home = () => {
  const [showPosts, setShowPosts] = useState(false);

  return (
    <div>
      <h1>Spider-Web Application</h1>
      <p>
        A full-stack MERN application with React frontend and Node.js backend.
      </p>
      {showPosts ? (
        <PostList />
      ) : null}
    </div>
  );
};

export default Home;
