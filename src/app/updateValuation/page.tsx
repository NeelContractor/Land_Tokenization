"use client"

import { useLandTokenizationProgram, useLandRegistry } from "@/components/land_tokenization/land-data-access";
import { WalletButton } from "@/components/solana/solana-provider";
import { useWallet } from "@solana/wallet-adapter-react";
import { 
  TrendingUp, 
  Search, 
  MapPin, 
  DollarSign, 
  AlertCircle, 
  CheckCircle, 
  Loader2, 
  Save,
  Home, 
  Building, 
  Factory, 
  Sprout, 
  Trees, 
  Waves, 
  MoreHorizontal,
  Calendar,
  FileText,
  Eye,
  Info,
  Shield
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

interface UpdateValuationFormData {
  landId: string;
  newValuation: string;
  reason: string;
}

export default function UpdateValuation() {
  const { connected, publicKey } = useWallet();
  const { landTokenAccounts, updateValuationHandler } = useLandTokenizationProgram();
  const { data: landRegistry } = useLandRegistry();
  
  const [formData, setFormData] = useState<UpdateValuationFormData>({
    landId: '',
    newValuation: '',
    reason: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [selectedLandToken, setSelectedLandToken] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showValuationTips, setShowValuationTips] = useState(false);

  // Check if user is authorized (registry authority)
//   const isAuthorized = useMemo(() => {
//     if (!landRegistry || !publicKey) return false;
//     return landRegistry.authority.toString() === publicKey.toString();
//   }, [landRegistry, publicKey]);

  // Get all active land tokens
  const allLandTokens = useMemo(() => {
    if (!landTokenAccounts.data) return [];
    return landTokenAccounts.data.filter(token => token.account.isActive);
  }, [landTokenAccounts.data]);

  // Filter tokens based on search
  const filteredTokens = useMemo(() => {
    if (!searchQuery) return allLandTokens;
    return allLandTokens.filter(token => 
      token.account.landId.toString().includes(searchQuery) ||
      token.account.legalDescription.toLowerCase().includes(searchQuery.toLowerCase()) ||
      token.account.owner.toString().includes(searchQuery.toLowerCase())
    );
  }, [allLandTokens, searchQuery]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const getLandTypeInfo = (landType: any) => {
    const typeKey = Object.keys(landType)[0];
    return landTypeOptions.find(option => option.key === typeKey) || landTypeOptions[6];
  };

  // Validation
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.landId) {
      newErrors.landId = 'Please select a land token to update';
    }

    if (!formData.newValuation) {
      newErrors.newValuation = 'New valuation is required';
    } else {
      const valuation = parseFloat(formData.newValuation);
      if (isNaN(valuation) || valuation <= 0) {
        newErrors.newValuation = 'Valuation must be a positive number';
      }
    }

    if (!formData.reason.trim()) {
      newErrors.reason = 'Please provide a reason for the valuation update';
    } else if (formData.reason.length < 10) {
      newErrors.reason = 'Reason must be at least 10 characters long';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: keyof UpdateValuationFormData, value: string) => {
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
      const valuationInLamports = new BN(parseFloat(formData.newValuation) * 1000000000);
      
      await updateValuationHandler.mutateAsync({
        landId: new BN(formData.landId),
        newValuation: valuationInLamports,
        ownerPubKey: publicKey
      });
      
      // Reset form after successful update
      setFormData({
        landId: '',
        newValuation: '',
        reason: ''
      });
      setSelectedLandToken(null);
      
    } catch (error) {
      console.error('Failed to update valuation:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const calculateValuationChange = () => {
    if (!selectedLandToken || !formData.newValuation) return null;
    
    const currentValuation = selectedLandToken.account.valuation.toNumber() / 1000000000;
    const newValuation = parseFloat(formData.newValuation);
    const change = newValuation - currentValuation;
    const changePercentage = currentValuation > 0 ? (change / currentValuation) * 100 : 0;
    
    return {
      change,
      changePercentage,
      isIncrease: change > 0
    };
  };

  const valuationChange = calculateValuationChange();

  if (!connected) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-8">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-blue-600 rounded-xl flex items-center justify-center mx-auto mb-6">
              <TrendingUp className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Update Valuation</h1>
            <p className="text-gray-600 mb-8">Connect your wallet to update land valuations</p>
            <WalletButton />
          </div>
        </div>
      </div>
    );
  }

//   if (!isAuthorized) {
//     return (
//       <div className="min-h-screen bg-gray-50 flex items-center justify-center">
//         <div className="text-center max-w-md mx-auto p-8">
//           <div className="bg-white rounded-2xl shadow-xl p-8">
//             <div className="w-16 h-16 bg-red-100 rounded-xl flex items-center justify-center mx-auto mb-6">
//               <Shield className="w-8 h-8 text-red-600" />
//             </div>
//             <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
//             <p className="text-gray-600 mb-6">
//               Only the registry authority can update land valuations.
//             </p>
//             <div className="bg-gray-50 rounded-lg p-4">
//               <p className="text-sm text-gray-500">
//                 Registry Authority: {landRegistry?.authority.toString().slice(0, 8)}...
//               </p>
//               <p className="text-sm text-gray-500">
//                 Your Address: {publicKey?.toString().slice(0, 8)}...
//               </p>
//             </div>
//           </div>
//         </div>
//       </div>
//     );
//   }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-blue-600 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">Update Valuation</h1>
                  <p className="text-xs text-gray-500">Adjust land token valuations</p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-sm text-green-600 bg-green-50 px-3 py-1 rounded-full">
                <Shield className="w-4 h-4" />
                <span>Authority</span>
              </div>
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
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Select Land Token</h2>
                
                {/* Search */}
                <div className="relative mb-4">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <Input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by Land ID, description, or owner address..."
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
                      {allLandTokens.length === 0
                        ? "No land tokens exist in the registry."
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
                      const currentValuation = token.account.valuation.toNumber() / 1000000000;
                      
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
                            <div className="text-right">
                              <div className="text-lg font-bold text-gray-900">{currentValuation.toFixed(2)} SOL</div>
                              <div className="text-sm text-gray-500">Current Valuation</div>
                              {isSelected && <CheckCircle className="w-6 h-6 text-blue-600 mt-1 ml-auto" />}
                            </div>
                          </div>

                          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm mb-3">
                            <div className="flex items-center space-x-2">
                              <FileText className="w-4 h-4 text-gray-400" />
                              <span className="text-black">{token.account.area.toString()} m²</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <MapPin className="w-4 h-4 text-gray-400" />
                              <span className="text-black">
                                {token.account.coordinates.latitude.toFixed(4)}, {token.account.coordinates.longitude.toFixed(4)}
                              </span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Calendar className="w-4 h-4 text-gray-400" />
                              <span className="text-black">{new Date(token.account.createdAt.toNumber() * 1000).toLocaleDateString()}</span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between">
                            <div className="text-sm text-gray-600">
                              Owner: {token.account.owner.toString().slice(0, 8)}...{token.account.owner.toString().slice(-4)}
                            </div>
                            <div className="text-sm text-gray-500">
                              ≈ ${(currentValuation * 180).toFixed(0)} USD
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

          {/* Update Form */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-24">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Update Valuation</h3>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Current Valuation */}
                {selectedLandToken && (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 mb-2">Current Details</h4>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Land ID:</span>
                        <span className="font-medium text-black">{selectedLandToken.account.landId.toString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Current Value:</span>
                        <span className="font-medium text-blue-600">
                          {(selectedLandToken.account.valuation.toNumber() / 1000000000).toFixed(2)} SOL
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">USD Equivalent:</span>
                        <span className="font-medium text-black">
                          ${((selectedLandToken.account.valuation.toNumber() / 1000000000) * 180).toFixed(0)}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* New Valuation */}
                <div>
                  <Label className="block text-sm font-medium text-gray-700 mb-2">
                    New Valuation (SOL) <span className="text-red-500">*</span>
                  </Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      type="number"
                      step="0.01"
                      value={formData.newValuation}
                      onChange={(e) => handleInputChange('newValuation', e.target.value)}
                      className={`w-full pl-10 pr-3 py-2 border text-black rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        errors.newValuation ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="Enter new valuation"
                    />
                  </div>
                  {errors.newValuation && (
                    <p className="text-red-500 text-xs mt-1">{errors.newValuation}</p>
                  )}
                  {formData.newValuation && !errors.newValuation && (
                    <p className="text-sm text-gray-500 mt-1">
                      ≈ ${(parseFloat(formData.newValuation) * 180).toFixed(0)} USD
                    </p>
                  )}
                </div>

                {/* Valuation Change Indicator */}
                {valuationChange && (
                  <div className={`rounded-lg p-3 ${
                    valuationChange.isIncrease 
                      ? 'bg-green-50 border border-green-200' 
                      : 'bg-red-50 border border-red-200'
                  }`}>
                    <div className="flex items-center space-x-2">
                      <TrendingUp className={`w-4 h-4 ${
                        valuationChange.isIncrease ? 'text-green-600 rotate-0' : 'text-red-600 rotate-180'
                      }`} />
                      <span className={`text-sm font-medium ${
                        valuationChange.isIncrease ? 'text-green-800' : 'text-red-800'
                      }`}>
                        {valuationChange.isIncrease ? 'Increase' : 'Decrease'}: {Math.abs(valuationChange.change).toFixed(2)} SOL
                      </span>
                    </div>
                    <p className={`text-xs mt-1 ${
                      valuationChange.isIncrease ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {Math.abs(valuationChange.changePercentage).toFixed(1)}% change from current valuation
                    </p>
                  </div>
                )}

                {/* Reason */}
                <div>
                  <Label className="block text-sm font-medium text-gray-700 mb-2">
                    Reason for Update <span className="text-red-500">*</span>
                  </Label>
                  <Textarea
                    value={formData.reason}
                    onChange={(e) => handleInputChange('reason', e.target.value)}
                    rows={3}
                    className={`w-full px-3 py-2 border text-black rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none ${
                      errors.reason ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Explain the reason for this valuation change..."
                  />
                  {errors.reason && (
                    <p className="text-red-500 text-xs mt-1">{errors.reason}</p>
                  )}
                  <p className="text-xs text-gray-500 mt-1">{formData.reason.length}/200 characters</p>
                </div>

                {errors.landId && (
                  <p className="text-red-500 text-xs">{errors.landId}</p>
                )}

                {/* Warning */}
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="text-sm font-medium text-yellow-800">Authority Action</h4>
                      <p className="text-sm text-yellow-700 mt-1">
                        This will permanently update the land token&apos;s valuation. Ensure the new value is accurate and justified.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  disabled={isSubmitting || !selectedLandToken || !formData.newValuation || !formData.reason}
                  className="w-full py-3 px-4 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Updating...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      Update Valuation
                    </>
                  )}
                </Button>
              </form>
            </div>

            {/* Valuation Tips */}
            <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
              <Button
                type="button"
                onClick={() => setShowValuationTips(!showValuationTips)}
                className="flex items-center justify-between w-full text-left"
              >
                <h4 className="font-medium text-blue-900">Valuation Guidelines</h4>
                <Eye className={`w-4 h-4 text-blue-600 transition-transform ${showValuationTips ? 'rotate-180' : ''}`} />
              </Button>
              
              {showValuationTips && (
                <div className="mt-3 text-sm text-blue-700 space-y-2">
                  <p>• Use recent comparable sales in the area</p>
                  <p>• Consider property improvements or deterioration</p>
                  <p>• Factor in market conditions and economic changes</p>
                  <p>• Document reasons for significant value changes</p>
                  <p>• Ensure compliance with local valuation standards</p>
                </div>
              )}
            </div>

            {/* Registry Info */}
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
              <h4 className="font-medium text-gray-900 mb-2 flex items-center gap-2">
                <Info className="w-4 h-4" />
                Registry Information
              </h4>
              <div className="text-sm text-gray-600 space-y-1">
                <div className="flex justify-between">
                  <span>Total Tokens:</span>
                  <span className="font-medium">{landRegistry?.totalLands.toString() || '0'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Active Tokens:</span>
                  <span className="font-medium">{allLandTokens.length}</span>
                </div>
                <div className="flex justify-between">
                  <span>Your Authority:</span>
                  <span className="font-medium text-green-600">Confirmed</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}