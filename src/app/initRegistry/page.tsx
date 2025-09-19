"use client"
import { useLandTokenizationProgram } from "@/components/land_tokenization/land-data-access";
import { WalletButton } from "@/components/solana/solana-provider";
import { Button } from "@/components/ui/button";
import { useWallet } from "@solana/wallet-adapter-react";
import { PublicKey } from "@solana/web3.js";
import { useRouter } from "next/navigation";

const ADMIN_PUBKEY = new PublicKey("GToMxgF4JcNn8dmNiHt2JrrvLaW6S1zSPoL2W8K2Wkmi");

export default function InitRegistry() {
    const { connected, publicKey } = useWallet();
    const { initializeLandRegistryHandler } = useLandTokenizationProgram();
    const router = useRouter();

    const handleInitRegistryHandler = async() => {
        if (publicKey) {
            initializeLandRegistryHandler.mutateAsync({ authorityPubKey: publicKey,  })
        }
    }

    if (publicKey !== ADMIN_PUBKEY) {
        router.push("/");
    }

    if (!publicKey) {
        <div className="flex justify-center gap-4">
            <h1>Please connect your wallet to move forward</h1>
            <div className="flex justify-center">
                <WalletButton />
            </div>
        </div>
    }

    return <div>
        <div>
            <h1 className="flex justify-center font-bold text-2xl uppercase">
                Initialize Registry
            </h1>
            <div className="flex justify-end">
                <WalletButton />
            </div>
        </div>
        <div className="flex justify-center">
            <Button
                className="flex justify-center hover:cursor-pointer"
                onClick={() => {
                    handleInitRegistryHandler()
                }}
            >
                INIT REGISTRY
            </Button>
        </div>
    </div>
}