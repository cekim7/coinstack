import {
  makeContractCall,
  broadcastTransaction,
  AnchorMode,
  FungibleConditionCode,
  makeStandardSTXPostCondition,
  PostConditionMode,
  SignedContractCallOptions,
} from '@stacks/transactions';
import { StacksTestnet } from '@stacks/network';

export class StacksClient {
  private network = new StacksTestnet();

  async callContract(
    contractAddress: string,
    contractName: string,
    functionName: string,
    functionArgs: any[],
    senderKey: string
  ) {
    const txOptions: SignedContractCallOptions = {
      contractAddress,
      contractName,
      functionName,
      functionArgs,
      senderKey,
      validateWithAbi: false,
      network: this.network,
      anchorMode: AnchorMode.Any,
      postConditionMode: PostConditionMode.Deny,
      postConditions: [
        makeStandardSTXPostCondition(
          contractAddress,
          FungibleConditionCode.LessEqual,
          1000000n
        ),
      ],
    };

    const transaction = await makeContractCall(txOptions);
    return broadcastTransaction(transaction, this.network);
  }
}
