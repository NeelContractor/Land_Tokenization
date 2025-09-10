// Here we export some useful types and functions for interacting with the Anchor program.
import { AnchorProvider, Program } from '@coral-xyz/anchor'
import { Cluster, PublicKey } from '@solana/web3.js'
import LandTokenizationIDL from '../target/idl/land_tokenization.json'
import type { LandTokenization } from '../target/types/land_tokenization'

// Re-export the generated IDL and type
export { LandTokenization, LandTokenizationIDL }

// The programId is imported from the program IDL.
export const LAND_TOKENIZATION_PROGRAM_ID = new PublicKey(LandTokenizationIDL.address)

// This is a helper function to get the Counter Anchor program.
export function getLandTokenizationProgram(provider: AnchorProvider, address?: PublicKey): Program<LandTokenization> {
  return new Program({ ...LandTokenizationIDL, address: address ? address.toBase58() : LandTokenizationIDL.address } as LandTokenization, provider)
}

// This is a helper function to get the program ID for the Counter program depending on the cluster.
export function getLandTokenizationProgramId(cluster: Cluster) {
  switch (cluster) {
    case 'devnet':
    case 'testnet':
      // This is the program ID for the Counter program on devnet and testnet.
      return new PublicKey('eRBNT7BYtUy7XECVr3QZ1CfDR8YvEUTb7TA8XdDBK8u')
    case 'mainnet-beta':
    default:
      return LAND_TOKENIZATION_PROGRAM_ID
  }
}
