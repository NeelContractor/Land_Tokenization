'use client'

import { useState } from 'react'
import { useWallet } from '@solana/wallet-adapter-react'
import { PublicKey, LAMPORTS_PER_SOL } from '@solana/web3.js'
import BN from 'bn.js'
import { useLandTokenizationProgram, useLandRegistry, useLandTokenById } from './land-data-access'
import { WalletButton } from '../solana/solana-provider'
import { Input } from '../ui/input'
import { Button } from '../ui/button'
import { Textarea } from '../ui/textarea'
import { Label } from '../ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'

export type LandType =
  | { residential: {} /* eslint-disable-line @typescript-eslint/no-empty-object-type */ }
  | { commercial: {} /* eslint-disable-line @typescript-eslint/no-empty-object-type */ }
  | { industrial: {} /* eslint-disable-line @typescript-eslint/no-empty-object-type */ }
  | { agricultural: {} /* eslint-disable-line @typescript-eslint/no-empty-object-type */ }
  | { forest: {} /* eslint-disable-line @typescript-eslint/no-empty-object-type */ }
  | { water: {} /* eslint-disable-line @typescript-eslint/no-empty-object-type */ }
  | { other: {} /* eslint-disable-line @typescript-eslint/no-empty-object-type */ };

interface CoordinatePoint {
  lat: number
  lng: number
}

interface LandCoordinates {
  latitude: number
  longitude: number
  boundaryPoints: CoordinatePoint[]
}

export default function LandTokenization() {
  const { publicKey, connected } = useWallet()
  const {
    landTokenAccounts,
    initializeLandRegistryHandler,
    tokenizeLandHandler,
    transferLandHandler,
    updateValuationHandler,
    deactivateLandHandler
  } = useLandTokenizationProgram()

  const landRegistryQuery = useLandRegistry()
  
  // Form states
  const [activeTab, setActiveTab] = useState<'registry' | 'tokenize' | 'transfer' | 'manage' | 'view'>('view')
  
  // Initialize Registry Form
  const [initializingRegistry, setInitializingRegistry] = useState(false)
  
  // Tokenize Land Form
  const [tokenizeForm, setTokenizeForm] = useState({
    landId: '',
    latitude: '',
    longitude: '',
    boundaryPoints: [{ lat: 0, lng: 0 }],
    area: '',
    landType: 'residential' as keyof typeof landTypeOptions,
    legalDescription: '',
    valuation: '',
    metadataUri: '',
    tokenName: '',
    tokenSymbol: '',
    ownerAddress: ''
  })

  // Transfer Land Form
  const [transferForm, setTransferForm] = useState({
    landId: '',
    newOwnerAddress: ''
  })

  // Update Valuation Form
  const [valuationForm, setValuationForm] = useState({
    landId: '',
    newValuation: ''
  })

  // Deactivate Land Form
  const [deactivateForm, setDeactivateForm] = useState({
    landId: ''
  })

  // View Land Form
  const [viewLandId, setViewLandId] = useState('')
  const viewLandQuery = useLandTokenById(viewLandId ? new BN(viewLandId) : new BN(0))

  const landTypeOptions = {
    residential: 'Residential',
    commercial: 'Commercial', 
    industrial: 'Industrial',
    agricultural: 'Agricultural',
    forest: 'Forest',
    water: 'Water',
    other: 'Other'
  }

  const handleInitializeRegistry = async () => {
    if (!publicKey) return
    setInitializingRegistry(true)
    try {
      await initializeLandRegistryHandler.mutateAsync({
        authorityPubKey: publicKey
      })
    } catch (error) {
      console.error('Failed to initialize registry:', error)
    }
    setInitializingRegistry(false)
  }

  const handleTokenizeLand = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!publicKey) return

    try {
      const coordinates: LandCoordinates = {
        latitude: parseFloat(tokenizeForm.latitude),
        longitude: parseFloat(tokenizeForm.longitude),
        boundaryPoints: tokenizeForm.boundaryPoints.filter(p => p.lat !== 0 || p.lng !== 0)
      }

      const landType: LandType = { [tokenizeForm.landType]: {} } as LandType
      // const ownerPubKey = tokenizeForm.ownerAddress ? 
      //   new PublicKey(tokenizeForm.ownerAddress) : publicKey

      await tokenizeLandHandler.mutateAsync({
        landId: new BN(tokenizeForm.landId),
        coordinates,
        area: new BN(tokenizeForm.area),
        landType,
        legalDescription: tokenizeForm.legalDescription,
        valuation: new BN(parseFloat(tokenizeForm.valuation) * LAMPORTS_PER_SOL),
        metadataUri: tokenizeForm.metadataUri,
        tokenName: tokenizeForm.tokenName,
        tokenSymbol: tokenizeForm.tokenSymbol,
        ownerPubKey: publicKey,
      })

      // Reset form
      setTokenizeForm({
        landId: '',
        latitude: '',
        longitude: '',
        boundaryPoints: [{ lat: 0, lng: 0 }],
        area: '',
        landType: 'residential',
        legalDescription: '',
        valuation: '',
        metadataUri: '',
        tokenName: '',
        tokenSymbol: '',
        ownerAddress: ''
      })
    } catch (error) {
      console.error('Failed to tokenize land:', error)
    }
  }

  const handleTransferLand = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!publicKey) return

    try {
      await transferLandHandler.mutateAsync({
        landId: new BN(transferForm.landId),
        currentOwnerPubKey: publicKey,
        newOwnerPubKey: new PublicKey(transferForm.newOwnerAddress)
      })

      setTransferForm({ landId: '', newOwnerAddress: '' })
    } catch (error) {
      console.error('Failed to transfer land:', error)
    }
  }

  const handleUpdateValuation = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!publicKey) return

    try {
      await updateValuationHandler.mutateAsync({
        landId: new BN(valuationForm.landId),
        newValuation: new BN(parseFloat(valuationForm.newValuation) * LAMPORTS_PER_SOL),
        ownerPubKey: publicKey
      })

      setValuationForm({ landId: '', newValuation: '' })
    } catch (error) {
      console.error('Failed to update valuation:', error)
    }
  }

  const handleDeactivateLand = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!publicKey) return

    try {
      await deactivateLandHandler.mutateAsync({
        landId: new BN(deactivateForm.landId),
        ownerPubKey: publicKey
      })

      setDeactivateForm({ landId: '' })
    } catch (error) {
      console.error('Failed to deactivate land:', error)
    }
  }

  const addBoundaryPoint = () => {
    setTokenizeForm(prev => ({
      ...prev,
      boundaryPoints: [...prev.boundaryPoints, { lat: 0, lng: 0 }]
    }))
  }

  const updateBoundaryPoint = (index: number, field: 'lat' | 'lng', value: string) => {
    setTokenizeForm(prev => ({
      ...prev,
      boundaryPoints: prev.boundaryPoints.map((point, i) => 
        i === index ? { ...point, [field]: parseFloat(value) || 0 } : point
      )
    }))
  }

  const removeBoundaryPoint = (index: number) => {
    setTokenizeForm(prev => ({
      ...prev,
      boundaryPoints: prev.boundaryPoints.filter((_, i) => i !== index)
    }))
  }

  if (!connected) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-8">Land Tokenization Platform</h1>
          <p className="text-lg text-gray-600 mb-8">Connect your wallet to start tokenizing land assets</p>
          <WalletButton />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Land Tokenization Platform</h1>
              <p className="text-gray-600 mt-2">Tokenize and manage real estate on the blockchain</p>
            </div>
            <div className="text-right">
              <WalletButton />
              <p className="text-sm text-gray-500 mt-2">
                Connected: {publicKey?.toString().slice(0, 8)}...{publicKey?.toString().slice(-8)}
              </p>
            </div>
          </div>
        </div>

        {/* Registry Status */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4 text-black">Registry Status</h2>
          {landRegistryQuery.isLoading ? (
            <p className="text-gray-500">Loading registry status...</p>
          ) : landRegistryQuery.data ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <h3 className="font-semibold text-green-800">Status</h3>
                <p className="text-green-600">Registry Initialized</p>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <h3 className="font-semibold text-blue-800">Total Lands</h3>
                <p className="text-2xl font-bold text-blue-600">
                  {landRegistryQuery.data.totalLands.toString()}
                </p>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <h3 className="font-semibold text-purple-800">Authority</h3>
                <p className="text-sm text-purple-600">
                  {landRegistryQuery.data.authority.toString().slice(0, 8)}...
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center">
              <p className="text-red-600 mb-4">Registry not initialized</p>
              <Button
                onClick={handleInitializeRegistry}
                disabled={initializingRegistry}
                className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg disabled:opacity-50"
              >
                {initializingRegistry ? 'Initializing...' : 'Initialize Registry'}
              </Button>
            </div>
          )}
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-lg shadow-md mb-8">
          <div className="flex border-b">
            {[
              { key: 'view', label: 'View Land' },
              { key: 'tokenize', label: 'Tokenize Land' },
              { key: 'transfer', label: 'Transfer Land' },
              { key: 'manage', label: 'Manage Land' }
            ].map((tab) => (
              <Button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)} // eslint-disable-line @typescript-eslint/no-explicit-any
                className={`px-6 py-4 text-sm font-medium border-b-2 ${
                  activeTab === tab.key
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
              </Button>
            ))}
          </div>

          <div className="p-6">
            {activeTab === 'view' && (
              <div>
                <h2 className="text-xl font-semibold mb-4 text-black">View Land Token</h2>
                <div className="max-w-md">
                  <div className="mb-4">
                    <Label className="block text-sm font-medium text-gray-700 mb-2">
                      Land ID
                    </Label>
                    <Input
                      type="number"
                      value={viewLandId}
                      onChange={(e) => setViewLandId(e.target.value)}
                      className="w-full px-3 py-2 border text-black border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter land ID to view"
                    />
                  </div>
                </div>

                {viewLandId && viewLandQuery.data && (
                  <div className="mt-6 bg-gray-50 rounded-lg p-4">
                    <h3 className="font-semibold mb-4">Land Token Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p><strong>Land ID:</strong> {viewLandQuery.data.landId.toString()}</p>
                        <p><strong>Owner:</strong> {viewLandQuery.data.owner.toString().slice(0, 8)}...</p>
                        <p><strong>Area:</strong> {viewLandQuery.data.area.toString()} sq meters</p>
                        <p><strong>Status:</strong> {viewLandQuery.data.isActive ? 'Active' : 'Inactive'}</p>
                      </div>
                      <div>
                        <p><strong>Coordinates:</strong> {viewLandQuery.data.coordinates.latitude}, {viewLandQuery.data.coordinates.longitude}</p>
                        <p><strong>Valuation:</strong> {(viewLandQuery.data.valuation.toNumber() / LAMPORTS_PER_SOL).toFixed(2)} SOL</p>
                        <p><strong>Legal Description:</strong> {viewLandQuery.data.legalDescription}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'tokenize' && (
              <div>
                <h2 className="text-xl font-semibold mb-4 text-black">Tokenize New Land</h2>
                <form onSubmit={handleTokenizeLand} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="block text-sm font-medium text-gray-700 mb-2">
                        Land ID
                      </Label>
                      <Input
                        type="number"
                        required
                        value={tokenizeForm.landId}
                        onChange={(e) => setTokenizeForm(prev => ({ ...prev, landId: e.target.value }))}
                        className="w-full px-3 py-2 border text-black border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <Label className="block text-sm font-medium text-gray-700 mb-2">
                        Land Type
                      </Label>
                      {/* <select
                        value={tokenizeForm.landType}
                        onChange={(e) => setTokenizeForm(prev => ({ ...prev, landType: e.target.value as keyof typeof landTypeOptions }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        {Object.entries(landTypeOptions).map(([key, label]) => (
                          <option key={key} value={key}>{label}</option>
                        ))}
                      </select> */}
                      <Select
                        value={tokenizeForm.landType}
                        onValueChange={(val) =>
                          setTokenizeForm((prev) => ({
                            ...prev,
                            landType: val as keyof typeof landTypeOptions,
                          }))
                        }
                      >
                        <SelectTrigger className="w-full px-3 py-2">
                          <SelectValue placeholder="Select land type" />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(landTypeOptions).map(([key, label]) => (
                            <SelectItem key={key} value={key}>
                              {label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="block text-sm font-medium text-gray-700 mb-2">
                        Latitude
                      </Label>
                      <Input
                        type="number"
                        step="any"
                        required
                        value={tokenizeForm.latitude}
                        onChange={(e) => setTokenizeForm(prev => ({ ...prev, latitude: e.target.value }))}
                        className="w-full px-3 py-2 border text-black border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <Label className="block text-sm font-medium text-gray-700 mb-2">
                        Longitude
                      </Label>
                      <Input
                        type="number"
                        step="any"
                        required
                        value={tokenizeForm.longitude}
                        onChange={(e) => setTokenizeForm(prev => ({ ...prev, longitude: e.target.value }))}
                        className="w-full px-3 py-2 border text-black border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <Label className="block text-sm font-medium text-gray-700 mb-2">
                      Boundary Points
                    </Label>
                    {tokenizeForm.boundaryPoints.map((point, index) => (
                      <div key={index} className="flex items-center gap-2 mb-2">
                        <Input
                          type="number"
                          step="any"
                          placeholder="Latitude"
                          value={point.lat || ''}
                          onChange={(e) => updateBoundaryPoint(index, 'lat', e.target.value)}
                          className="flex-1 px-3 py-2 border text-black border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <Input
                          type="number"
                          step="any"
                          placeholder="Longitude"
                          value={point.lng || ''}
                          onChange={(e) => updateBoundaryPoint(index, 'lng', e.target.value)}
                          className="flex-1 px-3 py-2 border text-black border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <Button
                          type="button"
                          onClick={() => removeBoundaryPoint(index)}
                          className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                        >
                          Remove
                        </Button>
                      </div>
                    ))}
                    <Button
                      type="button"
                      onClick={addBoundaryPoint}
                      className="text-blue-500 hover:text-blue-600 text-sm"
                    >
                      + Add Boundary Point
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="block text-sm font-medium text-gray-700 mb-2">
                        Area (sq meters)
                      </Label>
                      <Input
                        type="number"
                        required
                        value={tokenizeForm.area}
                        onChange={(e) => setTokenizeForm(prev => ({ ...prev, area: e.target.value }))}
                        className="w-full px-3 py-2 border text-black border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <Label className="block text-sm font-medium text-gray-700 mb-2">
                        Valuation (SOL)
                      </Label>
                      <Input
                        type="number"
                        step="0.01"
                        required
                        value={tokenizeForm.valuation}
                        onChange={(e) => setTokenizeForm(prev => ({ ...prev, valuation: e.target.value }))}
                        className="w-full px-3 py-2 border text-black border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <Label className="block text-sm font-medium text-gray-700 mb-2">
                      Legal Description
                    </Label>
                    <Textarea
                      required
                      value={tokenizeForm.legalDescription}
                      onChange={(e) => setTokenizeForm(prev => ({ ...prev, legalDescription: e.target.value }))}
                      className="w-full px-3 py-2 border text-black border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      rows={3}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label className="block text-sm font-medium text-gray-700 mb-2">
                        Token Name
                      </Label>
                      <Input
                        type="text"
                        required
                        value={tokenizeForm.tokenName}
                        onChange={(e) => setTokenizeForm(prev => ({ ...prev, tokenName: e.target.value }))}
                        className="w-full px-3 py-2 border text-black border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <Label className="block text-sm font-medium text-gray-700 mb-2">
                        Token Symbol
                      </Label>
                      <Input
                        type="text"
                        required
                        value={tokenizeForm.tokenSymbol}
                        onChange={(e) => setTokenizeForm(prev => ({ ...prev, tokenSymbol: e.target.value }))}
                        className="w-full px-3 py-2 border text-black border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <Label className="block text-sm font-medium text-gray-700 mb-2">
                        Metadata URI
                      </Label>
                      <Input
                        type="url"
                        required
                        value={tokenizeForm.metadataUri}
                        onChange={(e) => setTokenizeForm(prev => ({ ...prev, metadataUri: e.target.value }))}
                        className="w-full px-3 py-2 border text-black border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <Label className="block text-sm font-medium text-gray-700 mb-2">
                      Owner Address (optional - defaults to your wallet)
                    </Label>
                    <Input
                      type="text"
                      value={tokenizeForm.ownerAddress}
                      onChange={(e) => setTokenizeForm(prev => ({ ...prev, ownerAddress: e.target.value }))}
                      className="w-full px-3 py-2 border text-black border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Leave empty to use your wallet address"
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={tokenizeLandHandler.isPending}
                    className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg disabled:opacity-50"
                  >
                    {tokenizeLandHandler.isPending ? 'Tokenizing...' : 'Tokenize Land'}
                  </Button>
                </form>
              </div>
            )}

            {activeTab === 'transfer' && (
              <div>
                <h2 className="text-xl font-semibold mb-4 text-black">Transfer Land Ownership</h2>
                <form onSubmit={handleTransferLand} className="space-y-4 max-w-md">
                  <div>
                    <Label className="block text-sm font-medium text-gray-700 mb-2">
                      Land ID
                    </Label>
                    <Input
                      type="number"
                      required
                      value={transferForm.landId}
                      onChange={(e) => setTransferForm(prev => ({ ...prev, landId: e.target.value }))}
                      className="w-full px-3 py-2 border text-black border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <Label className="block text-sm font-medium text-gray-700 mb-2">
                      New Owner Address
                    </Label>
                    <Input
                      type="text"
                      required
                      value={transferForm.newOwnerAddress}
                      onChange={(e) => setTransferForm(prev => ({ ...prev, newOwnerAddress: e.target.value }))}
                      className="w-full px-3 py-2 border text-black border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={transferLandHandler.isPending}
                    className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg disabled:opacity-50"
                  >
                    {transferLandHandler.isPending ? 'Transferring...' : 'Transfer Land'}
                  </Button>
                </form>
              </div>
            )}

            {activeTab === 'manage' && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-xl font-semibold mb-4 text-black">Update Land Valuation</h2>
                  <form onSubmit={handleUpdateValuation} className="space-y-4 max-w-md">
                    <div>
                      <Label className="block text-sm font-medium text-gray-700 mb-2">
                        Land ID
                      </Label>
                      <Input
                        type="number"
                        required
                        value={valuationForm.landId}
                        onChange={(e) => setValuationForm(prev => ({ ...prev, landId: e.target.value }))}
                        className="w-full px-3 py-2 border text-black border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <Label className="block text-sm font-medium text-gray-700 mb-2">
                        New Valuation (SOL)
                      </Label>
                      <Input
                        type="number"
                        step="0.01"
                        required
                        value={valuationForm.newValuation}
                        onChange={(e) => setValuationForm(prev => ({ ...prev, newValuation: e.target.value }))}
                        className="w-full px-3 py-2 border text-black border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <Button
                      type="submit"
                      disabled={updateValuationHandler.isPending}
                      className="bg-yellow-500 hover:bg-yellow-600 text-white px-6 py-2 rounded-lg disabled:opacity-50"
                    >
                      {updateValuationHandler.isPending ? 'Updating...' : 'Update Valuation'}
                    </Button>
                  </form>
                </div>

                <div>
                  <h2 className="text-xl font-semibold mb-4 text-black">Deactivate Land Token</h2>
                  <form onSubmit={handleDeactivateLand} className="space-y-4 max-w-md">
                    <div>
                      <Label className="block text-sm font-medium text-gray-700 mb-2">
                        Land ID
                      </Label>
                      <Input
                        type="number"
                        required
                        value={deactivateForm.landId}
                        onChange={(e) => setDeactivateForm(prev => ({ ...prev, landId: e.target.value }))}
                        className="w-full px-3 py-2 border text-black border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <Button
                      type="submit"
                      disabled={deactivateLandHandler.isPending}
                      className="bg-red-500 hover:bg-red-600 text-white px-6 py-2 rounded-lg disabled:opacity-50"
                    >
                      {deactivateLandHandler.isPending ? 'Deactivating...' : 'Deactivate Land'}
                    </Button>
                  </form>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* All Land Tokens */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4 text-black">All Land Tokens</h2>
          {landTokenAccounts.isLoading ? (
            <p className="text-gray-500">Loading land tokens...</p>
          ) : landTokenAccounts.data && landTokenAccounts.data.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {landTokenAccounts.data.map((landToken) => (
                <div key={landToken.publicKey.toString()} className="border border-gray-200 rounded-lg p-4">
                  <h3 className="font-semibold mb-2">Land #{landToken.account.landId.toString()}</h3>
                  <p className="text-sm text-gray-600 mb-1">
                    Owner: {landToken.account.owner.toString().slice(0, 8)}...
                  </p>
                  <p className="text-sm text-gray-600 mb-1">
                    Area: {landToken.account.area.toString()} sq meters
                  </p>
                  <p className="text-sm text-gray-600 mb-1">
                    Valuation: {(landToken.account.valuation.toNumber() / LAMPORTS_PER_SOL).toFixed(2)} SOL
                  </p>
                  <p className="text-sm text-gray-600 mb-1">
                    Coordinates: {landToken.account.coordinates.latitude}, {landToken.account.coordinates.longitude}
                  </p>
                  <p className="text-sm text-gray-600 mb-2">
                    Legal Description: {landToken.account.legalDescription.length > 50 
                      ? `${landToken.account.legalDescription.slice(0, 50)}...` 
                      : landToken.account.legalDescription}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      landToken.account.isActive 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {landToken.account.isActive ? 'Active' : 'Inactive'}
                    </span>
                    <span className="text-xs text-gray-500">
                      Created: {new Date(landToken.account.createdAt.toNumber() * 1000).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No land tokens found</p>
          )}
        </div>
      </div>
    </div>
  )
}