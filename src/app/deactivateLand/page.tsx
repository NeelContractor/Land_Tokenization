"use client"

import { useLandTokenizationProgram } from "@/components/land_tokenization/land-data-access";
import { WalletButton } from "@/components/solana/solana-provider";
import { useWallet } from "@solana/wallet-adapter-react";
import { 
  XCircle, 
  Search, 
  MapPin, 
  AlertTriangle, 
  CheckCircle, 
  Loader2, 
  Lock,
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
  Info
} from "lucide-react";
import { useState, useMemo } from "react";
import BN from "bn.js";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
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

interface DeactivateFormData {
  landId: string;
  confirmationText: string;
  reason: string;
}

export default function DeactivateLand() {
  const { connected, publicKey } = useWallet();
  const { landTokenAccounts, deactivateLandHandler } = useLandTokenizationProgram();
  
  const [formData, setFormData] = useState<DeactivateFormData>({
    landId: '',
    confirmationText: '',
    reason: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [selectedLandToken, setSelectedLandToken] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [understandConsequences, setUnderstandConsequences] = useState(false);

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
      newErrors.landId = 'Please select a land token to deactivate';
    }

    if (!formData.reason.trim()) {
      newErrors.reason = 'Please provide a reason for deactivation';
    } else if (formData.reason.length < 20) {
      newErrors.reason = 'Reason must be at least 20 characters long';
    }

    if (formData.confirmationText !== 'DEACTIVATE') {
      newErrors.confirmationText = 'Type "DEACTIVATE" to confirm';
    }

    if (!understandConsequences) {
      newErrors.understanding = 'Please confirm you understand the consequences';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: keyof DeactivateFormData, value: string) => {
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
    setShowConfirmation(false);
    setUnderstandConsequences(false);
    setFormData(prev => ({
      ...prev,
      confirmationText: '',
      reason: ''
    }));
  };

  const proceedToConfirmation = () => {
    if (!selectedLandToken || !formData.reason || formData.reason.length < 20) return;
    setShowConfirmation(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!connected || !publicKey || !validateForm()) return;
    
    setIsSubmitting(true);
    
    try {
      await deactivateLandHandler.mutateAsync({
        landId: new BN(formData.landId),
        ownerPubKey: publicKey
      });
      
      // Reset form after successful deactivation
      setFormData({
        landId: '',
        confirmationText: '',
        reason: ''
      });
      setSelectedLandToken(null);
      setShowConfirmation(false);
      setUnderstandConsequences(false);
      
    } catch (error) {
      console.error('Failed to deactivate land:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!connected) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-red-50 to-orange-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-8">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="w-16 h-16 bg-gradient-to-r from-red-500 to-orange-600 rounded-xl flex items-center justify-center mx-auto mb-6">
              <XCircle className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Deactivate Land</h1>
            <p className="text-gray-600 mb-8">Connect your wallet to deactivate land tokens</p>
            <WalletButton />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-r from-red-500 to-orange-600 rounded-lg flex items-center justify-center">
                  <XCircle className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">Deactivate Land</h1>
                  <p className="text-xs text-gray-500">Remove land tokens from active registry</p>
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
        {!showConfirmation ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Land Token Selection */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                <div className="p-6 border-b border-gray-200">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">Select Land Token to Deactivate</h2>
                  
                  {/* Warning Banner */}
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                    <div className="flex items-start space-x-3">
                      <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="text-sm font-medium text-red-800">Permanent Action Warning</h4>
                        <p className="text-sm text-red-700 mt-1">
                          Deactivating a land token is irreversible and will remove it from active trading. 
                          Only proceed if you&apos;re certain about this decision.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Search */}
                  <div className="relative">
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
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No Active Land Tokens</h3>
                      <p className="text-gray-600">
                        {ownedLandTokens.length === 0
                          ? "You don't own any active land tokens."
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
                                ? 'border-red-500 bg-red-50'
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
                              {isSelected && <CheckCircle className="w-6 h-6 text-red-600" />}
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

            {/* Reason Form */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-24">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Deactivation Details</h3>
                
                {/* Selected Land Summary */}
                {selectedLandToken ? (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                    <h4 className="font-medium text-red-900 mb-2">Selected for Deactivation</h4>
                    <div className="space-y-1 text-sm text-red-700">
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
                ) : (
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4 text-center">
                    <Lock className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">Select a land token to continue</p>
                  </div>
                )}

                {/* Reason Input */}
                <div className="mb-4">
                  <Label className="block text-sm font-medium text-gray-700 mb-2">
                    Reason for Deactivation <span className="text-red-500">*</span>
                  </Label>
                  <Textarea
                    value={formData.reason}
                    onChange={(e) => handleInputChange('reason', e.target.value)}
                    rows={4}
                    disabled={!selectedLandToken}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none disabled:bg-gray-100 disabled:text-gray-500 ${
                      errors.reason ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Explain why you want to deactivate this land token..."
                  />
                  {errors.reason && (
                    <p className="text-red-500 text-xs mt-1">{errors.reason}</p>
                  )}
                  <p className="text-xs text-gray-500 mt-1">
                    {formData.reason.length}/200 characters (minimum 20)
                  </p>
                </div>

                {errors.landId && (
                  <p className="text-red-500 text-xs mb-4">{errors.landId}</p>
                )}

                {/* Continue Button */}
                <Button
                  type="button"
                  onClick={proceedToConfirmation}
                  disabled={!selectedLandToken || !formData.reason || formData.reason.length < 20}
                  className="w-full py-3 px-4 bg-orange-600 text-white rounded-lg font-medium hover:bg-orange-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <AlertTriangle className="w-4 h-4" />
                  Continue to Confirmation
                </Button>

                {/* Help Section */}
                <div className="mt-6 bg-blue-50 rounded-lg p-4 border border-blue-200">
                  <h4 className="font-medium text-blue-900 mb-2 flex items-center gap-2">
                    <Info className="w-4 h-4" />
                    Common Reasons
                  </h4>
                  <div className="text-sm text-blue-700 space-y-1">
                    <p>• Property sold or transferred outside system</p>
                    <p>• Land no longer exists (natural disaster, etc.)</p>
                    <p>• Legal disputes or ownership changes</p>
                    <p>• Consolidation with other properties</p>
                    <p>• Regulatory compliance requirements</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Confirmation Screen */
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-xl shadow-sm border border-red-200 p-8">
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <XCircle className="w-8 h-8 text-red-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Confirm Deactivation</h2>
                <p className="text-gray-600">
                  You are about to permanently deactivate this land token
                </p>
              </div>

              {/* Token Summary */}
              <div className="bg-gray-50 rounded-lg p-6 mb-6">
                <h3 className="font-semibold text-gray-900 mb-4">Token to be Deactivated</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Land ID:</span>
                    <p className="font-medium">{selectedLandToken?.account.landId.toString()}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Area:</span>
                    <p className="font-medium">{selectedLandToken?.account.area.toString()} m²</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Valuation:</span>
                    <p className="font-medium">{(selectedLandToken?.account.valuation.toNumber() / 1000000000).toFixed(2)} SOL</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Type:</span>
                    <p className="font-medium">{getLandTypeInfo(selectedLandToken?.account.landType).label}</p>
                  </div>
                </div>
                <div className="mt-4">
                  <span className="text-gray-600">Reason:</span>
                  <p className="font-medium mt-1">{formData.reason}</p>
                </div>
              </div>

              <form onSubmit={handleSubmit}>
                {/* Consequences List */}
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                  <h4 className="font-medium text-red-800 mb-3">Consequences of Deactivation:</h4>
                  <ul className="text-sm text-red-700 space-y-1">
                    <li>• Token will be permanently marked as inactive</li>
                    <li>• Cannot be transferred or sold</li>
                    <li>• Cannot be reactivated later</li>
                    <li>• Will be removed from active registry listings</li>
                    <li>• Action cannot be undone</li>
                  </ul>
                </div>

                {/* Understanding Checkbox */}
                <div className="mb-4">
                  <Label className="flex items-start space-x-3">
                    <Input
                      type="checkbox"
                      checked={understandConsequences}
                      onChange={(e) => setUnderstandConsequences(e.target.checked)}
                      className="mt-1 w-4 h-4 text-red-600 border-gray-300 rounded focus:ring-red-500"
                    />
                    <span className="text-sm text-gray-700">
                      I understand that deactivating this land token is permanent and cannot be undone. 
                      I accept full responsibility for this action.
                    </span>
                  </Label>
                  {errors.understanding && (
                    <p className="text-red-500 text-xs mt-1">{errors.understanding}</p>
                  )}
                </div>

                {/* Confirmation Input */}
                <div className="mb-6">
                  <Label className="block text-sm font-medium text-gray-700 mb-2">
                    Type <span className="font-bold text-red-600">&apos;DEACTIVATE&apos;</span> to confirm
                  </Label>
                  <Input
                    type="text"
                    value={formData.confirmationText}
                    onChange={(e) => handleInputChange('confirmationText', e.target.value)}
                    className={`w-full px-3 py-2 border text-black rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 ${
                      errors.confirmationText ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Type DEACTIVATE"
                  />
                  {errors.confirmationText && (
                    <p className="text-red-500 text-xs mt-1">{errors.confirmationText}</p>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-4">
                  <Button
                    type="button"
                    onClick={() => setShowConfirmation(false)}
                    className="flex-1 py-3 px-4 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={isSubmitting || formData.confirmationText !== 'DEACTIVATE' || !understandConsequences}
                    className="flex-1 py-3 px-4 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Deactivating...
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4" />
                        Deactivate Land Token
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}