import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useQueryClient } from '@tanstack/react-query';
import { Send, Loader2, ArrowLeft } from 'lucide-react';
import { createCampaignRequest } from '@/ethereum/campaignData';
import s from '@/styles/CreateRequest.module.scss';

export default function CreateRequest() {
  const router = useRouter();
  const { id } = router.query;
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ description: '', amount: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (typeof id !== 'string') {
      window.alert('Campaign address is missing.');
      return;
    }

    if (!form.description.trim()) {
      window.alert('Please enter a request description');
      return;
    }

    if (!/^\d+$/.test(form.amount) || BigInt(form.amount) <= 0n) {
      window.alert('Please enter a valid request value in wei');
      return;
    }

    if (!window.ethereum) {
      window.alert('Please connect a wallet to create a request.');
      return;
    }

    setLoading(true);
    try {
      const [account] = await window.ethereum.request({ method: 'eth_requestAccounts' });

      await createCampaignRequest(id, {
        description: form.description.trim(),
        value: form.amount,
        recipient: account,
      }, account);

      queryClient.invalidateQueries({ queryKey: ['campaign', id] });
      queryClient.invalidateQueries({ queryKey: ['campaignRequests', id] });
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });

      window.alert('Request created successfully.');
      router.push(`/campaigns/${id}/requests`);
    } catch (err) {
      window.alert(err?.message || 'Request creation failed. Only the campaign manager can create requests.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={s.wrap}>
      <Link href={`/campaigns/${id}/requests`}><a className={s.back}><ArrowLeft /> Back to requests</a></Link>

      <h1 className={s.heading}>Create a Request</h1>
      <p className={s.sub}>Submit a spending request for manager approval on the campaign contract.</p>

      <div className={s.card}>
        <form className={s.form} onSubmit={handleSubmit}>
          <div className={s.field}>
            <label className={s.label}>Description</label>
            <input
              placeholder="Buy Batteries"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={s.input}
            />
          </div>
          <div className={s.field}>
            <label className={s.label}>Value (wei)</label>
            <input
              type="number"
              placeholder="100"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              className={s.input}
            />
          </div>
          <button type="submit" disabled={loading} className={s.btn}>
            {loading ? <Loader2 size={16} /> : <Send size={16} />}
            {loading ? 'Creating...' : 'Create Request'}
          </button>
        </form>
      </div>
    </div>
  );
}
