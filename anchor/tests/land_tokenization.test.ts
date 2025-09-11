import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { LandTokenization } from "../target/types/land_tokenization";
import {
  Keypair,
  LAMPORTS_PER_SOL,
  PublicKey,
  SystemProgram,
  SYSVAR_RENT_PUBKEY,
} from "@solana/web3.js";
import {
  ASSOCIATED_TOKEN_PROGRAM_ID,
  getAssociatedTokenAddress,
  TOKEN_PROGRAM_ID,
} from "@solana/spl-token";
import { MPL_TOKEN_METADATA_PROGRAM_ID } from "@metaplex-foundation/mpl-token-metadata";

describe("Land Tokenization", () => {
  // Configure the client to use the local cluster.
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  const program = anchor.workspace.LandTokenization as Program<LandTokenization>;
  const connection = provider.connection;

  // Test keypairs
  let authority: Keypair;
  let landOwner: Keypair;
  let newOwner: Keypair;
  let payer: Keypair;
  let mintKeypair: Keypair;

  // Program derived addresses
  let landRegistryPda: PublicKey;
  let landRegistryBump: number;

  // Land token data
  const LAND_ID = new anchor.BN(1);
  const LAND_COORDINATES = {
    latitude: 40.7128,
    longitude: -74.0060,
    boundaryPoints: [
      { lat: 40.7128, lng: -74.0060 },
      { lat: 40.7130, lng: -74.0058 },
      { lat: 40.7132, lng: -74.0062 },
      { lat: 40.7130, lng: -74.0064 },
    ],
  };
  const AREA = new anchor.BN(1000); // 1000 square meters
  const LAND_TYPE = { residential: {} };
  const LEGAL_DESCRIPTION = "Lot 1, Block 2, Manhattan District";
  const VALUATION = new anchor.BN(500 * LAMPORTS_PER_SOL); // 500 SOL
  const METADATA_URI = "https://arweave.net/metadata";
  const TOKEN_NAME = "Manhattan Land Parcel #1";
  const TOKEN_SYMBOL = "LAND1";

  // Token metadata program
  const TOKEN_METADATA_PROGRAM_ID = new PublicKey(
    "metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s"
  );

  beforeAll(async () => {
    // Initialize keypairs
    authority = Keypair.generate();
    landOwner = Keypair.generate();
    newOwner = Keypair.generate();
    payer = Keypair.generate();
    mintKeypair = Keypair.generate();

    // Airdrop SOL to test accounts
    await Promise.all([
      connection.requestAirdrop(authority.publicKey, 5 * LAMPORTS_PER_SOL),
      connection.requestAirdrop(landOwner.publicKey, 2 * LAMPORTS_PER_SOL),
      connection.requestAirdrop(newOwner.publicKey, 1 * LAMPORTS_PER_SOL),
      connection.requestAirdrop(payer.publicKey, 5 * LAMPORTS_PER_SOL),
    ]);

    // Wait for airdrops to confirm
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Derive land registry PDA
    [landRegistryPda, landRegistryBump] = PublicKey.findProgramAddressSync(
      [Buffer.from("land_registry")],
      program.programId
    );
  });

  describe("Initialize Land Registry", () => {
    it("Should initialize the land registry", async () => {
      try {
        const tx = await program.methods
          .initializeLandRegistry()
          .accountsStrict({
            authority: authority.publicKey,
            landRegistry: landRegistryPda,
            systemProgram: SystemProgram.programId,
          })
          .signers([authority])
          .rpc();

        console.log("Initialize transaction signature:", tx);

        // Verify the land registry was created
        const landRegistry = await program.account.landRegistry.fetch(
          landRegistryPda
        );

        expect(landRegistry.authority.toString()).toEqual(
          authority.publicKey.toString()
        );
        expect(landRegistry.totalLands.toNumber()).toEqual(0);
        expect(landRegistry.bump).toEqual(landRegistryBump);
      } catch (error) {
        console.error("Error initializing land registry:", error);
        throw error;
      }
    });
  });

  describe("Tokenize Land", () => {
    let landTokenPda: PublicKey;
    let landTokenBump: number;
    // let mintKeypair: Keypair;
    let tokenAccount: PublicKey;
    let metadataAccount: PublicKey;

    beforeAll(async () => {
      // Generate mint keypair
      // mintKeypair = Keypair.generate();

      // Derive land token PDA
      [landTokenPda, landTokenBump] = PublicKey.findProgramAddressSync(
        [Buffer.from("land_token"), LAND_ID.toArrayLike(Buffer, "le", 8)],
        program.programId
      );

      // Get associated token account
      tokenAccount = await getAssociatedTokenAddress(
        mintKeypair.publicKey,
        landOwner.publicKey
      );

      // Derive metadata account
      [metadataAccount] = PublicKey.findProgramAddressSync(
        [
          Buffer.from("metadata"),
          TOKEN_METADATA_PROGRAM_ID.toBuffer(),
          mintKeypair.publicKey.toBuffer(),
        ],
        TOKEN_METADATA_PROGRAM_ID
      );
    });

    it("Should tokenize a land parcel", async () => {
      try {
        const tx = await program.methods
          .tokenizeLand(
            LAND_ID,
            LAND_COORDINATES,
            AREA,
            LAND_TYPE,
            LEGAL_DESCRIPTION,
            VALUATION,
            METADATA_URI,
            TOKEN_NAME,
            TOKEN_SYMBOL
          )
          .accountsStrict({
            landRegistry: landRegistryPda,
            landToken: landTokenPda,
            mint: mintKeypair.publicKey,
            tokenAccount: tokenAccount,
            metadata: metadataAccount,
            payer: payer.publicKey,
            owner: landOwner.publicKey,
            rent: SYSVAR_RENT_PUBKEY,
            systemProgram: SystemProgram.programId,
            tokenProgram: TOKEN_PROGRAM_ID,
            associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
            tokenMetadataProgram: TOKEN_METADATA_PROGRAM_ID,
          })
          .signers([payer, mintKeypair])
          .rpc();

        console.log("Tokenize land transaction signature:", tx);

        // Verify the land token was created
        const landToken = await program.account.landToken.fetch(landTokenPda);

        expect(landToken.landId.toNumber()).toEqual(LAND_ID.toNumber());
        expect(landToken.owner.toString()).toEqual(
          landOwner.publicKey.toString()
        );
        expect(landToken.mint.toString()).toEqual(
          mintKeypair.publicKey.toString()
        );
        expect(landToken.coordinates.latitude).toEqual(LAND_COORDINATES.latitude);
        expect(landToken.coordinates.longitude).toEqual(LAND_COORDINATES.longitude);
        expect(landToken.area.toNumber()).toEqual(AREA.toNumber());
        expect(landToken.legalDescription).toEqual(LEGAL_DESCRIPTION);
        expect(landToken.valuation.toNumber()).toEqual(VALUATION.toNumber());
        expect(landToken.isActive).toBeTruthy;
        expect(landToken.bump).toEqual(landTokenBump);

        // Verify the land registry was updated
        const landRegistry = await program.account.landRegistry.fetch(
          landRegistryPda
        );
        expect(landRegistry.totalLands.toNumber()).toEqual(1);

        // Verify the token account was created and has 1 token
        const tokenAccountInfo = await connection.getTokenAccountBalance(
          tokenAccount
        );
        expect(tokenAccountInfo.value.amount).toEqual("1");
      } catch (error) {
        console.error("Error tokenizing land:", error);
        throw error;
      }
    });

    it("Should fail to tokenize land with the same ID", async () => {
      const duplicateMint = Keypair.generate();
      const duplicateTokenAccount = await getAssociatedTokenAddress(
        duplicateMint.publicKey,
        landOwner.publicKey
      );
      const [duplicateMetadata] = PublicKey.findProgramAddressSync(
        [
          Buffer.from("metadata"),
          TOKEN_METADATA_PROGRAM_ID.toBuffer(),
          duplicateMint.publicKey.toBuffer(),
        ],
        TOKEN_METADATA_PROGRAM_ID
      );

      try {
        await program.methods
          .tokenizeLand(
            LAND_ID, // Same land ID
            LAND_COORDINATES,
            AREA,
            LAND_TYPE,
            LEGAL_DESCRIPTION,
            VALUATION,
            METADATA_URI,
            TOKEN_NAME,
            TOKEN_SYMBOL
          )
          .accountsStrict({
            landRegistry: landRegistryPda,
            landToken: landTokenPda, // Same PDA will conflict
            mint: duplicateMint.publicKey,
            tokenAccount: duplicateTokenAccount,
            metadata: duplicateMetadata,
            payer: payer.publicKey,
            owner: landOwner.publicKey,
            rent: SYSVAR_RENT_PUBKEY,
            systemProgram: SystemProgram.programId,
            tokenProgram: TOKEN_PROGRAM_ID,
            associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
            tokenMetadataProgram: TOKEN_METADATA_PROGRAM_ID,
          })
          .signers([payer, duplicateMint])
          .rpc();

        // Should not reach here
        console.log("Should have failed with duplicate land ID");
      } catch (error) {
        expect(error).toBeInstanceOf(Error);
        console.log("Expected error for duplicate land ID:", error.message);
      }
    });
  });

  describe("Transfer Land", () => {
    let landTokenPda: PublicKey;
    let currentOwnerTokenAccount: PublicKey;
    let newOwnerTokenAccount: PublicKey;

    beforeAll(async () => {
      [landTokenPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("land_token"), LAND_ID.toArrayLike(Buffer, "le", 8)],
        program.programId
      );

      // Get token accounts for both current and new owner
      currentOwnerTokenAccount = await getAssociatedTokenAddress(
        mintKeypair.publicKey,
        landOwner.publicKey
      );

      newOwnerTokenAccount = await getAssociatedTokenAddress(
        mintKeypair.publicKey,
        newOwner.publicKey
      );
    });

    it("Should transfer land ownership", async () => {
      try {
        const tx = await program.methods
          .transferLand(LAND_ID)
          .accountsStrict({
            currentOwner: landOwner.publicKey,
            landToken: landTokenPda,
            mint: mintKeypair.publicKey,
            currentOwnerTokenAccount: currentOwnerTokenAccount,
            newOwnerTokenAccount: newOwnerTokenAccount,
            newOwner: newOwner.publicKey,
            tokenProgram: TOKEN_PROGRAM_ID,
            associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
            systemProgram: SystemProgram.programId,
          })
          .signers([landOwner])
          .rpc();

        console.log("Transfer land transaction signature:", tx);

        // Verify the ownership was transferred in the land token
        const landToken = await program.account.landToken.fetch(landTokenPda);
        expect(landToken.owner.toString()).toEqual(
          newOwner.publicKey.toString()
        );

        // Verify the SPL token was transferred
        const currentOwnerBalance = await connection.getTokenAccountBalance(
          currentOwnerTokenAccount
        );
        const newOwnerBalance = await connection.getTokenAccountBalance(
          newOwnerTokenAccount
        );

        expect(currentOwnerBalance.value.amount).toEqual("0");
        expect(newOwnerBalance.value.amount).toEqual("1");
      } catch (error) {
        console.error("Error transferring land:", error);
        throw error;
      }
    });

    it("Should fail to transfer land with unauthorized owner", async () => {
      try {
        const unauthorizedTokenAccount = await getAssociatedTokenAddress(
          mintKeypair.publicKey,
          authority.publicKey
        );

        await program.methods
          .transferLand(LAND_ID)
          .accountsStrict({
            currentOwner: landOwner.publicKey, // Wrong owner (already transferred)
            landToken: landTokenPda,
            mint: mintKeypair.publicKey,
            currentOwnerTokenAccount: currentOwnerTokenAccount,
            newOwnerTokenAccount: unauthorizedTokenAccount,
            newOwner: authority.publicKey,
            tokenProgram: TOKEN_PROGRAM_ID,
            associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
            systemProgram: SystemProgram.programId,
          })
          .signers([landOwner])
          .rpc();

        console.log("Should have failed with unauthorized owner");
      } catch (error) {
        expect(error.message).toContain("UnauthorizedOwner");
        console.log("Expected error for unauthorized transfer:", error.message);
      }
    });
  });

  describe("Update Valuation", () => {
    let landTokenPda: PublicKey;
    const NEW_VALUATION = new anchor.BN(750 * LAMPORTS_PER_SOL); // 750 SOL

    beforeAll(async () => {
      [landTokenPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("land_token"), LAND_ID.toArrayLike(Buffer, "le", 8)],
        program.programId
      );
    });

    it("Should update land valuation", async () => {
      try {
        const tx = await program.methods
          .updateValuation(LAND_ID, NEW_VALUATION)
          .accountsStrict({
            authority: authority.publicKey,
            landToken: landTokenPda,
            landRegistry: landRegistryPda,
          })
          .signers([authority])
          .rpc();

        console.log("Update valuation transaction signature:", tx);

        // Verify the valuation was updated
        const landToken = await program.account.landToken.fetch(landTokenPda);
        expect(landToken.valuation.toNumber()).toEqual(NEW_VALUATION.toNumber());
      } catch (error) {
        console.error("Error updating valuation:", error);
        throw error;
      }
    });

    it("Should fail to update valuation with unauthorized authority", async () => {
      try {
        await program.methods
          .updateValuation(LAND_ID, VALUATION)
          .accountsStrict({
            authority: newOwner.publicKey, // Not the authority
            landToken: landTokenPda,
            landRegistry: landRegistryPda,
          })
          .signers([newOwner])
          .rpc();

        console.log("Should have failed with unauthorized authority");
      } catch (error) {
        expect(error.message).toContain("UnauthorizedAuthority");
        console.log("Expected error for unauthorized authority:", error.message);
      }
    });
  });

  describe("Deactivate Land", () => {
    let landTokenPda: PublicKey;

    beforeAll(async () => {
      [landTokenPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("land_token"), LAND_ID.toArrayLike(Buffer, "le", 8)],
        program.programId
      );
    });

    it("Should deactivate land token", async () => {
      try {
        const tx = await program.methods
          .deactivateLand(LAND_ID)
          .accountsStrict({
            landToken: landTokenPda,
            owner: newOwner.publicKey, // Current owner after transfer
          })
          .signers([newOwner])
          .rpc();

        console.log("Deactivate land transaction signature:", tx);

        // Verify the land token was deactivated
        const landToken = await program.account.landToken.fetch(landTokenPda);
        expect(landToken.isActive).toBeFalsy;
      } catch (error) {
        console.error("Error deactivating land:", error);
        throw error;
      }
    });

    it("Should fail to deactivate land with unauthorized owner", async () => {
      try {
        await program.methods
          .deactivateLand(LAND_ID)
          .accountsStrict({
            landToken: landTokenPda,
            owner: landOwner.publicKey, // Wrong owner
          })
          .signers([landOwner])
          .rpc();

        console.log("Should have failed with unauthorized owner");
      } catch (error: any) {
        expect(error.error.errorCode.code).toContain("UnauthorizedOwner");
        console.log("Expected error for unauthorized deactivation:", error.message);
      }
    });
  });

  describe("Multiple Land Parcels", () => {
    const LAND_ID_2 = new anchor.BN(2);
    let landToken2Pda: PublicKey;
    let mint2Keypair: Keypair;

    it("Should tokenize multiple land parcels", async () => {
      mint2Keypair = Keypair.generate();

      [landToken2Pda] = PublicKey.findProgramAddressSync(
        [Buffer.from("land_token"), LAND_ID_2.toArrayLike(Buffer, "le", 8)],
        program.programId
      );

      const tokenAccount2 = await getAssociatedTokenAddress(
        mint2Keypair.publicKey,
        landOwner.publicKey
      );

      const [metadata2Account] = PublicKey.findProgramAddressSync(
        [
          Buffer.from("metadata"),
          TOKEN_METADATA_PROGRAM_ID.toBuffer(),
          mint2Keypair.publicKey.toBuffer(),
        ],
        TOKEN_METADATA_PROGRAM_ID
      );

      try {
        const tx = await program.methods
          .tokenizeLand(
            LAND_ID_2,
            {
              latitude: 41.8781,
              longitude: -87.6298,
              boundaryPoints: [
                { lat: 41.8781, lng: -87.6298 },
                { lat: 41.8783, lng: -87.6296 },
                { lat: 41.8785, lng: -87.6300 },
                { lat: 41.8783, lng: -87.6302 },
              ],
            },
            new anchor.BN(2000),
            { commercial: {} },
            "Commercial Property in Chicago",
            new anchor.BN(1000 * LAMPORTS_PER_SOL),
            "https://arweave.net/metadata2",
            "Chicago Commercial #2",
            "LAND2"
          )
          .accountsStrict({
            landRegistry: landRegistryPda,
            landToken: landToken2Pda,
            mint: mint2Keypair.publicKey,
            tokenAccount: tokenAccount2,
            metadata: metadata2Account,
            payer: payer.publicKey,
            owner: landOwner.publicKey,
            rent: SYSVAR_RENT_PUBKEY,
            systemProgram: SystemProgram.programId,
            tokenProgram: TOKEN_PROGRAM_ID,
            associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
            tokenMetadataProgram: TOKEN_METADATA_PROGRAM_ID,
          })
          .signers([payer, mint2Keypair])
          .rpc();

        console.log("Second land tokenization signature:", tx);

        // Verify the second land token was created
        const landToken2 = await program.account.landToken.fetch(landToken2Pda);
        expect(landToken2.landId.toNumber()).toEqual(LAND_ID_2.toNumber());
        expect(landToken2.owner.toString()).toEqual(
          landOwner.publicKey.toString()
        );

        // Verify the land registry count increased
        const landRegistry = await program.account.landRegistry.fetch(
          landRegistryPda
        );
        expect(landRegistry.totalLands.toNumber()).toEqual(2);
      } catch (error) {
        console.error("Error tokenizing second land:", error);
        throw error;
      }
    });
  });
});