import { Buffer } from 'buffer';
(window as any).Buffer = Buffer;

import { BitcoinClient, StacksClient, SBtcBridge, SecurityProvider, Web3Integration, MockWalletProvider } from '../src';

const btcClient = new BitcoinClient();
const stxClient = new StacksClient();
const bridge = new SBtcBridge(btcClient, stxClient);
const web3 = new Web3Integration();

const output = document.getElementById('output');

function showResult(data: any) {
    if (output) {
        output.innerText = JSON.stringify(data, (key, value) =>
            typeof value === 'bigint' ? value.toString() : value, 2);
    }
}

const navBtns = document.querySelectorAll('.nav-btn');
const featBoxes = document.querySelectorAll('.feature-box');

navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-target');
        navBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        featBoxes.forEach(box => {
            (box as HTMLElement).style.display = box.id === target ? 'block' : 'none';
        });
    });
});

document.getElementById('btnConnectWallet')?.addEventListener('click', async () => {
    try {
        web3.setProvider(new MockWalletProvider());
        const address = await web3.ensureConnection();
        
        (document.getElementById('walletStatus') as HTMLInputElement).value = "Connected (Mock)";
        (document.getElementById('connectedAddress') as HTMLInputElement).value = address;
        (document.getElementById('stxAddress') as HTMLInputElement).value = address;

        showResult({
            operation: 'Web3 Connect',
            status: 'Success',
            address: address,
            provider: 'MockWalletProvider'
        });
    } catch (e: any) {
        if (output) output.innerText = "Error: " + e.message;
    }
});

document.getElementById('btnPegIn')?.addEventListener('click', async () => {
    const stxAddr = (document.getElementById('stxAddress') as HTMLInputElement).value;
    const btcKeyHex = (document.getElementById('btcPubKey') as HTMLInputElement).value;

    if (!SecurityProvider.isValidStacksAddress(stxAddr)) {
        if (output) output.innerText = "Error: Invalid Stacks Address";
        return;
    }

    try {
        const btcPubKey = Buffer.from(btcKeyHex, 'hex');
        const result = await bridge.initiatePegIn(100000, stxAddr, btcPubKey);
        showResult({
            operation: 'Peg-In',
            depositAddress: result.depositAddress,
            opReturnData: result.opReturnData.toString('hex'),
            amountSats: result.amount
        });
    } catch (e: any) {
        if (output) output.innerText = "Error: " + e.message;
    }
});

document.getElementById('btnPegOut')?.addEventListener('click', async () => {
    const btcAddr = (document.getElementById('btcAddress') as HTMLInputElement).value;
    const amount = BigInt((document.getElementById('sBtcAmount') as HTMLInputElement).value);

    try {
        const result = await bridge.initiatePegOut(amount, btcAddr, '753b58174431a7d4067c0059883914674201c431cf311046cfedaa0123456789');
        showResult({
            operation: 'Peg-Out',
            status: 'Broadcasted',
            txId: (result as any).txid || 'mock-txid-123456'
        });
    } catch (e: any) {
        if (output) output.innerText = "Error: " + e.message;
    }
});

document.getElementById('btnCheckStatus')?.addEventListener('click', async () => {
    const txId = (document.getElementById('txIdInput') as HTMLInputElement).value;
    if (!txId) return;

    try {
        const result = await bridge.getTransactionStatus(txId);
        showResult({
            operation: 'Status Check',
            ...result
        });
    } catch (e: any) {
        if (output) output.innerText = "Error: " + e.message;
    }
});

document.getElementById('btnValidate')?.addEventListener('click', () => {
    const addr = (document.getElementById('validateAddr') as HTMLInputElement).value;
    const isStx = SecurityProvider.isValidStacksAddress(addr);
    
    showResult({
        operation: 'Validation',
        address: addr,
        isStacks: isStx,
        isValid: isStx
    });
});
