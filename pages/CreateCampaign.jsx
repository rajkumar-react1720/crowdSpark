import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useQueryClient } from '@tanstack/react-query';
import { Rocket, Loader2, ArrowLeft } from 'lucide-react';
import factory from '@/ethereum/factory';
import s from '@/styles/CreateCampaign.module.scss';

export default function CreateCampaign() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [minimumContribution, setMinimumContribution] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!/^\d+$/.test(minimumContribution) || BigInt(minimumContribution) <= 0n) {
      window.alert('Please enter a valid minimum contribution in wei');
      return;
    }

    if (!window.ethereum) {
      window.alert('Please connect a wallet to create a campaign.');
      return;
    }

    setLoading(true);
    try {
      const [account] = await window.ethereum.request({ method: 'eth_requestAccounts' });

      await factory.methods.createCampaign(minimumContribution).send({
        from: account,
      });

      const deployedCampaigns = await factory.methods.getDeployedCampaigns().call();
      const address = deployedCampaigns[deployedCampaigns.length - 1];

      queryClient.invalidateQueries({ queryKey: ['campaignsIds'] });
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });

      router.push(`/campaigns/${address}`);
    } catch (err) {
      window.alert(err?.message || 'Campaign creation failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={s.wrap}>
      <Link href="/"><a className={s.back}><ArrowLeft /> Back to campaigns</a></Link>

      <h1 className={s.heading}>Create a Campaign</h1>
      <p className={s.sub}>Set the minimum contribution required by the smart contract.</p>

      <div className={s.card}>
        <form className={s.form} onSubmit={handleSubmit}>
          <div className={s.field}>
            <label className={s.label}>Minimum Contribution (wei)</label>
            <input
              type="number"
              placeholder="100"
              value={minimumContribution}
              onChange={(e) => setMinimumContribution(e.target.value)}
              className={s.input}
            />
          </div>
          <button type="submit" disabled={loading} className={s.btn}>
            {loading ? <Loader2 size={16} /> : <Rocket size={16} />}
            {loading ? 'Creating...' : 'Create Campaign'}
          </button>
        </form>
      </div>
    </div>
  );
}
