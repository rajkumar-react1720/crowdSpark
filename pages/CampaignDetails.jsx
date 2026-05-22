import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useQuery } from '@tanstack/react-query';
import { Wallet, Users, Clock, Coins, ArrowLeft, FileText } from 'lucide-react';
import StatCard from '@/components/campaigns/StatCard';
import ContributeForm from '@/components/campaigns/ContributeForm';
import { getCampaign } from '@/data/mockCampaigns';
import { getCampaignData, getContributorsCount } from '@/ethereum/campaignData';
import s from '@/styles/CampaignDetails.module.scss';

export default function CampaignDetails() {
  const router = useRouter();
  const { id } = router.query;
  const mockCampaign = typeof id === 'string' ? getCampaign(id) : null;
  const {
    data: liveCampaign,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['campaign', id],
    queryFn: () => getCampaignData(id),
    enabled: router.isReady && typeof id === 'string' && !mockCampaign,
  });
  const campaign = mockCampaign || liveCampaign;

  if (!router.isReady || isLoading) return <div className="page-center"><div className="spinner" /></div>;
  if (!campaign || isError) return (
    <div style={{ textAlign: 'center', padding: '4rem' }}>
      <h2>Campaign not found</h2>
      <Link href="/"><a style={{ color: '#14f5c5' }}>Go back</a></Link>
    </div>
  );

  const stats = [
    { label: 'Campaign Balance', value: `${campaign.balance || 0} ETH`, icon: Wallet },
    { label: 'Minimum Contribution', value: `${campaign.minimum_contribution} wei`, icon: Coins },
    { label: 'Pending Requests', value: campaign.pending_requests_count || 0, icon: Clock },
    { label: 'Contributors', value: String(getContributorsCount(campaign)), icon: Users },
  ];

  return (
    <div>
      <Link href="/"><a className={s.back}><ArrowLeft /> Back to campaigns</a></Link>

      <div className={s.header}>
        <h1 className={s.title}>{campaign.title || 'Campaign Details'}</h1>
        <p className={s.address}>{campaign.address}</p>
      </div>

      <div className={s.body}>
        <div className={s.left}>
          <div className={s.statsGrid}>
            {stats.map((stat, i) => (
              <StatCard key={stat.label} {...stat} index={i} />
            ))}
          </div>
          <Link href={`/campaigns/${id}/requests`}>
            <a className={s.requestsBtn}><FileText size={16} /> View Requests</a>
          </Link>
        </div>
        <ContributeForm campaign={campaign} />
      </div>
    </div>
  );
}
