"use client"

import { useLandTokenizationProgram } from "@/components/land_tokenization/land-data-access";
import { WalletButton } from "@/components/solana/solana-provider";
import { useWallet } from "@solana/wallet-adapter-react";
import { 
  ArrowRightLeft, 
  Search, 
  MapPin, 
  User, 
  AlertCircle, 
  CheckCircle, 
  Loader2, 
  Send,
  Home, 
  Building, 
  Factory, 
  Sprout, 
  Trees, 
  Waves, 
  MoreHorizontal,
  Calendar,
  DollarSign,
  FileText,
  Copy,
  Check
} from "lucide-react";
import { useState, useMemo } from "react";
import { PublicKey } from "@solana/web3.js";
import BN from "bn.js";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

// Land type options with icons
const landTypeOptions = [
  { key: 'residential', label: 'Residential', icon: Home, color: 'bg-blue-100 text-blue-800' },
  { key: 'commercial', label: 'Commercial', icon: Building, color: 'bg-purple-100 text-purple-800' },
  { key: 'industrial', label: 'Industrial', icon: Factory, color: 'bg-gray-100 text-gray-800' },
  { key: 'agricultural', label: 'Agricultural', icon: Sprout, color: 'bg-green-100 text-green-800' },
  { key: 'forest', label: 'Forest', icon: Trees, color: 'bg-emerald-100 text-emerald-800' },
  { key: 'water', label: 'Water', icon: Waves, color: 'bg-cyan-100 text-cyan-800' },
  { key: 'other', label: 'Other', icon: MoreHorizontal, color: 'bg-orange-100 text-orange-800' }
];

interface TransferFormData {
  landId: string;
  newOwnerAddress: string;
}

export default function TransferLand() {
  const { connected, publicKey } = useWallet();
  const { landTokenAccounts, transferLandHandler } = useLandTokenizationProgram();
  
  const [formData, setFormData] = useState<TransferFormData>({
    landId: '',
    newOwnerAddress: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  // const [showPrivateKey, setShowPrivateKey] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [selectedLandToken, setSelectedLandToken] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedAddress, setCopiedAddress] = useState('');

  // Filter land tokens owned by current user
  const ownedLandTokens = useMemo(() => {
    if (!landTokenAccounts.data || !publicKey) return [];
    return landTokenAccounts.data.filter(
      token => token.account.owner.toString() === publicKey.toString() && token.account.isActive
    );
  }, [landTokenAccounts.data, publicKey]);

  // Filter tokens based on search
  const filteredTokens = useMemo(() => {
    if (!searchQuery) return ownedLandTokens;
    return ownedLandTokens.filter(token => 
      token.account.landId.toString().includes(searchQuery) ||
      token.account.legalDescription.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [ownedLandTokens, searchQuery]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const getLandTypeInfo = (landType: any) => {
    const typeKey = Object.keys(landType)[0];
    return landTypeOptions.find(option => option.key === typeKey) || landTypeOptions[6];
  };

  // Validation
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.landId) {
      newErrors.landId = 'Please select a land token to transfer';
    }

    if (!formData.newOwnerAddress) {
      newErrors.newOwnerAddress = 'Recipient address is required';
    } else {
      try {
        new PublicKey(formData.newOwnerAddress);
        if (formData.newOwnerAddress === publicKey?.toString()) {
          newErrors.newOwnerAddress = 'Cannot transfer to yourself';
        }
      } catch {
        newErrors.newOwnerAddress = 'Invalid Solana address';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: keyof TransferFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleLandTokenSelect = (token: any) => {
    setSelectedLandToken(token);
    handleInputChange('landId', token.account.landId.toString());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!connected || !publicKey || !validateForm()) return;
    
    setIsSubmitting(true);
    
    try {
      await transferLandHandler.mutateAsync({
        landId: new BN(formData.landId),
        currentOwnerPubKey: publicKey,
        newOwnerPubKey: new PublicKey(formData.newOwnerAddress)
      });
      
      // Reset form after successful transfer
      setFormData({
        landId: '',
        newOwnerAddress: ''
      });
      setSelectedLandToken(null);
      
    } catch (error) {
      console.error('Failed to transfer land:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedAddress(type);
      setTimeout(() => setCopiedAddress(''), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const truncateAddress = (address: string, chars = 4) => {
    if (!address) return '';
    return `${address.slice(0, chars)}...${address.slice(-chars)}`;
  };

  if (!connected) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-8">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center mx-auto mb-6">
              <ArrowRightLeft className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Transfer Land</h1>
            <p className="text-gray-600 mb-8">Connect your wallet to transfer your land tokens</p>
            <WalletButton />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <ArrowRightLeft className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">Transfer Land</h1>
                  <p className="text-xs text-gray-500">Transfer ownership of land tokens</p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <WalletButton />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Land Token Selection */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Select Land Token to Transfer</h2>
                
                {/* Search */}
                <div className="relative mb-4">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <Input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by Land ID or description..."
                    className="w-full pl-10 pr-4 py-2 border text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="p-6">
                {landTokenAccounts.isLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                  </div>
                ) : filteredTokens.length === 0 ? (
                  <div className="text-center py-12">
                    <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No Land Tokens Found</h3>
                    <p className="text-gray-600">
                      {ownedLandTokens.length === 0
                        ? "You don't own any land tokens yet."
                        : "No tokens match your search criteria."
                      }
                    </p>
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {filteredTokens.map((token) => {
                      const landTypeInfo = getLandTypeInfo(token.account.landType);
                      const IconComponent = landTypeInfo.icon;
                      const isSelected = selectedLandToken?.account.landId.toString() === token.account.landId.toString();
                      
                      return (
                        <div
                          key={token.account.landId.toString()}
                          onClick={() => handleLandTokenSelect(token)}
                          className={`p-4 rounded-lg border-2 cursor-pointer transition-all hover:shadow-md ${
                            isSelected
                              ? 'border-blue-500 bg-blue-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center space-x-3">
                              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${landTypeInfo.color}`}>
                                <IconComponent className="w-5 h-5" />
                              </div>
                              <div>
                                <h4 className="font-semibold text-gray-900">Land ID: {token.account.landId.toString()}</h4>
                                <p className="text-sm text-gray-600">{landTypeInfo.label}</p>
                              </div>
                            </div>
                            {isSelected && <CheckCircle className="w-6 h-6 text-blue-600" />}
                          </div>

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                            <div className="flex items-center space-x-2">
                              <FileText className="w-4 h-4 text-gray-400" />
                              <span>{token.account.area.toString()} m²</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <DollarSign className="w-4 h-4 text-gray-400" />
                              <span>{(token.account.valuation.toNumber() / 1000000000).toFixed(2)} SOL</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <MapPin className="w-4 h-4 text-gray-400" />
                              <span>
                                {token.account.coordinates.latitude.toFixed(4)}, {token.account.coordinates.longitude.toFixed(4)}
                              </span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Calendar className="w-4 h-4 text-gray-400" />
                              <span>{new Date(token.account.createdAt.toNumber() * 1000).toLocaleDateString()}</span>
                            </div>
                          </div>

                          {token.account.legalDescription && (
                            <p className="text-sm text-gray-600 mt-3 line-clamp-2">
                              {token.account.legalDescription}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Transfer Form */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-24">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Transfer Details</h3>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Current Owner */}
                <div>
                  <Label className="block text-sm font-medium text-gray-700 mb-2">
                    Current Owner (You)
                  </Label>
                  <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
                    <User className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-600 flex-1">
                      {truncateAddress(publicKey?.toString() || '', 6)}
                    </span>
                    <Button
                      type="button"
                      onClick={() => copyToClipboard(publicKey?.toString() || '', 'current')}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      {copiedAddress === 'current' ? (
                        <Check className="w-4 h-4 text-green-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </div>

                {/* New Owner Address */}
                <div>
                  <Label className="block text-sm font-medium text-gray-700 mb-2">
                    New Owner Address <span className="text-red-500">*</span>
                  </Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      type="text"
                      value={formData.newOwnerAddress}
                      onChange={(e) => handleInputChange('newOwnerAddress', e.target.value)}
                      className={`w-full pl-10 pr-10 py-2 border text-black rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        errors.newOwnerAddress ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="Enter recipient's Solana address"
                    />
                    {formData.newOwnerAddress && (
                      <Button
                        type="button"
                        onClick={() => copyToClipboard(formData.newOwnerAddress, 'new')}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {copiedAddress === 'new' ? (
                          <Check className="w-4 h-4 text-green-600" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </Button>
                    )}
                  </div>
                  {errors.newOwnerAddress && (
                    <p className="text-red-500 text-xs mt-1">{errors.newOwnerAddress}</p>
                  )}
                </div>

                {/* Selected Land Summary */}
                {selectedLandToken && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h4 className="font-medium text-blue-900 mb-2">Selected Land Token</h4>
                    <div className="space-y-1 text-sm text-blue-700">
                      <div className="flex justify-between">
                        <span>Land ID:</span>
                        <span>{selectedLandToken.account.landId.toString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Area:</span>
                        <span>{selectedLandToken.account.area.toString()} m²</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Valuation:</span>
                        <span>{(selectedLandToken.account.valuation.toNumber() / 1000000000).toFixed(2)} SOL</span>
                      </div>
                    </div>
                  </div>
                )}

                {errors.landId && (
                  <p className="text-red-500 text-xs">{errors.landId}</p>
                )}

                {/* Warning */}
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="text-sm font-medium text-yellow-800">Important Notice</h4>
                      <p className="text-sm text-yellow-700 mt-1">
                        This action will permanently transfer ownership of the land token. Make sure the recipient address is correct.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  disabled={isSubmitting || !selectedLandToken || !formData.newOwnerAddress}
                  className="w-full py-3 px-4 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Transferring...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Transfer Land Token
                    </>
                  )}
                </Button>
              </form>
            </div>

            {/* Help Section */}
            <div className="mt-6 bg-blue-50 rounded-xl p-4 border border-blue-200">
              <h4 className="font-medium text-blue-900 mb-2">Need Help?</h4>
              <div className="text-sm text-blue-700 space-y-2">
                <p>• Double-check the recipient&apos;s Solana address</p>
                <p>• Transfers are permanent and cannot be undone</p>
                <p>• The recipient will become the new owner</p>
                <p>• Transaction fees apply for the transfer</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}