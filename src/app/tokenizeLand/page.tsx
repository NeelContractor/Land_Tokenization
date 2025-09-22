"use client"

import { LandType, useLandTokenizationProgram } from "@/components/land_tokenization/land-data-access";
import { WalletButton } from "@/components/solana/solana-provider";
import { useWallet } from "@solana/wallet-adapter-react";
import { 
  MapPin, 
  DollarSign, 
  FileText, 
  Home, 
  Building, 
  Factory, 
  Sprout, 
  Trees, 
  Waves, 
  MoreHorizontal,
  Plus,
  Info,
  CheckCircle,
  AlertCircle,
  Loader2,
  Save,
  Eye,
  X,
  RefreshCw
} from "lucide-react";
import { useState, useCallback, useEffect } from "react";
import { Keypair } from "@solana/web3.js";
import BN from "bn.js";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// Land type options with icons and colors
const landTypeOptions = [
  { key: 'residential', label: 'Residential', icon: Home, color: 'bg-blue-100 text-blue-800' },
  { key: 'commercial', label: 'Commercial', icon: Building, color: 'bg-purple-100 text-purple-800' },
  { key: 'industrial', label: 'Industrial', icon: Factory, color: 'bg-gray-100 text-gray-800' },
  { key: 'agricultural', label: 'Agricultural', icon: Sprout, color: 'bg-green-100 text-green-800' },
  { key: 'forest', label: 'Forest', icon: Trees, color: 'bg-emerald-100 text-emerald-800' },
  { key: 'water', label: 'Water', icon: Waves, color: 'bg-cyan-100 text-cyan-800' },
  { key: 'other', label: 'Other', icon: MoreHorizontal, color: 'bg-orange-100 text-orange-800' }
];

interface CoordinatePoint {
  lat: number;
  lng: number;
}

interface FormData {
  landId: string;
  coordinates: {
    latitude: string;
    longitude: string;
    boundaryPoints: CoordinatePoint[];
  };
  area: string;
  landType: string;
  legalDescription: string;
  valuation: string;
  metadataUri: string;
  tokenName: string;
  tokenSymbol: string;
}

const initialFormData: FormData = {
  landId: '',
  coordinates: {
    latitude: '',
    longitude: '',
    boundaryPoints: []
  },
  area: '',
  landType: 'residential',
  legalDescription: '',
  valuation: '',
  metadataUri: '',
  tokenName: '',
  tokenSymbol: ''
};

export default function TokenizeLand() {
  const { connected, publicKey } = useWallet();
  const { tokenizeLandHandler, landTokenAccounts } = useLandTokenizationProgram();
  
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [currentStep, setCurrentStep] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [isLoadingLandId, setIsLoadingLandId] = useState(false);
  const [nextLandId, setNextLandId] = useState<number | null>(null);

  const steps = [
    { id: 1, title: 'Basic Information', description: 'Land ID and location details' },
    { id: 2, title: 'Property Details', description: 'Area, type, and legal description' },
    { id: 3, title: 'Valuation & Token', description: 'Pricing and token metadata' },
    { id: 4, title: 'Review & Submit', description: 'Confirm details and create token' }
  ];

  // Fetch and calculate next land ID
  const fetchNextLandId = useCallback(async () => {
    if (!landTokenAccounts.data) return;
    
    setIsLoadingLandId(true);
    try {
      if (landTokenAccounts.data.length === 0) {
        // If no tokens exist, start with ID 1
        setNextLandId(1);
        setFormData(prev => ({ ...prev, landId: '1' }));
      } else {
        // Find the highest land ID and add 1
        const highestId = landTokenAccounts.data.reduce((max, token) => {
          const currentId = token.account.landId.toNumber();
          return currentId > max ? currentId : max;
        }, 0);
        
        const newId = highestId + 1;
        setNextLandId(newId);
        setFormData(prev => ({ ...prev, landId: newId.toString() }));
      }
    } catch (error) {
      console.error('Failed to fetch next land ID:', error);
      // Fallback to manual entry
      setNextLandId(null);
    } finally {
      setIsLoadingLandId(false);
    }
  }, [landTokenAccounts.data]);

  // Auto-fetch next land ID when data is available
  useEffect(() => {
    if (landTokenAccounts.data && !landTokenAccounts.isLoading) {
      fetchNextLandId();
    }
  }, [landTokenAccounts.data, landTokenAccounts.isLoading, fetchNextLandId]);

  // Form validation
  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    switch (step) {
      case 1:
        if (!formData.landId) newErrors.landId = 'Land ID is required';
        else if (parseInt(formData.landId) <= 0) newErrors.landId = 'Land ID must be greater than 0';
        else {
          // Check if land ID already exists
          const existingToken = landTokenAccounts.data?.find(
            token => token.account.landId.toString() === formData.landId
          );
          if (existingToken) {
            newErrors.landId = 'This Land ID already exists';
          }
        }
        
        if (!formData.coordinates.latitude) newErrors.latitude = 'Latitude is required';
        if (!formData.coordinates.longitude) newErrors.longitude = 'Longitude is required';
        if (parseFloat(formData.coordinates.latitude) < -90 || parseFloat(formData.coordinates.latitude) > 90) {
          newErrors.latitude = 'Latitude must be between -90 and 90';
        }
        if (parseFloat(formData.coordinates.longitude) < -180 || parseFloat(formData.coordinates.longitude) > 180) {
          newErrors.longitude = 'Longitude must be between -180 and 180';
        }
        break;
      
      case 2:
        if (!formData.area || parseFloat(formData.area) <= 0) newErrors.area = 'Area must be greater than 0';
        if (!formData.legalDescription) newErrors.legalDescription = 'Legal description is required';
        if (formData.legalDescription.length > 500) newErrors.legalDescription = 'Legal description must be 500 characters or less';
        break;
      
      case 3:
        if (!formData.valuation || parseFloat(formData.valuation) <= 0) newErrors.valuation = 'Valuation must be greater than 0';
        if (!formData.tokenName) newErrors.tokenName = 'Token name is required';
        if (!formData.tokenSymbol) newErrors.tokenSymbol = 'Token symbol is required';
        if (formData.tokenSymbol.length > 10) newErrors.tokenSymbol = 'Token symbol must be 10 characters or less';
        if (!formData.metadataUri) newErrors.metadataUri = 'Metadata URI is required';
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => {
      if (field.includes('.')) {
        const [parent, child] = field.split('.');
        return {
          ...prev,
          [parent]: {
            ...prev[parent as keyof FormData] as any, // eslint-disable-line @typescript-eslint/no-explicit-any
            [child]: value
          }
        };
      }
      return {
        ...prev,
        [field]: value
      };
    });
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const addBoundaryPoint = () => {
    setFormData(prev => ({
      ...prev,
      coordinates: {
        ...prev.coordinates,
        boundaryPoints: [...prev.coordinates.boundaryPoints, { lat: 0, lng: 0 }]
      }
    }));
  };

  const removeBoundaryPoint = (index: number) => {
    setFormData(prev => ({
      ...prev,
      coordinates: {
        ...prev.coordinates,
        boundaryPoints: prev.coordinates.boundaryPoints.filter((_, i) => i !== index)
      }
    }));
  };

  const updateBoundaryPoint = (index: number, field: 'lat' | 'lng', value: string) => {
    setFormData(prev => ({
      ...prev,
      coordinates: {
        ...prev.coordinates,
        boundaryPoints: prev.coordinates.boundaryPoints.map((point, i) => 
          i === index ? { ...point, [field]: parseFloat(value) || 0 } : point
        )
      }
    }));
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, steps.length));
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    if (!connected || !publicKey) return;
    
    if (!validateStep(3)) return;
    
    setIsSubmitting(true);
    
    try {
      const ownerKeypair = Keypair.generate(); // In real app, this would be the user's keypair
      console.log(ownerKeypair.publicKey.toBase58());
      
      const landType: LandType = (() => {
        switch (formData.landType) {
          case 'residential':
            return { residential: {} };
          case 'commercial':
            return { commercial: {} };
          case 'industrial':
            return { industrial: {} };
          case 'agricultural':
            return { agricultural: {} };
          case 'forest':
            return { forest: {} };
          case 'water':
            return { water: {} };
          case 'other':
          default:
            return { other: {} };
        }
      })();
      
      const coordinates = {
        latitude: parseFloat(formData.coordinates.latitude),
        longitude: parseFloat(formData.coordinates.longitude),
        boundaryPoints: formData.coordinates.boundaryPoints.map(point => ({
          lat: point.lat,
          lng: point.lng
        }))
      };
      
      await tokenizeLandHandler.mutateAsync({
        landId: new BN(formData.landId),
        coordinates,
        area: new BN(parseFloat(formData.area)), // Area in square meters as expected by program
        landType,
        legalDescription: formData.legalDescription,
        valuation: new BN(parseFloat(formData.valuation) * 1000000000), // Convert to lamports
        metadataUri: formData.metadataUri,
        tokenName: formData.tokenName,
        tokenSymbol: formData.tokenSymbol,
        // ownerKeypair: ownerKeypair,
        // payerPubkey: publicKey,
        ownerPubKey: publicKey
      });
      
      // Reset form after successful submission
      setFormData(initialFormData);
      setCurrentStep(1);
      setShowPreview(false);
      // Fetch next land ID for future use
      setTimeout(() => {
        fetchNextLandId();
      }, 1000);
      
    } catch (error) {
      console.error('Failed to tokenize land:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!connected) {
    return (
      <div className="min-h-screen w-full bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-8">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-blue-600 rounded-xl flex items-center justify-center mx-auto mb-6">
              <MapPin className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Tokenize Land</h1>
            <p className="text-gray-600 mb-8">Connect your wallet to start tokenizing your land assets</p>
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
                <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-blue-600 rounded-lg flex items-center justify-center">
                  <Plus className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">Tokenize Land</h1>
                  <p className="text-xs text-gray-500">Create NFT from land parcel</p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button
                onClick={() => setShowPreview(!showPreview)}
                className="text-gray-500 hover:text-gray-700 p-2 rounded-lg hover:bg-gray-100"
              >
                <Eye className="w-5 h-5" />
              </Button>
              <WalletButton />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div className={`flex items-center space-x-2 ${index !== steps.length - 1 ? 'flex-1' : ''}`}>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-medium text-sm ${
                    currentStep >= step.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}>
                    {currentStep > step.id ? (
                      <CheckCircle className="w-5 h-5" />
                    ) : (
                      step.id
                    )}
                  </div>
                  <div className="hidden md:block">
                    <div className="text-sm font-medium text-gray-900">{step.title}</div>
                    <div className="text-xs text-gray-500">{step.description}</div>
                  </div>
                </div>
                {index !== steps.length - 1 && (
                  <div className={`h-0.5 w-16 mx-4 ${
                    currentStep > step.id ? 'bg-blue-600' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Form Content */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
          {/* Step 1: Basic Information */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Basic Information</h2>
                <p className="text-gray-600">Enter the fundamental details of your land parcel</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label className="block text-sm font-medium text-gray-700 mb-2">
                    Land ID <span className="text-red-500">*</span>
                  </Label>
                  <div className="relative">
                    <Input
                      type="number"
                      value={formData.landId}
                      onChange={(e) => handleInputChange('landId', e.target.value)}
                      className={`w-full px-3 py-2 border text-black rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        errors.landId ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="Auto-generated Land ID"
                      disabled={isLoadingLandId}
                    />
                    {isLoadingLandId && (
                      <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                        <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                      </div>
                    )}
                    <Button
                      type="button"
                      onClick={fetchNextLandId}
                      disabled={isLoadingLandId}
                      className="absolute right-9 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 disabled:opacity-50"
                      title="Refresh Land ID"
                    >
                      <RefreshCw className="w-4 h-4" />
                    </Button>
                  </div>
                  {errors.landId && <p className="text-red-500 text-xs mt-1">{errors.landId}</p>}
                  {nextLandId !== null && !errors.landId && (
                    <p className="text-green-600 text-xs mt-1">
                      Next available ID: {nextLandId} (auto-assigned)
                    </p>
                  )}
                  {landTokenAccounts.data && (
                    <p className="text-gray-500 text-xs mt-1">
                      Total registered lands: {landTokenAccounts.data.length}
                    </p>
                  )}
                </div>

                <div>
                  <Label className="block text-sm font-medium text-gray-700 mb-2">
                    Land Type <span className="text-red-500">*</span>
                  </Label>
                  {/* <select
                    value={formData.landType}
                    onChange={(e) => handleInputChange('landType', e.target.value)}
                    className="w-full px-3 py-2 border text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    {landTypeOptions.map((option) => (
                      <option key={option.key} value={option.key}>
                        {option.label}
                      </option>
                    ))}
                  </select> */}
                  <Select
                    value={formData.landType}
                    onValueChange={(val) => handleInputChange("landType", val)}
                  >
                    <SelectTrigger className="w-full px-3 py-2">
                      <SelectValue placeholder="Select land type" />
                    </SelectTrigger>
                    <SelectContent>
                      {landTypeOptions.map((option) => (
                        <SelectItem key={option.key} value={option.key}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label className="block text-sm font-medium text-gray-700 mb-2">
                    Latitude <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    type="number"
                    step="0.000001"
                    value={formData.coordinates.latitude}
                    onChange={(e) => handleInputChange('coordinates.latitude', e.target.value)}
                    className={`w-full px-3 py-2 border text-black rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                      errors.latitude ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="e.g., 40.7128"
                  />
                  {errors.latitude && <p className="text-red-500 text-xs mt-1">{errors.latitude}</p>}
                </div>

                <div>
                  <Label className="block text-sm font-medium text-gray-700 mb-2">
                    Longitude <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    type="number"
                    step="0.000001"
                    value={formData.coordinates.longitude}
                    onChange={(e) => handleInputChange('coordinates.longitude', e.target.value)}
                    className={`w-full px-3 py-2 border text-black rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                      errors.longitude ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="e.g., -74.0060"
                  />
                  {errors.longitude && <p className="text-red-500 text-xs mt-1">{errors.longitude}</p>}
                </div>
              </div>

              {/* Boundary Points */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <Label className="block text-sm font-medium text-gray-700">
                    Boundary Points (Optional)
                  </Label>
                  <Button
                    type="button"
                    onClick={addBoundaryPoint}
                    className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1"
                  >
                    <Plus className="w-4 h-4" />
                    Add Point
                  </Button>
                </div>

                {formData.coordinates.boundaryPoints.map((point, index) => (
                  <div key={index} className="flex items-center space-x-3 mb-3">
                    <Input
                      type="number"
                      step="0.000001"
                      value={point.lat || ''}
                      onChange={(e) => updateBoundaryPoint(index, 'lat', e.target.value)}
                      placeholder="Latitude"
                      className="flex-1 px-3 py-2 border text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <Input
                      type="number"
                      step="0.000001"
                      value={point.lng || ''}
                      onChange={(e) => updateBoundaryPoint(index, 'lng', e.target.value)}
                      placeholder="Longitude"
                      className="flex-1 px-3 py-2 border text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <Button
                      type="button"
                      onClick={() => removeBoundaryPoint(index)}
                      className="text-red-500 hover:text-red-700 p-2"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Property Details */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Property Details</h2>
                <p className="text-gray-600">Specify the physical characteristics and legal details</p>
              </div>

              <div>
                <Label className="block text-sm font-medium text-gray-700 mb-2">
                  Area (Square Meters) <span className="text-red-500">*</span>
                </Label>
                <Input
                  type="number"
                  step="0.01"
                  value={formData.area}
                  onChange={(e) => handleInputChange('area', e.target.value)}
                  className={`w-full px-3 py-2 border text-black rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.area ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Enter area in square meters"
                />
                {errors.area && <p className="text-red-500 text-xs mt-1">{errors.area}</p>}
                {formData.area && (
                  <p className="text-sm text-gray-500 mt-1">
                    ≈ {(parseFloat(formData.area) / 10000).toFixed(2)} hectares
                  </p>
                )}
              </div>

              <div>
                <Label className="block text-sm font-medium text-gray-700 mb-2">
                  Legal Description <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  value={formData.legalDescription}
                  onChange={(e) => handleInputChange('legalDescription', e.target.value)}
                  rows={4}
                  maxLength={500}
                  className={`w-full px-3 py-2 border text-black rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.legalDescription ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Enter the legal description of the property including boundaries, rights, and restrictions..."
                />
                <div className="flex justify-between items-center mt-1">
                  {errors.legalDescription && <p className="text-red-500 text-xs">{errors.legalDescription}</p>}
                  <p className="text-sm text-gray-500 ml-auto">
                    {formData.legalDescription.length}/500 characters
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Valuation & Token */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Valuation & Token Details</h2>
                <p className="text-gray-600">Set the value and create token metadata</p>
              </div>

              <div>
                <Label className="block text-sm font-medium text-gray-700 mb-2">
                  Property Valuation (SOL) <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <Input
                    type="number"
                    step="0.01"
                    value={formData.valuation}
                    onChange={(e) => handleInputChange('valuation', e.target.value)}
                    className={`w-full pl-10 pr-3 py-2 border text-black rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                      errors.valuation ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Enter valuation in SOL"
                  />
                </div>
                {errors.valuation && <p className="text-red-500 text-xs mt-1">{errors.valuation}</p>}
                {formData.valuation && (
                  <p className="text-sm text-gray-500 mt-1">
                    ≈ ${(parseFloat(formData.valuation) * 180).toFixed(2)} USD
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label className="block text-sm font-medium text-gray-700 mb-2">
                    Token Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    type="text"
                    value={formData.tokenName}
                    onChange={(e) => handleInputChange('tokenName', e.target.value)}
                    className={`w-full px-3 py-2 border text-black rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                      errors.tokenName ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="e.g., Prime Downtown Property"
                  />
                  {errors.tokenName && <p className="text-red-500 text-xs mt-1">{errors.tokenName}</p>}
                </div>

                <div>
                  <Label className="block text-sm font-medium text-gray-700 mb-2">
                    Token Symbol <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    type="text"
                    value={formData.tokenSymbol}
                    onChange={(e) => handleInputChange('tokenSymbol', e.target.value.toUpperCase())}
                    maxLength={10}
                    className={`w-full px-3 py-2 border text-black rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                      errors.tokenSymbol ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="e.g., PDP001"
                  />
                  {errors.tokenSymbol && <p className="text-red-500 text-xs mt-1">{errors.tokenSymbol}</p>}
                </div>
              </div>

              <div>
                <Label className="block text-sm font-medium text-gray-700 mb-2">
                  Metadata URI <span className="text-red-500">*</span>
                </Label>
                <Input
                  type="url"
                  value={formData.metadataUri}
                  onChange={(e) => handleInputChange('metadataUri', e.target.value)}
                  className={`w-full px-3 py-2 border text-black rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.metadataUri ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="https://arweave.net/... or ipfs://..."
                />
                {errors.metadataUri && <p className="text-red-500 text-xs mt-1">{errors.metadataUri}</p>}
                <p className="text-sm text-gray-500 mt-1">
                  Upload your metadata JSON to IPFS or Arweave and paste the URI here
                </p>
              </div>
            </div>
          )}

          {/* Step 4: Review */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Review & Submit</h2>
                <p className="text-gray-600">Please review all details before creating your land token</p>
              </div>

              <div className="bg-gray-50 rounded-lg p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium text-gray-900">Basic Information</h4>
                    <dl className="mt-2 space-y-1 text-sm">
                      <div className="flex justify-between">
                        <dt className="text-gray-500">Land ID:</dt>
                        <dd className="text-gray-900">{formData.landId}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-gray-500">Type:</dt>
                        <dd className="text-gray-900">
                          {landTypeOptions.find(t => t.key === formData.landType)?.label}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-gray-500">Location:</dt>
                        <dd className="text-gray-900 text-xs">
                          {formData.coordinates.latitude}, {formData.coordinates.longitude}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-900">Property Details</h4>
                    <dl className="mt-2 space-y-1 text-sm">
                      <div className="flex justify-between">
                        <dt className="text-gray-500">Area:</dt>
                        <dd className="text-gray-900">{formData.area} m²</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-gray-500">Valuation:</dt>
                        <dd className="text-gray-900">{formData.valuation} SOL</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-gray-500">Token:</dt>
                        <dd className="text-gray-900">{formData.tokenSymbol}</dd>
                      </div>
                    </dl>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Legal Description</h4>
                  <p className="text-sm text-gray-600">{formData.legalDescription}</p>
                </div>

                {formData.coordinates.boundaryPoints.length > 0 && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Boundary Points</h4>
                    <div className="text-sm text-gray-600">
                      {formData.coordinates.boundaryPoints.map((point, index) => (
                        <span key={index}>
                          ({point.lat}, {point.lng}){index < formData.coordinates.boundaryPoints.length - 1 ? ', ' : ''}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Warning Message */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-start">
                  <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 mr-3 flex-shrink-0" />
                  <div>
                    <h4 className="text-sm font-medium text-yellow-800">Important Notice</h4>
                    <p className="text-sm text-yellow-700 mt-1">
                      By creating this land token, you are creating an NFT that represents ownership of this land parcel. 
                      Ensure all information is accurate as it cannot be easily changed after creation.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between pt-6 border-t border-gray-200">
            <Button
              type="button"
              onClick={prevStep}
              disabled={currentStep === 1}
              className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                currentStep === 1
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Previous
            </Button>

            {currentStep < 4 ? (
              <Button
                type="button"
                onClick={nextStep}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Next Step
              </Button>
            ) : (
              <Button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="px-6 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Creating Token...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Create Land Token
                  </>
                )}
              </Button>
            )}
          </div>
        </div>

        {/* Preview Panel */}
        {showPreview && (
          <div className="mt-8 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Token Preview</h3>
            <div className="bg-gradient-to-br from-green-100 via-blue-50 to-indigo-100 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h4 className="text-xl font-bold text-gray-900">{formData.tokenName || 'Token Name'}</h4>
                  <p className="text-sm text-gray-600">{formData.tokenSymbol || 'TOKEN'}</p>
                </div>
                {formData.landType && (
                  <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                    landTypeOptions.find(t => t.key === formData.landType)?.color || 'bg-gray-100 text-gray-800'
                  }`}>
                    {landTypeOptions.find(t => t.key === formData.landType)?.label}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-gray-500" />
                  <span className="text-black font-semibold">Land ID: {formData.landId || 'Auto-generated'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-gray-500" />
                  <span className="text-black font-semibold">{formData.valuation || '0'} SOL</span>
                </div>
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-gray-500" />
                  <span className="text-black font-semibold">{formData.area || '0'} m²</span>
                </div>
                <div className="flex items-center gap-2">
                  <Info className="w-4 h-4 text-gray-500" />
                  <span className="text-black font-semibold">
                    {formData.coordinates.latitude && formData.coordinates.longitude
                      ? `${parseFloat(formData.coordinates.latitude).toFixed(4)}, ${parseFloat(formData.coordinates.longitude).toFixed(4)}`
                      : 'No coordinates'
                    }
                  </span>
                </div>
              </div>

              {formData.legalDescription && (
                <div className="mt-4 p-3 bg-white/50 rounded-lg">
                  <p className="text-sm text-gray-700 line-clamp-3">{formData.legalDescription}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Help Section */}
        <div className="mt-8 bg-blue-50 rounded-xl p-6 border border-blue-200">
          <h3 className="text-lg font-semibold text-blue-900 mb-3">Need Help?</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <h4 className="font-medium text-blue-800 mb-2">Auto Land ID</h4>
              <p className="text-blue-700">
                Land IDs are automatically assigned based on existing tokens. You can manually override if needed, 
                but ensure the ID is unique.
              </p>
            </div>
            <div>
              <h4 className="font-medium text-blue-800 mb-2">Getting Coordinates</h4>
              <p className="text-blue-700">
                Use Google Maps, GPS devices, or survey documents to find accurate latitude and longitude coordinates for your land parcel.
              </p>
            </div>
            <div>
              <h4 className="font-medium text-blue-800 mb-2">Legal Description</h4>
              <p className="text-blue-700">
                Include property boundaries, easements, restrictions, and any legal rights associated with the land parcel.
              </p>
            </div>
            <div>
              <h4 className="font-medium text-blue-800 mb-2">Valuation</h4>
              <p className="text-blue-700">
                Set a fair market value based on recent appraisals, comparable sales, or professional assessments.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}