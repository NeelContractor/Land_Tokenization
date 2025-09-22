'use client'

import { getLandTokenizationProgram, getLandTokenizationProgramId } from '@project/anchor'
import { useConnection } from '@solana/wallet-adapter-react'
import { Cluster, Keypair, PublicKey, SystemProgram, SYSVAR_RENT_PUBKEY } from '@solana/web3.js'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { useCluster } from '../cluster/cluster-data-access'
import { useAnchorProvider } from '../solana/solana-provider'
import { useTransactionToast } from '../use-transaction-toast'
import { toast } from 'sonner'
import BN from 'bn.js'
import { ASSOCIATED_TOKEN_PROGRAM_ID, getAssociatedTokenAddress, TOKEN_PROGRAM_ID } from "@solana/spl-token";

export type LandType =
  | { residential: {} /* eslint-disable-line @typescript-eslint/no-empty-object-type */ }
  | { commercial: {} /* eslint-disable-line @typescript-eslint/no-empty-object-type */ }
  | { industrial: {} /* eslint-disable-line @typescript-eslint/no-empty-object-type */ }
  | { agricultural: {} /* eslint-disable-line @typescript-eslint/no-empty-object-type */ }
  | { forest: {} /* eslint-disable-line @typescript-eslint/no-empty-object-type */ }
  | { water: {} /* eslint-disable-line @typescript-eslint/no-empty-object-type */ }
  | { other: {} /* eslint-disable-line @typescript-eslint/no-empty-object-type */ };

export interface CoordinatePoint {
  lat: number,
  lng: number,
}

export interface LandCoordinates {
  latitude: number,
  longitude: number,
  boundaryPoints: CoordinatePoint[],
}

interface InitializeLandRegistryArgs {
  authorityPubKey: PublicKey
}

interface TokenizeLandArgs {
  landId: BN,
  coordinates: LandCoordinates,
  area: BN,
  landType: LandType,
  legalDescription: string,
  valuation: BN,
  metadataUri: string,
  tokenName: string,
  tokenSymbol: string,
  ownerPubKey: PublicKey,
  // payerPubkey: PublicKey
}

interface TransferLandArgs {
  landId: BN,
  currentOwnerPubKey: PublicKey,
  newOwnerPubKey: PublicKey,
}

interface UpdateValuationArgs {
  landId: BN,
  newValuation: BN,
  ownerPubKey: PublicKey,
}

interface DeactivateLandArgs {
  landId: BN,
  ownerPubKey: PublicKey,
}

// Token metadata program ID
const TOKEN_METADATA_PROGRAM_ID = new PublicKey(
  "metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s"
);

export function useLandTokenizationProgram() {
  const { connection } = useConnection()
  const { cluster } = useCluster()
  const transactionToast = useTransactionToast()
  const provider = useAnchorProvider()
  const programId = useMemo(() => getLandTokenizationProgramId(cluster.network as Cluster), [cluster])
  const program = useMemo(() => getLandTokenizationProgram(provider, programId), [provider, programId])

  const landRegistryAccounts = useQuery({
    queryKey: ['landRegistry', 'all', { cluster }],
    queryFn: () => program.account.landRegistry.all(),
  })

  const landTokenAccounts = useQuery({
    queryKey: ['landToken', 'all', { cluster }],
    queryFn: () => program.account.landToken.all(),
  })

  const getProgramAccount = useQuery({
    queryKey: ['get-program-account', { cluster }],
    queryFn: () => connection.getParsedAccountInfo(programId),
  })

  const initializeLandRegistryHandler = useMutation<string, Error, InitializeLandRegistryArgs>({
    mutationKey: ['landRegistry', 'initialize', { cluster }],
    mutationFn: async ({ authorityPubKey }) => {
      const [landRegistryPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("land_registry")],
        program.programId
      );

      return await program.methods
        .initializeLandRegistry()
        .accountsStrict({ 
          authority: authorityPubKey,
          landRegistry: landRegistryPda,
          systemProgram: SystemProgram.programId,
        })
        .rpc()
    },
    onSuccess: async (signature) => {
      transactionToast(signature)
      await landTokenAccounts.refetch()
      await landRegistryAccounts.refetch()
    },
    onError: () => {
      toast.error('Failed to initialize land registry.')
    },
  })

  const tokenizeLandHandler = useMutation<string, Error, TokenizeLandArgs>({
    mutationKey: ['tokenizeLand', 'create', { cluster }],
    mutationFn: async ({ 
      landId, 
      coordinates, 
      area, 
      landType, 
      legalDescription, 
      valuation, 
      metadataUri, 
      tokenName, 
      tokenSymbol,
      ownerPubKey,
      // payerPubkey
    }) => {
      // Derive PDAs
      const [landRegistryPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("land_registry")],
        program.programId
      );

      const [landTokenPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("land_token"), landId.toArrayLike(Buffer, "le", 8)],
        program.programId
      );

      // Generate mint keypair
      const mintKeypair = Keypair.generate();

      // Get associated token account
      const tokenAccount = await getAssociatedTokenAddress(
        mintKeypair.publicKey,
        ownerPubKey
      );

      // Derive metadata account
      const [metadataAccount] = PublicKey.findProgramAddressSync(
        [
          Buffer.from("metadata"),
          TOKEN_METADATA_PROGRAM_ID.toBuffer(),
          mintKeypair.publicKey.toBuffer(),
        ],
        TOKEN_METADATA_PROGRAM_ID
      );

      return await program.methods
        .tokenizeLand(
          landId,
          coordinates,
          area,
          landType,
          legalDescription,
          valuation,
          metadataUri,
          tokenName,
          tokenSymbol
        )
        .accountsStrict({ 
          landRegistry: landRegistryPda,
          landToken: landTokenPda,
          mint: mintKeypair.publicKey,
          tokenAccount: tokenAccount,
          metadata: metadataAccount,
          // payer: payerPubkey,
          owner: ownerPubKey,
          rent: SYSVAR_RENT_PUBKEY,
          systemProgram: SystemProgram.programId,
          tokenProgram: TOKEN_PROGRAM_ID,
          associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
          tokenMetadataProgram: TOKEN_METADATA_PROGRAM_ID,
        })
        .signers([mintKeypair])
        .rpc()
    },
    onSuccess: async (signature) => {
      transactionToast(signature)
      await landTokenAccounts.refetch()
      await landRegistryAccounts.refetch()
    },
    onError: (error) => {
      console.error('Tokenize land error:', error);
      toast.error('Failed to tokenize land.')
    },
  })

  const transferLandHandler = useMutation<string, Error, TransferLandArgs>({
    mutationKey: ['transferLand', 'update', { cluster }],
    mutationFn: async ({ landId, currentOwnerPubKey, newOwnerPubKey }) => {
      // Get land token to find the mint
      const [landTokenPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("land_token"), landId.toArrayLike(Buffer, "le", 8)],
        program.programId
      );

      const landToken = await program.account.landToken.fetch(landTokenPda);
      const mintPubKey = landToken.mint;

      // Get token accounts
      const currentOwnerTokenAccount = await getAssociatedTokenAddress(
        mintPubKey,
        currentOwnerPubKey
      );

      const newOwnerTokenAccount = await getAssociatedTokenAddress(
        mintPubKey,
        newOwnerPubKey
      );

      return await program.methods
        .transferLand(landId)
        .accountsStrict({
          currentOwner: currentOwnerPubKey,
          landToken: landTokenPda,
          mint: mintPubKey,
          currentOwnerTokenAccount: currentOwnerTokenAccount,
          newOwnerTokenAccount: newOwnerTokenAccount,
          newOwner: newOwnerPubKey,
          tokenProgram: TOKEN_PROGRAM_ID,
          associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
          systemProgram: SystemProgram.programId,
        })
        .rpc()
    },
    onSuccess: async (signature) => {
      transactionToast(signature)
      await landTokenAccounts.refetch()
    },
    onError: (error) => {
      console.error('Transfer land error:', error);
      toast.error('Failed to transfer land.')
    },
  })

  const updateValuationHandler = useMutation<string, Error, UpdateValuationArgs>({
    mutationKey: ['updateValuation', 'update', { cluster }],
    mutationFn: async ({ landId, newValuation, ownerPubKey }) => {
      const [landRegistryPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("land_registry")],
        program.programId
      );


      const [landTokenPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("land_token"), landId.toArrayLike(Buffer, "le", 8)],
        program.programId
      );

      return await program.methods
        .updateValuation(landId, newValuation)
        .accountsStrict({
          owner: ownerPubKey,
          landToken: landTokenPda,
          landRegistry: landRegistryPda,
        })
        .rpc()
    },
    onSuccess: async (signature) => {
      transactionToast(signature)
      await landTokenAccounts.refetch()
    },
    onError: (error) => {
      console.error('Update valuation error:', error);
      toast.error('Failed to update valuation.')
    },
  })

  const deactivateLandHandler = useMutation<string, Error, DeactivateLandArgs>({
    mutationKey: ['deactivateLand', 'update', { cluster }],
    mutationFn: async ({ landId, ownerPubKey }) => {
      const [landTokenPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("land_token"), landId.toArrayLike(Buffer, "le", 8)],
        program.programId
      );

      return await program.methods
        .deactivateLand(landId)
        .accountsStrict({
          landToken: landTokenPda,
          owner: ownerPubKey,
        })
        .rpc()
    },
    onSuccess: async (signature) => {
      transactionToast(signature)
      await landTokenAccounts.refetch()
    },
    onError: (error) => {
      console.error('Deactivate land error:', error);
      toast.error('Failed to deactivate land.')
    },
  })

  return {
    program,
    programId,
    cluster,
    landRegistryAccounts,
    landTokenAccounts,
    getProgramAccount,
    initializeLandRegistryHandler,
    tokenizeLandHandler,
    transferLandHandler,
    updateValuationHandler,
    deactivateLandHandler,
  }
}

export function useLandTokenizationProgramAccount({ account }: { account: PublicKey }) {
  const { cluster } = useCluster()
  // const transactionToast = useTransactionToast()
  const { program } = useLandTokenizationProgram()

  const landTokenQuery = useQuery({
    queryKey: ['landToken', 'fetch', { cluster, account }],
    queryFn: () => program.account.landToken.fetch(account),
  })

  const landRegistryQuery = useQuery({
    queryKey: ['landRegistry', 'fetch', { cluster, account }],
    queryFn: () => program.account.landRegistry.fetch(account),
  })

  return {
    landTokenQuery,
    landRegistryQuery,
  }
}

// Helper function to get land token by ID
export function useLandTokenById(landId: BN) {
  const { program, cluster } = useLandTokenizationProgram()
  
  return useQuery({
    queryKey: ['landToken', 'byId', landId.toString(), { cluster }],
    queryFn: async () => {
      const [landTokenPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("land_token"), landId.toArrayLike(Buffer, "le", 8)],
        program.programId
      );
      return await program.account.landToken.fetch(landTokenPda);
    },
  })
}

// Helper function to get land registry
export function useLandRegistry() {
  const { program, cluster } = useLandTokenizationProgram()
  
  return useQuery({
    queryKey: ['landRegistry', 'main', { cluster }],
    queryFn: async () => {
      const [landRegistryPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("land_registry")],
        program.programId
      );
      return await program.account.landRegistry.fetch(landRegistryPda);
    },
  })
}