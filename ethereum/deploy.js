const HDWalletProvider = require('@truffle/hdwallet-provider');
const { Web3 } = require('web3');
const fs = require('fs');
const path = require('path');

const compiledFactory = require('../ethereum/build/CampaignFactory.json');

function loadLocalEnv() {
    const envPath = path.resolve(__dirname, '..', '.env.local');
    if (!fs.existsSync(envPath)) return;

    const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
    for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;

        const [key, ...valueParts] = trimmed.split('=');
        if (!key || process.env[key]) continue;

        process.env[key] = valueParts.join('=').replace(/^["']|["']$/g, '');
    }
}

loadLocalEnv();

const deploy = async()=> {
    const mnemonic = process.env.CAMPAIGN_DEPLOYER_MNEMONIC;
    const rpcUrl = process.env.ETHEREUM_RPC_URL || process.env.NEXT_PUBLIC_ETHEREUM_RPC_URL;

    if (!mnemonic || !rpcUrl) {
        throw new Error('Missing CAMPAIGN_DEPLOYER_MNEMONIC or ETHEREUM_RPC_URL in environment.');
    }

    const provider = new HDWalletProvider(
        mnemonic,
        rpcUrl
    );
    const web3 = new Web3(provider);

    const accounts = await web3.eth.getAccounts();
    console.log('Attempting to deploy from account', accounts[0]);

    const result = await new web3.eth.Contract(compiledFactory.abi)
    .deploy({
        data: compiledFactory.evm.bytecode.object
    })
    .send({
        from: accounts[0],
        gas: '3000000'
    });

    console.log('Contract deployed to', result.options.address);
    console.log('Set NEXT_PUBLIC_CAMPAIGN_FACTORY_ADDRESS to this address in .env.local and Vercel.');
    provider.engine.stop();
}

if (require.main === module) {
    deploy();
}

module.exports = deploy;

 
