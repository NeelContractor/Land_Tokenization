#![allow(clippy::result_large_err)]
#![allow(unexpected_cfgs)]

use anchor_lang::prelude::*;
use anchor_spl::{
    associated_token::AssociatedToken,
    metadata::{
        create_metadata_accounts_v3,
        mpl_token_metadata::types::DataV2, CreateMetadataAccountsV3,
        Metadata
    },
    token::{mint_to, Mint, MintTo, Token, TokenAccount, transfer, Transfer},
};

declare_id!("eRBNT7BYtUy7XECVr3QZ1CfDR8YvEUTb7TA8XdDBK8u");

#[program]
pub mod land_tokenization {
    use super::*;

    pub fn initialize_land_registry(ctx: Context<InitializeLandRegistry>) -> Result<()> {
        let land_registry = &mut ctx.accounts.land_registry;
        land_registry.authority = ctx.accounts.authority.key();
        land_registry.total_lands = 0;
        land_registry.bump = ctx.bumps.land_registry;
        
        Ok(())
    }

    pub fn tokenize_land(
        ctx: Context<TokenizeLand>, 
        land_id: u64, 
        coordinates: LandCoordinates, 
        area: u64, // in square meters
        land_type: LandType, 
        legal_description: String, 
        valuation: u64,  // in lamports
        uri: String, // metadata URI (IPFS/ARWEAVE)
        name: String, 
        symbol: String
    ) -> Result<()> {
        require!(area > 0, ErrorCode::InvalidArea);
        require!(valuation > 0, ErrorCode::InvalidValuation);
        require!(!legal_description.is_empty(), ErrorCode::InvalidLegalDescription);
        require!(!uri.is_empty(), ErrorCode::InvalidUri);

        let land_registry = &mut ctx.accounts.land_registry;
        let land_token = &mut ctx.accounts.land_token;

        land_token.land_id = land_id;
        land_token.owner = ctx.accounts.owner.key();
        land_token.mint = ctx.accounts.mint.key();
        land_token.coordinates = coordinates;
        land_token.area = area;
        land_token.land_type = land_type;
        land_token.legal_description = legal_description;
        land_token.valuation = valuation;
        land_token.is_active = true;
        land_token.created_at = Clock::get()?.unix_timestamp;
        land_token.bump = ctx.bumps.land_token;

        // mint nft token (1 token = 1 land parcel)
        let cpi_accounts = MintTo {
            mint: ctx.accounts.mint.to_account_info(),
            to: ctx.accounts.token_account.to_account_info(),
            authority: land_registry.to_account_info()
        };

        let seeds: &[&[u8]] = &[
            b"land_registry",
            &[land_registry.bump]
        ];
        let signer_seeds = &[&seeds[..]];

        let cpi_program = ctx.accounts.token_program.to_account_info();
        let cpi_ctx = CpiContext::new_with_signer(cpi_program, cpi_accounts, signer_seeds);
        mint_to(cpi_ctx, 1)?;

        let data_v2 = DataV2 {
            name,
            symbol,
            uri,
            seller_fee_basis_points: 0,
            creators: None,
            collection: None,
            uses: None,
        };

        let metadata_ctx = CpiContext::new_with_signer(
            ctx.accounts.token_metadata_program.to_account_info(), 
            CreateMetadataAccountsV3 {
                payer: ctx.accounts.payer.to_account_info(),
                mint: ctx.accounts.mint.to_account_info(),
                metadata: ctx.accounts.metadata.to_account_info(),
                mint_authority: land_registry.to_account_info(),
                update_authority: land_registry.to_account_info(),
                system_program: ctx.accounts.system_program.to_account_info(),
                rent: ctx.accounts.rent.to_account_info()
            }, 
            signer_seeds
        );

        create_metadata_accounts_v3(metadata_ctx, data_v2, true, true, None)?;

        land_registry.total_lands += 1;

        Ok(())
    }

    pub fn transfer_land(ctx: Context<TransferLand>, _land_id: u64) -> Result<()> {
        let land_token = &mut ctx.accounts.land_token;

        require!(land_token.owner == ctx.accounts.current_owner.key(), ErrorCode::UnauthorizedOwner);
        require!(land_token.is_active, ErrorCode::InactiveLandToken);

        // Transfer the actual SPL token
        let cpi_accounts = Transfer {
            from: ctx.accounts.current_owner_token_account.to_account_info(),
            to: ctx.accounts.new_owner_token_account.to_account_info(),
            authority: ctx.accounts.current_owner.to_account_info(),
        };

        let cpi_program = ctx.accounts.token_program.to_account_info();
        let cpi_ctx = CpiContext::new(cpi_program, cpi_accounts);
        transfer(cpi_ctx, 1)?;

        land_token.owner = ctx.accounts.new_owner.key();

        Ok(())
    }

    pub fn update_valuation(ctx: Context<UpdateValuation>, _land_id: u64, new_valuation: u64) -> Result<()> {
        let land_token = &mut ctx.accounts.land_token;

        require!(land_token.is_active, ErrorCode::InactiveLandToken);
        require!(new_valuation > 0, ErrorCode::InvalidValuation);

        land_token.valuation = new_valuation;

        Ok(())
    }

    pub fn deactivate_land(ctx: Context<DeactivateLand>, _land_id: u64) -> Result<()> {
        let land_token = &mut ctx.accounts.land_token;

        require!(land_token.owner == ctx.accounts.owner.key(), ErrorCode::UnauthorizedOwner);
        require!(land_token.is_active, ErrorCode::InactiveLandToken);

        land_token.is_active = false;

        Ok(())
    }

}

#[derive(Accounts)]
pub struct InitializeLandRegistry<'info> {
    #[account(mut)]
    pub authority: Signer<'info>,

    #[account(
        init,
        payer = authority,
        space = 8 + LandRegistry::INIT_SPACE,
        seeds = [b"land_registry"],
        bump
    )]
    pub land_registry: Account<'info, LandRegistry>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
#[instruction(land_id: u64)]
pub struct TokenizeLand<'info> {
    #[account(
        mut,
        seeds = [b"land_registry"],
        bump = land_registry.bump
    )]
    pub land_registry: Account<'info, LandRegistry>,

    #[account(
        init,
        payer = payer,
        space = 8 + LandToken::INIT_SPACE,
        seeds = [b"land_token", land_id.to_le_bytes().as_ref()],
        bump
    )]
    pub land_token: Account<'info, LandToken>,

    #[account(
        init,
        payer = payer,
        mint::decimals = 0,
        mint::authority = land_registry,
        mint::freeze_authority = land_registry,
    )]
    pub mint: Account<'info, Mint>,

    #[account(
        init,
        payer = payer,
        associated_token::mint = mint,
        associated_token::authority = owner,
    )]
    pub token_account: Account<'info, TokenAccount>,

    /// CHECK: This is not dangerous because we don't read or write from this account
    #[account(mut)]
    pub metadata: UncheckedAccount<'info>,

    #[account(mut)]
    pub payer: Signer<'info>,

    /// CHECK: This account will own the land token
    #[account(mut)]
    pub owner: UncheckedAccount<'info>,

    pub rent: Sysvar<'info, Rent>,
    pub system_program: Program<'info, System>,
    pub token_program: Program<'info, Token>,
    pub associated_token_program: Program<'info, AssociatedToken>,
    pub token_metadata_program: Program<'info, Metadata>,
}

#[derive(Accounts)]
#[instruction(land_id: u64)]
pub struct TransferLand<'info> {
    #[account(mut)]
    pub current_owner: Signer<'info>,

    #[account(
        mut,
        seeds = [b"land_token", land_id.to_le_bytes().as_ref()],
        bump = land_token.bump
    )]
    pub land_token: Account<'info, LandToken>,

    #[account(
        mut,
        constraint = mint.key() == land_token.mint
    )]
    pub mint: Account<'info, Mint>,

    #[account(
        mut,
        associated_token::mint = mint,
        associated_token::authority = current_owner,
    )]
    pub current_owner_token_account: Account<'info, TokenAccount>,

    #[account(
        init_if_needed,
        payer = current_owner,
        associated_token::mint = mint,
        associated_token::authority = new_owner,
    )]
    pub new_owner_token_account: Account<'info, TokenAccount>,

    /// CHECK: This account will be the new owner
    pub new_owner: UncheckedAccount<'info>,

    pub token_program: Program<'info, Token>,
    pub associated_token_program: Program<'info, AssociatedToken>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
#[instruction(land_id: u64)]
pub struct UpdateValuation<'info> {
    pub authority: Signer<'info>,

    #[account(
        mut,
        seeds = [b"land_token", land_id.to_le_bytes().as_ref()],
        bump = land_token.bump
    )]
    pub land_token: Account<'info, LandToken>,

    #[account(
        seeds = [b"land_registry"],
        bump = land_registry.bump,
        constraint = land_registry.authority == authority.key() @ ErrorCode::UnauthorizedAuthority
    )]
    pub land_registry: Account<'info, LandRegistry>,
}

#[derive(Accounts)]
#[instruction(land_id: u64)]
pub struct DeactivateLand<'info> {
    #[account(
        mut,
        seeds = [b"land_token", land_id.to_le_bytes().as_ref()],
        bump = land_token.bump
    )]
    pub land_token: Account<'info, LandToken>,

    pub owner: Signer<'info>,
}

#[account]
#[derive(InitSpace)]
pub struct LandRegistry {
    pub authority: Pubkey,
    pub total_lands: u64,
    pub bump: u8,
}

#[account]
#[derive(InitSpace)]
pub struct LandToken {
    pub land_id: u64,
    pub owner: Pubkey,
    pub mint: Pubkey,
    pub coordinates: LandCoordinates,
    pub area: u64, // square meters
    pub land_type: LandType, 
    #[max_len(500)]
    pub legal_description: String, 
    pub valuation: u64, 
    pub is_active: bool, 
    pub created_at: i64, 
    pub bump: u8,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, InitSpace)]
pub struct LandCoordinates {
    pub latitude: f64,
    pub longitude: f64,
    #[max_len(4)]
    pub boundary_points: Vec<CoordinatePoint>, // For polygon boudaries
}


#[derive(AnchorSerialize, AnchorDeserialize, Clone, InitSpace)]
pub struct CoordinatePoint {
    pub lat: f64,
    pub lng: f64,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, InitSpace)]
pub enum LandType {
    Residential,
    Commercial,
    Industrial,
    Agricultural,
    Forest,
    Water,
    Other,
}

#[error_code]
pub enum ErrorCode {
    #[msg("Unauthorized Owner")]
    UnauthorizedOwner,
    #[msg("Unauthorized Authority")]
    UnauthorizedAuthority,
    #[msg("Land token is not active")]
    InactiveLandToken,
    #[msg("Invalid area value")]
    InvalidArea,
    #[msg("Invalid valuation value")]
    InvalidValuation,
    #[msg("Invalid legal description")]
    InvalidLegalDescription,
    #[msg("Invalid URI")]
    InvalidUri,
}