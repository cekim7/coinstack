import * as bitcoin from 'bitcoinjs-lib';

export class SecurityProvider {
  static isValidStacksAddress(address: string): boolean {
    return /^[GS][0-9A-Z]{38,47}$/.test(address);
  }

  static isValidBitcoinAddress(address: string, network: bitcoin.Network): boolean {
    try {
      bitcoin.address.toOutputScript(address, network);
      return true;
    } catch {
      return false;
    }
  }

  static sanitizeInput(input: string): string {
    return input.replace(/[^\w\s-]/gi, '');
  }

  static isValidHex(hex: string): boolean {
    return /^[0-9a-fA-F]+$/.test(hex);
  }
}
