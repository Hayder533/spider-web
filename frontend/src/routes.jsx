import { UserList } from '../components';
import { PostList } from '../components';

export const routes = [
  { path: '/', component: () => <div><h1>Welcome to Spider-Web</h1></div> },
  { path: '/users', component: UserList },
  { path: '/posts', component: PostList },
];
