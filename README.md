# CrowdSpark

CrowdSpark is an educational decentralized crowdfunding app built with Next.js, React, Web3, and Solidity. It demonstrates how a campaign factory contract can create crowdfunding campaigns, accept contributions, create spending requests, and let contributors approve requests before funds are finalized.

> This app is for educational purposes only. Do not use it for real fundraising or financial transactions.

## Screenshots

### Open Campaigns

![Open campaigns page](docs/screenshots/home.png)

### Create Campaign

![Create campaign page](docs/screenshots/create-campaign.png)

### Spending Requests

![Requests page](docs/screenshots/requests.png)

## What It Does

- Lists campaigns deployed by a factory contract.
- Creates new campaigns with a minimum contribution in wei.
- Shows campaign details including balance, minimum contribution, contributors, and request count.
- Lets users contribute ETH through MetaMask.
- Lets the campaign manager create spending requests.
- Lets contributors approve spending requests.
- Reads live contract data from Sepolia through Web3.

## Tech Stack

- Next.js 12
- React 18
- Web3.js
- Solidity 0.8.x
- Ganache and Mocha for contract tests
- Sass modules for styling
- MetaMask for browser wallet transactions

## Project Structure

```text
components/          Shared layout and campaign UI components
data/                Demo/mock campaign data used as fallback examples
ethereum/            Solidity contracts, compiled ABIs, Web3 helpers, deploy scripts
pages/               Next.js pages and campaign routes
styles/              Sass module styles
test/                Smart contract tests
docs/screenshots/    README screenshots
```

## Smart Contract Overview

The app uses two contracts in `ethereum/contracts/Campaign.sol`:

- `CampaignFactory`
  - Deploys new `Campaign` contracts.
  - Stores deployed campaign addresses.

- `Campaign`
  - Stores the manager and minimum contribution.
  - Accepts contributions.
  - Tracks contributors.
  - Allows the manager to create spending requests.
  - Allows contributors to approve requests.
  - Allows the manager to finalize approved requests.

## Environment Variables

Create a local env file:

```bash
cp .env.example .env.local
```

Required for the frontend:

```text
NEXT_PUBLIC_ETHEREUM_RPC_URL=
NEXT_PUBLIC_CAMPAIGN_FACTORY_ADDRESS=
```

Required only for deploying contracts:

```text
ETHEREUM_RPC_URL=
CAMPAIGN_DEPLOYER_MNEMONIC=
```

Notes:

- `NEXT_PUBLIC_` variables are bundled into the browser.
- Never commit `.env.local`.
- Keep `CAMPAIGN_DEPLOYER_MNEMONIC` private.
- Use a test wallet and Sepolia ETH only.

## Local Development

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## Build

```bash
npm run build
```

Run the production build locally:

```bash
npm run start
```

## Testing

Run the smart contract tests:

```bash
npm test
```

The tests use Ganache locally and cover:

- Factory deployment
- Campaign manager assignment
- Contributions
- Minimum contribution validation
- Spending request creation
- Request approval by contributors

## Compile Contracts

After editing Solidity:

```bash
node ethereum/compile.js
```

This regenerates the ABI/build files in `ethereum/build`.

## Deploy Contracts

Make sure `.env.local` has:

```text
ETHEREUM_RPC_URL=
CAMPAIGN_DEPLOYER_MNEMONIC=
```

Deploy the factory:

```bash
node ethereum/deploy.js
```

Copy the deployed address into:

```text
NEXT_PUBLIC_CAMPAIGN_FACTORY_ADDRESS=
```

Restart the Next.js server after changing environment variables.

## Vercel Deployment

Add these environment variables in Vercel:

```text
NEXT_PUBLIC_ETHEREUM_RPC_URL
NEXT_PUBLIC_CAMPAIGN_FACTORY_ADDRESS
```

Then deploy the repo through Vercel. The Solidity contracts must already be deployed to the target network before the frontend can read or write campaign data.

## Important Limitations

- Existing deployed campaigns keep the bytecode they were deployed with. If the contract changes, redeploy the factory to create campaigns with the new logic.
- The frontend can only list campaigns known to the configured factory address.
- MetaMask must be connected to the same network as the configured RPC and factory.
- Contributors can approve each request only once.
- Only a campaign manager can create and finalize spending requests.

## Educational Notice

CrowdSpark is a learning project. It is intended to demonstrate blockchain application patterns and should not be used for production fundraising, investment activity, or financial transactions.
