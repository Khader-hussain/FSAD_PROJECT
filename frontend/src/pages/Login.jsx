import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '../components/ui/Card';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');
  const [error, setError] = useState('');
  const [savedAccounts, setSavedAccounts] = useState([]);
  const [showAccounts, setShowAccounts] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  useEffect(() => {
    try {
      let accounts = JSON.parse(localStorage.getItem('savedAccounts') || '[]');
      
      // Migrate legacy single saved email if necessary
      const legacyEmail = localStorage.getItem('savedEmail');
      const legacyPassword = localStorage.getItem('savedPassword');
      const legacyRole = localStorage.getItem('savedRole');
      
      if (legacyEmail && !accounts.find(a => a.email === legacyEmail)) {
        accounts.push({ email: legacyEmail, password: legacyPassword || '', role: legacyRole || 'user' });
        localStorage.setItem('savedAccounts', JSON.stringify(accounts));
      }
      
      setSavedAccounts(accounts);
      if (accounts.length > 0) {
        const last = accounts[accounts.length - 1];
        setEmail(last.email);
        setPassword(last.password);
        setRole(last.role || 'user');
        
        // Show accounts immediately on fresh page load 
        setShowAccounts(true);
      }
    } catch (e) {
      console.error('Failed to parse saved accounts', e);
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post('http://localhost:5000/api/auth/login', {
        email,
        password,
      });

      // Verify that the user is authenticating with the chosen role
      if (data.role !== role) {
        setError(`Access denied: It seems you don't have secondary permissions for the ${role} role.`);
        return;
      }

      login(data);
      
      // Save details to localStorage to auto-fill next time permanently
      const accounts = JSON.parse(localStorage.getItem('savedAccounts') || '[]');
      const newAccount = { email, password, role };
      const updatedAccounts = [...accounts.filter(acc => acc.email !== email), newAccount];
      localStorage.setItem('savedAccounts', JSON.stringify(updatedAccounts));
      
      if (data.role === 'admin') navigate('/admin');
      else navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl text-center">Log in</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <div className="text-red-500 text-sm">{error}</div>}
            
            <div className="space-y-2 pb-2">
              <label className="text-sm font-medium text-slate-700">Account Type</label>
              <div className="flex gap-4">
                <label className={`flex items-center space-x-2 border px-4 py-2 rounded-lg cursor-pointer transition-colors flex-1 ${role === 'user' ? 'bg-blue-50 border-blue-500 text-blue-700 ring-1 ring-blue-500' : 'bg-white border-slate-200 hover:bg-slate-50'}`}>
                  <input type="radio" name="role" value="user" checked={role === 'user'} onChange={() => setRole('user')} className="text-blue-600 focus:ring-blue-500 w-4 h-4 hidden" />
                  <span className="text-sm font-medium mx-auto">User</span>
                </label>
                <label className={`flex items-center space-x-2 border px-4 py-2 rounded-lg cursor-pointer transition-colors flex-1 ${role === 'admin' ? 'bg-blue-50 border-blue-500 text-blue-700 ring-1 ring-blue-500' : 'bg-white border-slate-200 hover:bg-slate-50'}`}>
                  <input type="radio" name="role" value="admin" checked={role === 'admin'} onChange={() => setRole('admin')} className="text-blue-600 focus:ring-blue-500 w-4 h-4 hidden" />
                  <span className="text-sm font-medium mx-auto">Admin</span>
                </label>
              </div>
            </div>

            <div className="space-y-2 relative">
              <label className="text-sm font-medium text-slate-700">Email</label>
              <Input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setShowAccounts(true);
                }}
                onClick={() => setShowAccounts(true)}
                onFocus={() => setShowAccounts(true)}
                onBlur={() => setTimeout(() => setShowAccounts(false), 200)}
                required
                autoComplete="email"
              />
              {showAccounts && savedAccounts.length > 0 && (
                <div className="absolute top-[70px] left-0 right-0 bg-white border border-slate-200 rounded-md shadow-xl z-20 max-h-48 overflow-y-auto enter-animation">
                  {savedAccounts.map((acc, index) => (
                    <div 
                      key={index}
                      className="px-4 py-3 hover:bg-slate-50 border-b border-slate-100 last:border-0 cursor-pointer text-sm text-slate-700 transition-colors flex flex-col items-start"
                      onMouseDown={(e) => {
                        // Use onMouseDown to prevent the input from losing focus before this fires, or rely on the onBlur timeout
                        e.preventDefault(); 
                        setEmail(acc.email);
                        setPassword(acc.password);
                        setRole(acc.role || 'user');
                        setShowAccounts(false);
                      }}
                    >
                      <span className="font-semibold text-slate-800">{acc.email}</span>
                      <span className="text-xs text-slate-500 capitalize">{acc.role || 'user'}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Password</label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </div>
            <Button type="submit" className="w-full">Log in</Button>
          </form>
        </CardContent>
        <CardFooter className="justify-center">
          <p className="text-sm text-slate-500">
            Don't have an account? <Link to="/register" className="text-blue-600 hover:underline transition-colors font-medium">Sign up</Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
