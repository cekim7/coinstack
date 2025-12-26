export interface WalletProvider {
  connect(): Promise<string>;
  signTransaction(tx: any): Promise<any>;
}

export class MockWalletProvider implements WalletProvider {
  async connect() {
    return "ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM";
  }
  async signTransaction(tx: any) {
    return { ...tx, signed: true };
  }
}

export class Web3Integration {
  private provider?: WalletProvider;

  setProvider(provider: WalletProvider) {
    this.provider = provider;
  }

  async ensureConnection() {
    if (!this.provider) throw new Error('Provider missing');
    return this.provider.connect();
  }
}
