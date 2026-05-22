import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Plus, CheckCircle, XCircle } from 'lucide-react';
import { getCampaign, getRequests } from '@/data/mockCampaigns';
import {
  approveCampaignRequest,
  getCampaignData,
  getCampaignRequests,
  getContributorsCount,
} from '@/ethereum/campaignData';
import s from '@/styles/Requests.module.scss';

export default function Requests() {
  const router = useRouter();
  const { id } = router.query;
  const queryClient = useQueryClient();
  const [approvingIndex, setApprovingIndex] = useState(null);
  const mockCampaign = typeof id === 'string' ? getCampaign(id) : null;
  const mockRequests = typeof id === 'string' ? getRequests(id) : [];
  const {
    data: liveCampaign,
    isLoading: isLoadingCampaign,
  } = useQuery({
    queryKey: ['campaign', id],
    queryFn: () => getCampaignData(id),
    enabled: router.isReady && typeof id === 'string' && !mockCampaign,
  });
  const {
    data: liveRequests,
    isLoading: isLoadingRequests,
  } = useQuery({
    queryKey: ['campaignRequests', id],
    queryFn: () => getCampaignRequests(id),
    enabled: router.isReady && typeof id === 'string' && !mockCampaign,
  });
  const campaign = mockCampaign || liveCampaign;
  const requests = mockCampaign ? mockRequests : (liveRequests || []);
  const isLoading = !router.isReady || isLoadingCampaign || isLoadingRequests;
  const contributorsCount = getContributorsCount(campaign);

  const handleApproveRequest = async (requestIndex) => {
    if (mockCampaign) {
      window.alert('Approve is disabled for demo campaigns.');
      return;
    }

    if (typeof id !== 'string') {
      window.alert('Campaign address is missing.');
      return;
    }

    if (!window.ethereum) {
      window.alert('Please connect a wallet to approve requests.');
      return;
    }

    setApprovingIndex(requestIndex);
    try {
      const [account] = await window.ethereum.request({ method: 'eth_requestAccounts' });

      await approveCampaignRequest(id, requestIndex, account);

      queryClient.setQueryData(['campaignRequests', id], (currentRequests) => (
        currentRequests?.map((request, index) => (
          index === requestIndex
            ? {
                ...request,
                approval_count: String(Number(request.approval_count || 0) + 1),
              }
            : request
        ))
      ));

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['campaign', id] }),
        queryClient.invalidateQueries({ queryKey: ['campaignRequests', id] }),
        queryClient.invalidateQueries({ queryKey: ['campaigns'] }),
      ]);

      await queryClient.refetchQueries({ queryKey: ['campaignRequests', id] });

      window.alert('Request approved successfully.');
    } catch (err) {
      window.alert(err?.message || 'Approval failed. You must be a contributor and can only approve once.');
    } finally {
      setApprovingIndex(null);
    }
  };

  if (isLoading) return <div className="page-center"><div className="spinner" /></div>;

  return (
    <div>
      <Link href={`/campaigns/${id}`}><a className={s.back}><ArrowLeft /> Back to campaign</a></Link>

      <div className={s.topRow}>
        <div className={s.titleGroup}>
          <h1 className={s.heading}>Pending Requests</h1>
          <p className={s.count}>Found {requests.length} request{requests.length !== 1 ? 's' : ''}</p>
        </div>
        <Link href={`/campaigns/${id}/requests/new`}>
          <a className={s.addBtn}><Plus size={16} /> Add Request</a>
        </Link>
      </div>

      {requests.length === 0 && (
        <div className={s.tableWrap}>
          <div className={s.empty}>
            <p>No requests yet for this campaign.</p>
            <Link href={`/campaigns/${id}/requests/new`}>
              <a className={s.emptyBtn}><Plus size={16} /> Create First Request</a>
            </Link>
          </div>
        </div>
      )}

      {requests.length > 0 && (
        <div className={s.tableWrap}>
          <div className={s.tableScroll}>
            <table>
              <thead className={s.thead}>
                <tr>
                  <th>ID</th>
                  <th>Description</th>
                  <th>Amount</th>
                  <th>Recipient</th>
                  <th>Approval Count</th>
                  <th>Approve</th>
                  <th>Reject</th>
                </tr>
              </thead>
              <tbody className={s.tbody}>
                {requests.map((req, i) => (
                  <tr key={req.id}>
                    <td>{i + 1}</td>
                    <td>{req.description}</td>
                    <td>{req.amount}</td>
                    <td className={s.mono}>{req.recipient}</td>
                    <td>
                      <span className={s.badge}>
                        {req.approval_count || 0}/{contributorsCount}
                      </span>
                    </td>
                    <td>
                      {req.status === 'pending' ? (
                        <button
                          className={s.approveBtn}
                          disabled={approvingIndex === i}
                          onClick={() => handleApproveRequest(i)}
                        >
                          <CheckCircle size={14} /> {approvingIndex === i ? 'Approving...' : 'Approve'}
                        </button>
                      ) : '—'}
                    </td>
                    <td>
                      {req.status === 'pending' ? (
                        <button className={s.rejectBtn} onClick={() => window.alert('Reject is disabled in demo mode.')}>
                          <XCircle size={14} /> Reject
                        </button>
                      ) : (
                        <span className={`${s.statusBadge} ${s[req.status]}`}>{req.status}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
