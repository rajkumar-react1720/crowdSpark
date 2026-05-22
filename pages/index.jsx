import React from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Plus, Rocket, Zap } from 'lucide-react';
import CampaignCard from '../components/campaigns/CampaignCard';
import factory from '../ethereum/factory';
import { createCampaignFromAddress, getCampaignData } from '../ethereum/campaignData';
import s from '../styles/Home.module.scss';

export default function Home() {
  const { data: campaignIds = [], isLoading: isLoadingCampaignIds } = useQuery({
    queryKey: ['campaignsIds'],
    queryFn: () => factory.methods.getDeployedCampaigns().call(),
  });

  const { data: liveCampaigns, isLoading: isLoadingCampaigns } = useQuery({
    queryKey: ['campaigns', campaignIds],
    queryFn: () => Promise.all(
      campaignIds.map((address, index) => getCampaignData(address, index))
    ),
    enabled: campaignIds.length > 0,
  });

  const campaigns = liveCampaigns || campaignIds.map(createCampaignFromAddress);
  const isLoading = isLoadingCampaignIds || isLoadingCampaigns;

  return (
    <div>
      <div className={s.hero}>
        <div className={s.eyebrow}>
          <Zap />
          <span>Decentralized Crowdfunding</span>
        </div>
        <div className={s.heroRow}>
          <div>
            <h1 className={s.title}>Open Campaigns</h1>
            <p className={s.subtitle}>Fund the next big idea. Transparent, trustless, community-driven.</p>
          </div>
          <Link href="/campaigns/new">
            <a className={s.createBtn}><Rocket size={17} /> Create Campaign</a>
          </Link>
        </div>
      </div>

      {isLoading && (
        <div className="page-center"><div className="spinner" /></div>
      )}

      {!isLoading && campaigns.length === 0 && (
        <div>
          <div className={s.emptyIcon}><Rocket /></div>
          <h3>No campaigns yet</h3>
          <p>Be the first to create a campaign.</p>
          <Link href="/campaigns/new">
            <a className={s.emptyBtn}><Plus size={16} /> Create Campaign</a>
          </Link>
        </div>
      )}

      {!isLoading && campaigns.length > 0 && (
        <div className={s.grid}>
          {campaigns.map((campaign, i) => (
            <CampaignCard key={campaign.id} campaign={campaign} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
