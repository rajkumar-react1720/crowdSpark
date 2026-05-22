import web3 from './web3';
import campaign from './campaign';

function shortAddress(address) {
  if (!address) return '';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function campaignTitle(index) {
  return Number.isInteger(index) ? `Campaign ${index + 1}` : 'Live Campaign';
}

function normalizeRequest(address, request, index) {
  const description = request.description ?? request[0];
  const value = request.value ?? request[1];
  const recipient = request.recipient ?? request[2];
  const complete = request.complete ?? request[3];
  const approvalCount = request.approvalCount ?? request[4];

  return {
    id: `${address}-request-${index}`,
    description,
    amount: `${value} wei`,
    value,
    recipient,
    approval_count: approvalCount,
    status: complete ? 'complete' : 'pending',
  };
}

export async function getCampaignData(address, index) {
  const instance = campaign(address);

  const [minimumContribution, contributorsCount, manager, balanceWei, requestsCount] = await Promise.all([
    instance.methods.minimumContribution().call(),
    instance.methods.approversCount().call(),
    instance.methods.manager().call(),
    web3.eth.getBalance(address),
    getCampaignRequestsCount(address),
  ]);

  return {
    id: address,
    title: campaignTitle(index),
    description: `Live campaign deployed at ${shortAddress(address)}.`,
    address,
    balance: web3.utils.fromWei(balanceWei, 'ether'),
    minimum_contribution: minimumContribution,
    contributors_count: contributorsCount,
    pending_requests_count: requestsCount,
    manager,
  };
}

export function createCampaignFromAddress(address, index) {
  return {
    id: address,
    title: campaignTitle(index),
    description: `Live campaign deployed at ${shortAddress(address)}.`,
    address,
    balance: 0,
    minimum_contribution: '...',
    contributors_count: 0,
    pending_requests_count: 0,
  };
}

export function getContributorsCount(campaignData) {
  return (
    campaignData?.contributors_count
    ?? campaignData?.contributorsCount
    ?? campaignData?.approversCount
    ?? campaignData?.approvers_count
    ?? 0
  );
}

export async function createCampaignRequest(address, request, from) {
  const instance = campaign(address);

  return instance.methods
    .createRequest(request.description, request.value, request.recipient)
    .send({ from });
}

export async function approveCampaignRequest(address, requestIndex, from) {
  const instance = campaign(address);

  return instance.methods.approveRequest(requestIndex).send({ from });
}

export async function getCampaignRequestsCount(address) {
  const instance = campaign(address);

  try {
    return Number(await instance.methods.getRequestsCount().call());
  } catch (err) {
    const requests = await getLegacyCampaignRequests(address);
    return requests.length;
  }
}

async function getCampaignRequestsByIndex(address, count) {
  const instance = campaign(address);

  return Promise.all(
    Array.from({ length: count }, async (_, index) => {
      const request = await instance.methods.getRequest(index).call();
      return normalizeRequest(address, request, index);
    })
  );
}

async function getLegacyCampaignRequests(address, maxRequests = 50) {
  const instance = campaign(address);
  const requests = [];

  for (let index = 0; index < maxRequests; index += 1) {
    try {
      const request = await instance.methods.getRequest(index).call();
      requests.push(normalizeRequest(address, request, index));
    } catch (err) {
      break;
    }
  }

  return requests;
}

export async function getCampaignRequests(address) {
  const instance = campaign(address);

  try {
    const requestCount = Number(await instance.methods.getRequestsCount().call());
    return getCampaignRequestsByIndex(address, requestCount);
  } catch (err) {
    return getLegacyCampaignRequests(address);
  }
}
