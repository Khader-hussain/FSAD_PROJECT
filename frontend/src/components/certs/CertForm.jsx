import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

export default function CertForm({ onSuccess, onCancel, editCert }) {
  const [name, setName] = useState(editCert ? editCert.name : '');
  const [issuingOrg, setIssuingOrg] = useState(editCert ? editCert.issuingOrg : '');
  const [issueDate, setIssueDate] = useState(editCert ? editCert.issueDate.split('T')[0] : '');
  const [expiryDate, setExpiryDate] = useState(editCert && editCert.expiryDate ? editCert.expiryDate.split('T')[0] : '');
  const [document, setDocument] = useState(null);
  const { user } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('name', name);
    formData.append('issuingOrg', issuingOrg);
    formData.append('issueDate', issueDate);
    if (expiryDate) formData.append('expiryDate', expiryDate);
    if (document) formData.append('document', document);

    const config = {
      headers: {
        'Content-Type': 'multipart/form-data',
        Authorization: `Bearer ${user.token}`,
      },
    };

    try {
      if (editCert) {
        await axios.put(`http://localhost:5000/api/certs/${editCert.id}`, formData, config);
      } else {
        await axios.post('http://localhost:5000/api/certs', formData, config);
      }
      onSuccess();
    } catch (error) {
      console.error('Error saving cert', error);
      alert('Error saving certification');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-700">Certification Name</label>
        <Input value={name} onChange={(e) => setName(e.target.value)} required />
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-700">Issuing Organization</label>
        <Input value={issuingOrg} onChange={(e) => setIssuingOrg(e.target.value)} required />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">Issue Date</label>
          <Input type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} required />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">Expiry Date (Optional)</label>
          <Input type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} />
        </div>
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-700">Certificate File (Image/PDF)</label>
        <Input type="file" onChange={(e) => setDocument(e.target.files[0])} accept=".pdf,.png,.jpg,.jpeg" />
      </div>
      <div className="flex justify-end space-x-2 pt-4">
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit">{editCert ? 'Update' : 'Save'}</Button>
      </div>
    </form>
  );
}
