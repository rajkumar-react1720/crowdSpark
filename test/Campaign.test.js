const assert = require('assert');
const ganache = require('ganache');
const { Web3 } = require('web3');

const web3 = new Web3(ganache.provider());
const compiledFactory = require('../ethereum/build/CampaignFactory.json');
const compailedCampagin = require('../ethereum/build/Campaign.json');

let accounts;
let factory;
let campaignAddress;
let campaign;

describe('Campaigns', () => {
    before(async() => {
        accounts = await web3.eth.getAccounts();
        factory = await new web3.eth.Contract(compiledFactory.abi)
        .deploy({
            data: compiledFactory.evm.bytecode.object
        })
        .send({
            from: accounts[0], gas: '3000000'
        });
       await factory.methods.createCampaign('100').send({
        from: accounts[0],
        gas: '3000000'
       });
       [campaignAddress] = await factory.methods.getDeployedCampaigns().call();
       campaign = await new web3.eth.Contract(compailedCampagin.abi, campaignAddress);
    });

    it('deploys a factory', () => {
        assert.ok(factory.options.address);
    });

    it('make sure manager is the created campaign', async() => {
        const manager = await campaign.methods.manager().call();
        assert.equal(accounts[0], manager);
    });

    it('allow people to contribute money and marks them as approvers', async()=>{
        await campaign.methods.contribute().send({
            value: '200',
            from: accounts[1]
        });
        const isContributor = await campaign.methods.approvers(accounts[1]).call();
        assert(isContributor)
    });

    it('require a minimum contribution', async()=> {
        try {
            await campaign.methods.contribute().send({
            value: '5',
            from: accounts[1]
        });
        assert(false);
        } catch(err){
            assert(err);
        };
    });

    it('allows a manager to make a payment request', async()=>{
        await campaign.methods.createRequest('To Buy Batteries', '999', accounts[1]).send({
            from: accounts[0],
            gas: '3000000'
        });
        const request = await campaign.methods.getRequest(0).call();
        const requestsCount = await campaign.methods.getRequestsCount().call();

        assert.equal('To Buy Batteries', request.description);
        assert.equal('999', request.value);
        assert.equal(accounts[1], request.recipient);
        assert.equal(false, request.complete);
        assert.equal('0', request.approvalCount);
        assert.equal('1', requestsCount);
    });

    it('allows contributors to approve a request', async() => {
        await campaign.methods.approveRequest(0).send({
            from: accounts[1],
            gas: '3000000'
        });

        const request = await campaign.methods.getRequest(0).call();

        assert.equal('1', request.approvalCount);
    });
});
