import React, { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Heart, Loader2 } from 'lucide-react';
import campaignContract from '@/ethereum/campaign';
import s from '@/styles/ContributeForm.module.scss';

export default function ContributeForm({ campaign, onContributed }) {
  const queryClient = useQueryClient();
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const onClickContribute = async (e) => {
    e.preventDefault();

    if (!/^\d+$/.test(amount) || BigInt(amount) <= 0n) {
      window.alert('Please enter a valid amount in wei');
      return;
    }

    const minimumContribution = /^\d+$/.test(String(campaign.minimum_contribution))
      ? BigInt(campaign.minimum_contribution)
      : null;

    if (minimumContribution !== null && BigInt(amount) <= minimumContribution) {
      window.alert(`Contribution must be greater than ${campaign.minimum_contribution} wei`);
      return;
    }

    if (!campaign.address) {
      window.alert('Campaign address is missing.');
      return;
    }

    if (!window.ethereum) {
      window.alert('Please connect a wallet to contribute.');
      return;
    }

    setLoading(true);

    try {
      const [account] = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const instance = campaignContract(campaign.address);

      await instance.methods.contribute().send({
        from: account,
        value: amount,
      });

      setAmount('');
      queryClient.invalidateQueries({ queryKey: ['campaign', campaign.id] });
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      onContributed?.();
      window.alert('Contribution successful.');
    } catch (err) {
      window.alert(err?.message || 'Contribution failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={s.card}>
      <h3 className={s.title}>Contribute to this campaign!</h3>
      <p className={s.sub}>Minimum: {campaign.minimum_contribution} wei</p>
      <form onSubmit={onClickContribute}>
        <div className={s.field}>
          <label className={s.label}>Amount (wei)</label>
          <input
            type="number"
            placeholder="100"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className={s.input}
          />
        </div>
        <button type="submit" disabled={loading} className={s.btn}>
          {loading ? <Loader2 size={16} /> : <Heart size={16} />}
          Contribute!
        </button>
      </form>
    </div>
  );
}
