import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Bell, Search } from 'lucide-react';

export default function AdminDashboard() {
  const [certs, setCerts] = useState([]);
  const [search, setSearch] = useState('');
  const { user } = useAuth();

  const fetchCerts = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/admin/certs', {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      setCerts(data);
    } catch (error) {
      console.error('Error fetching certs for admin', error);
    }
  };

  useEffect(() => {
    if (user && user.role === 'admin') fetchCerts();
  }, [user]);

  const handleRemind = async (certId) => {
    try {
      await axios.post('http://localhost:5000/api/admin/remind', { certId }, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      alert('Reminder sent successfully!');
    } catch (error) {
      console.error('Error sending reminder', error);
      alert('Error sending reminder');
    }
  };

  const filteredCerts = certs.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    (c.user?.name || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Admin Dashboard</h1>
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input 
            className="pl-9" 
            placeholder="Search certs or users..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCerts.map((cert) => (
          <Card key={cert.id}>
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-lg text-slate-900">{cert.name}</CardTitle>
              <p className="text-sm text-slate-500">{cert.issuingOrg}</p>
            </CardHeader>
            <CardContent className="pt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">User:</span>
                <span className="font-medium text-slate-900">{cert.user?.name || 'Unknown'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Email:</span>
                <span className="text-slate-900">{cert.user?.email || 'Unknown'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Expiry:</span>
                <span className={!cert.expiryDate ? 'text-slate-500' : new Date(cert.expiryDate) < new Date() ? 'text-red-600 font-semibold' : 'text-slate-900'}>
                  {cert.expiryDate ? new Date(cert.expiryDate).toLocaleDateString() : 'N/A'}
                </span>
              </div>
            </CardContent>
            <CardFooter className="pt-0 border-t border-slate-100 mt-4 flex justify-end">
              <Button onClick={() => handleRemind(cert.id)} variant="secondary" className="w-full mt-4">
                <Bell className="w-4 h-4 mr-2" />
                Send Reminder
              </Button>
            </CardFooter>
          </Card>
        ))}
        {filteredCerts.length === 0 && (
          <div className="col-span-full py-12 text-center text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-300">
            No certifications found matching your search.
          </div>
        )}
      </div>
    </div>
  );
}
