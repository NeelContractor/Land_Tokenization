import { LandCoordinates, LandType, useLandTokenizationProgram } from "@/components/land_tokenization/land-data-access";
import { WalletButton } from "@/components/solana/solana-provider";
import { PublicKey } from "@solana/web3.js";
import BN from "bn.js";

export interface LandToken {
    land_id: BN,
    owner: PublicKey,
    mint: PublicKey,
    coordinates: LandCoordinates,
    area: BN, // square meters
    land_type: LandType, 
    legal_description: string, 
    valuation: BN, 
    is_active: boolean, 
    created_at: BN, 
    bump: number,
}

export default function Dashboard() {
    const { initializeLandRegistryHandler, landRegistryAccounts, landTokenAccounts } = useLandTokenizationProgram();
    return <div>
        <div>
            <h1>MetaAcres</h1>
            <div>
                <WalletButton />
            </div>
        </div>
        <div>
            <div>
                {landTokenAccounts.data?.map((land) => (
                    <div>
                        <div>Owner: {land.account.owner.toBase58()}</div>
                        <div>Land Type: {land.account.landType}</div>
                        <div>Created At: {land.account.createdAt.toNumber()}</div>
                        <div>Coordinates: {land.account.coordinates}</div>
                    </div>
                ))}
            </div>
        </div>
    </div>
}