import { useState } from 'react';
import { useSelector } from 'react-redux';
import { useSocket } from './hooks/useSocket';
import Navbar from './components/Navbar';
import AuthPage from './pages/AuthPage';
import ProjectsPage from './pages/ProjectsPage';
import BoardPage from './pages/BoardPage';
import Toast from './components/Toast';

export default function App() {
  const user = useSelector(s => s.auth.user);
  const [page, setPage] = useState('projects');
  const [currentProject, setCurrentProject] = useState({ id: null, name: '' });

  useSocket(user);

  const handleOpenBoard = (id, name) => {
    setCurrentProject({ id, name });
    setPage('board');
  };

  if (!user) return (
    <>
      <AuthPage />
      <Toast />
    </>
  );

  return (
    <>
      <Navbar onNavigate={setPage} />
      {page === 'projects' && <ProjectsPage onOpenBoard={handleOpenBoard} />}
      {page === 'board' && (
        <BoardPage
          projectId={currentProject.id}
          projectName={currentProject.name}
          onBack={() => setPage('projects')}
        />
      )}
      <Toast />
    </>
  );
}