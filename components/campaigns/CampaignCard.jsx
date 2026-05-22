import React from 'react';
import Link from 'next/link';
import { ArrowRight, Wallet, Users } from 'lucide-react';
import { getContributorsCount } from '@/ethereum/campaignData';
import s from '../../styles/CampaignCard.module.scss';

export default function CampaignCard({ campaign }) {
  const contributorsCount = getContributorsCount(campaign);

  return (
    <div>
      <Link href={`/campaigns/${campaign.id}`}>
        <a className={s.card}>
          <div className={s.inner}>
            <div className={s.header}>
              <div className={s.titleGroup}>
                <div className={s.name}>{campaign.title || 'Untitled Campaign'}</div>
                <div className={s.address}>{campaign.address}</div>
              </div>
              <span className={s.badge}>Active</span>
            </div>

            {campaign.description && (
              <p className={s.description}>{campaign.description}</p>
            )}

            <div className={s.meta}>
              <div className={s.metaItem}>
                <Wallet /> {campaign.balance || 0} ETH
              </div>
              <div className={s.metaItem}>
                <Users /> {String(contributorsCount)} contributors
              </div>
            </div>

            <div className={s.footer}>
              <span className={s.minLabel}>Min: {campaign.minimum_contribution} wei</span>
              <span className={s.arrow}>View Campaign <ArrowRight /></span>
            </div>
          </div>
        </a>
      </Link>
    </div>
  );
}
