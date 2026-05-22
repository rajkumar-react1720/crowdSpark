const campaignSeeds = [
  {
    title: 'Open Source Wallet Dashboard',
    focus: 'wallet analytics, balances, and campaign activity',
    impact: 'give contributors a clear view of how funds move through each campaign',
    balance: 4.2,
    minimumContribution: 100,
    contributors: 18,
    managerSeed: 'manager-wallet-dashboard',
    requests: [
      ['UI design system and dashboard prototype', '0.8 ETH', 11, 'pending'],
      ['Smart contract audit deposit', '1.2 ETH', 9, 'pending'],
    ],
  },
  {
    title: 'Community Solar Microgrid',
    focus: 'solar hardware, battery storage, and neighborhood energy monitoring',
    impact: 'fund a transparent microgrid pilot with milestone-based vendor payments',
    balance: 11.75,
    minimumContribution: 250,
    contributors: 42,
    managerSeed: 'manager-solar-grid',
    requests: [
      ['Initial solar panel and inverter purchase', '3.5 ETH', 28, 'pending'],
      ['Battery storage site assessment', '1.1 ETH', 19, 'approved'],
    ],
  },
  {
    title: 'Developer Education DAO',
    focus: 'hands-on Solidity lessons, mentorship sessions, and project reviews',
    impact: 'help new builders ship real Web3 portfolio projects with peer-reviewed milestones',
    balance: 7.6,
    minimumContribution: 150,
    contributors: 31,
    managerSeed: 'manager-education-dao',
    requests: [
      ['Curriculum writing sprint for Solidity basics', '1.4 ETH', 17, 'pending'],
      ['Workshop recording and editing budget', '0.6 ETH', 14, 'pending'],
    ],
  },
  {
    title: 'Disaster Relief Supply Tracker',
    focus: 'inventory tracking, field reporting, and verified supply delivery',
    impact: 'make donation spending traceable from contribution to supplier payment',
    balance: 15.3,
    minimumContribution: 500,
    contributors: 57,
    managerSeed: 'manager-relief-tracker',
    requests: [
      ['Mobile field intake prototype', '2.25 ETH', 34, 'pending'],
      ['Logistics partner integration', '4.0 ETH', 41, 'pending'],
      ['Security review for supplier payout flow', '1.75 ETH', 29, 'approved'],
    ],
  },
];

function hashSeed(seed) {
  let hash = 0;

  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }

  return hash.toString(16).padStart(8, '0');
}

function mockAddress(seed) {
  const chunks = Array.from({ length: 5 }, (_, index) => hashSeed(`${seed}-${index}`));
  return `0x${chunks.join('').slice(0, 40)}`;
}

function campaignDescription(seed) {
  return `A community-funded campaign focused on ${seed.focus}. The goal is to ${seed.impact}, with every spending request visible before funds are released.`;
}

function makeCampaign(seed, index) {
  const address = mockAddress(`campaign-${seed.title}`);

  return {
    id: address,
    title: seed.title,
    description: campaignDescription(seed),
    address,
    balance: seed.balance,
    minimum_contribution: seed.minimumContribution,
    contributors_count: seed.contributors,
    pending_requests_count: seed.requests.filter((request) => request[3] === 'pending').length,
    manager: mockAddress(seed.managerSeed),
    created_at: `2026-05-${String(index + 1).padStart(2, '0')}`,
  };
}

function makeRequest(campaign, request, index) {
  const [description, amount, approvalCount, status] = request;

  return {
    id: `${campaign.id}-request-${index + 1}`,
    description,
    amount,
    recipient: mockAddress(`${campaign.id}-recipient-${index}`),
    approval_count: approvalCount,
    status,
  };
}

export const campaigns = campaignSeeds.map(makeCampaign);

export const requestsByCampaign = campaigns.reduce((requests, campaign, index) => {
  requests[campaign.id] = campaignSeeds[index].requests.map((request, requestIndex) => (
    makeRequest(campaign, request, requestIndex)
  ));

  return requests;
}, {});

export function getCampaign(id) {
  return campaigns.find((campaign) => campaign.id === id);
}

export function getRequests(id) {
  return requestsByCampaign[id] || [];
}
