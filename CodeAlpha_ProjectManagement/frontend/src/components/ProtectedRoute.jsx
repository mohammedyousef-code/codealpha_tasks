import { useSelector } from 'react-redux';

export default function ProtectedRoute({ children }) {
  const user = useSelector(s => s.auth.user);
  if (!user) return null;
  return children;
}