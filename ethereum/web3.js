import Web3 from 'web3';
let web3;

if (typeof window !== 'undefined' && typeof window.ethereum !== 'undefined') {
    web3 = new Web3(window.ethereum);
} else if(typeof window !== 'undefined' && typeof window.web3 !== 'undefined') {
    web3 = new Web3(window.web3.currentProvider);
} else {
     const rpcUrl = process.env.NEXT_PUBLIC_ETHEREUM_RPC_URL;
     const provider = rpcUrl ? new Web3.providers.HttpProvider(rpcUrl) : undefined;
     web3 = new Web3(provider);
}

export default web3;
