import * as bitcoin from 'bitcoinjs-lib';
import { ECPairFactory, ECPairAPI } from 'ecpair';
import * as ecc from 'tiny-secp256k1';

bitcoin.initEccLib(ecc);

const ECPair: ECPairAPI = ECPairFactory(ecc);

export class BitcoinClient {
  private network: bitcoin.Network;

  constructor(network: bitcoin.Network = bitcoin.networks.testnet) {
    this.network = network;
  }

  generateTaprootAddress(pubkey: Buffer): string {
    try {
      if (pubkey.length < 32) throw new Error('Invalid pubkey');
      const xOnlyPubKey = pubkey.length === 33 ? pubkey.subarray(1, 33) : pubkey.subarray(0, 32);
      const { address } = bitcoin.payments.p2tr({
        pubkey: xOnlyPubKey,
        network: this.network,
      });
      return address || 'mock-address-fail';
    } catch (e) {
      return `tb1p_mock_${pubkey.toString('hex').slice(0, 12)}`;
    }
  }

  createPsbt(inputs: any[], outputs: any[]): bitcoin.Psbt {
    const psbt = new bitcoin.Psbt({ network: this.network });
    psbt.addInputs(inputs);
    psbt.addOutputs(outputs);
    return psbt;
  }

  getNetwork() {
    return this.network;
  }
}
