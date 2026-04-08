import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import CertForm from '../components/certs/CertForm';
import { AlertCircle, FileText, CalendarDays, ExternalLink, Edit, Trash2 } from 'lucide-react';

export default function UserDashboard() {
  const [certs, setCerts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingCert, setEditingCert] = useState(null);
  const { user } = useAuth();

  const fetchCerts = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/certs', {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      setCerts(data);
    } catch (error) {
      console.error('Error fetching certs', error);
    }
  };

  useEffect(() => {
    if (user) fetchCerts();
  }, [user]);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this certification?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/certs/${id}`, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      fetchCerts();
    } catch (error) {
      console.error('Error deleting cert', error);
    }
  };

  const getStatus = (expiryDate) => {
    if (!expiryDate) return null;
    const daysUntilExpiry = Math.ceil((new Date(expiryDate) - new Date()) / (1000 * 60 * 60 * 24));
    
    if (daysUntilExpiry < 0) return { label: 'Expired', color: 'text-red-600 bg-red-100' };
    if (daysUntilExpiry <= 30) return { label: 'Expiring Soon', color: 'text-amber-600 bg-amber-100' };
    return { label: 'Valid', color: 'text-emerald-600 bg-emerald-100' };
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">My Certifications</h1>
        <Button onClick={() => { setEditingCert(null); setShowForm(true); }}>
          Add Certification
        </Button>
      </div>

      {showForm && (
        <Card className="mb-8 border-blue-200 shadow-md">
          <CardHeader>
            <CardTitle>{editingCert ? 'Edit Certification' : 'Add New Certification'}</CardTitle>
          </CardHeader>
          <CardContent>
            <CertForm
              editCert={editingCert}
              onSuccess={() => { setShowForm(false); fetchCerts(); }}
              onCancel={() => setShowForm(false)}
            />
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {certs.map(cert => {
          const status = getStatus(cert.expiryDate);
          return (
            <Card key={cert.id} className="flex flex-col hover:shadow-md transition-shadow">
              <CardHeader className="pb-4">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <CardTitle className="text-lg">{cert.name}</CardTitle>
                    <p className="text-sm font-medium text-slate-500 flex items-center gap-1">
                      <FileText className="w-4 h-4" /> {cert.issuingOrg}
                    </p>
                  </div>
                  {status && (
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${status.color}`}>
                      {status.label}
                    </span>
                  )}
                </div>
              </CardHeader>
              <CardContent className="pb-4 flex-grow space-y-3">
                <div className="flex items-center text-sm text-slate-600 gap-2">
                  <CalendarDays className="w-4 h-4" />
                  <span>Issued: {new Date(cert.issueDate).toLocaleDateString()}</span>
                </div>
                {cert.expiryDate && (
                  <div className="flex items-center text-sm text-slate-600 gap-2">
                    <AlertCircle className="w-4 h-4" />
                    <span>Expires: {new Date(cert.expiryDate).toLocaleDateString()}</span>
                  </div>
                )}
                {cert.documentUrl && (
                  <a href={`http://localhost:5000${cert.documentUrl}`} target="_blank" rel="noreferrer" className="flex items-center text-sm text-blue-600 hover:underline gap-1 mt-2">
                    <ExternalLink className="w-4 h-4" /> View Certificate
                  </a>
                )}
              </CardContent>
              <CardFooter className="border-t border-slate-100 pt-4 flex justify-end space-x-2">
                <Button variant="ghost" size="sm" onClick={() => { setEditingCert(cert); setShowForm(true); }}>
                  <Edit className="w-4 h-4 mr-1" /> Edit
                </Button>
                <Button variant="danger" size="sm" onClick={() => handleDelete(cert.id)}>
                  <Trash2 className="w-4 h-4 mr-1" /> Delete
                </Button>
              </CardFooter>
            </Card>
          );
        })}
        {certs.length === 0 && !showForm && (
          <div className="col-span-full py-12 text-center text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-300">
            No certifications found. Add your first certification to start tracking!
          </div>
        )}
      </div>
    </div>
  );
}
