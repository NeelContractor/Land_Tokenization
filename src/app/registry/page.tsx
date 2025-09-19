"use client"
import { useLandTokenizationProgram } from "@/components/land_tokenization/land-data-access";
import { WalletButton } from "@/components/solana/solana-provider";
import { Button } from "@/components/ui/button";
import { useWallet } from "@solana/wallet-adapter-react";
import { PublicKey } from "@solana/web3.js";
import { useRouter } from "next/navigation";

const ADMIN_PUBKEY = new PublicKey("GToMxgF4JcNn8dmNiHt2JrrvLaW6S1zSPoL2W8K2Wkmi");

export default function Registry() {
    const { publicKey } = useWallet();
    const router = useRouter();
    const { initializeLandRegistryHandler } = useLandTokenizationProgram();

    if (publicKey !== ADMIN_PUBKEY) {
        router.push("/");
    }

    const handleInitRegistry = async () => {
        if (publicKey) {
            await initializeLandRegistryHandler.mutateAsync({ authorityPubKey: publicKey });
        }
    }
    return <div>
        <div>
            <h1>MetaAcres</h1>
            <div>
                <WalletButton />
            </div>
        </div>
        <div>
            <h1 className="text-2xl font-bold text-center">Registry</h1>
        </div>
        <div>
            <Button
                className="px-4 py-3"
                onClick={() => handleInitRegistry()}
            >Initialize Registry</Button>
        </div>
    </div>
}