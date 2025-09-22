"use client"
import React, { useState } from 'react';
import { MapPin, Calendar, User, Coins, Filter, Search, Grid, List } from 'lucide-react';

import { useLandTokenizationProgram } from "@/components/land_tokenization/land-data-access";
import { WalletButton } from "@/components/solana/solana-provider";
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

// Mock data to simulate the land tokens
// const mockLandTokens = [
//   {
//     land_id: { toNumber: () => 1 },
//     owner: { toBase58: () => 'ABC123...XYZ789' },
//     mint: { toBase58: () => 'DEF456...UVW012' },
//     coordinates: { 
//       latitude: 40.7128,
//       longitude: -74.0060,
//       boundary_points: [
//         { lat: 40.7128, lng: -74.0060 },
//         { lat: 40.7130, lng: -74.0058 },
//         { lat: 40.7130, lng: -74.0062 },
//         { lat: 40.7128, lng: -74.0064 }
//       ]
//     },
//     area: { toNumber: () => 5000 },
//     land_type: 'Residential',
//     legal_description: 'Prime residential lot in downtown Manhattan with excellent access to transportation and amenities.',
//     valuation: { toNumber: () => 2500000 },
//     is_active: true,
//     created_at: { toNumber: () => 1640995200 },
//     bump: 254
//   },
//   {
//     land_id: { toNumber: () => 2 },
//     owner: { toBase58: () => 'GHI789...MNO345' },
//     mint: { toBase58: () => 'PQR678...STU901' },
//     coordinates: { 
//       latitude: 34.0522,
//       longitude: -118.2437,
//       boundary_points: [
//         { lat: 34.0522, lng: -118.2437 },
//         { lat: 34.0524, lng: -118.2435 },
//         { lat: 34.0524, lng: -118.2439 },
//         { lat: 34.0522, lng: -118.2441 }
//       ]
//     },
//     area: { toNumber: () => 12000 },
//     land_type: 'Commercial',
//     legal_description: 'Commercial property in Los Angeles business district, perfect for retail or office development.',
//     valuation: { toNumber: () => 4200000 },
//     is_active: true,
//     created_at: { toNumber: () => 1641081600 },
//     bump: 253
//   },
//   {
//     land_id: { toNumber: () => 3 },
//     owner: { toBase58: () => 'VWX012...BCD567' },
//     mint: { toBase58: () => 'EFG234...HIJ890' },
//     coordinates: { 
//       latitude: 41.8781,
//       longitude: -87.6298,
//       boundary_points: [
//         { lat: 41.8781, lng: -87.6298 },
//         { lat: 41.8785, lng: -87.6295 },
//         { lat: 41.8785, lng: -87.6301 },
//         { lat: 41.8781, lng: -87.6304 }
//       ]
//     },
//     area: { toNumber: () => 25000 },
//     land_type: 'Industrial',
//     legal_description: 'Large industrial plot suitable for manufacturing and warehouse operations with rail access.',
//     valuation: { toNumber: () => 1800000 },
//     is_active: true,
//     created_at: { toNumber: () => 1641168000 },
//     bump: 252
//   },
//   {
//     land_id: { toNumber: () => 4 },
//     owner: { toBase58: () => 'KLM345...QRS678' },
//     mint: { toBase58: () => 'TUV901...YZA234' },
//     coordinates: { 
//       latitude: 39.7392,
//       longitude: -104.9903,
//       boundary_points: [
//         { lat: 39.7392, lng: -104.9903 },
//         { lat: 39.7400, lng: -104.9895 },
//         { lat: 39.7400, lng: -104.9911 },
//         { lat: 39.7392, lng: -104.9919 }
//       ]
//     },
//     area: { toNumber: () => 100000 },
//     land_type: 'Agricultural',
//     legal_description: 'Fertile agricultural land with irrigation systems and farming infrastructure in place.',
//     valuation: { toNumber: () => 850000 },
//     is_active: true,
//     created_at: { toNumber: () => 1641254400 },
//     bump: 251
//   },
//   {
//     land_id: { toNumber: () => 5 },
//     owner: { toBase58: () => 'NOP567...TUV890' },
//     mint: { toBase58: () => 'WXY123...CDE456' },
//     coordinates: { 
//       latitude: 47.6062,
//       longitude: -122.3321,
//       boundary_points: [
//         { lat: 47.6062, lng: -122.3321 },
//         { lat: 47.6065, lng: -122.3318 },
//         { lat: 47.6065, lng: -122.3324 },
//         { lat: 47.6062, lng: -122.3327 }
//       ]
//     },
//     area: { toNumber: () => 200000 },
//     land_type: 'Forest',
//     legal_description: 'Protected forest land with sustainable logging rights and conservation easements.',
//     valuation: { toNumber: () => 1200000 },
//     is_active: true,
//     created_at: { toNumber: () => 1641340800 },
//     bump: 250
//   }
// ];

const formatSOL = (lamports: number) => {
  return (lamports / 1000000000).toFixed(2);
};

const formatDate = (timestamp: number) => {
  return new Date(timestamp * 1000).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

// const getLandTypeColor = (type: LandType) => {
//   const colors = {
//     '{ residential: {} }': 'bg-blue-100 text-blue-800',
//     '{ commercial: {} }': 'bg-green-100 text-green-800',
//     '{ industrial: {} }': 'bg-orange-100 text-orange-800',
//     '{ agricultural: {} }': 'bg-yellow-100 text-yellow-800',
//     '{ forest: {} }': 'bg-emerald-100 text-emerald-800',
//     '{ water: {} }': 'bg-cyan-100 text-cyan-800',
//     '{ other: {} }': 'bg-gray-100 text-gray-800'
//   };
//   return colors[type] || colors['{ other: {} }'];
// };

export default function LandMarketplace() {
    // const { publicKey } = useWallet();
    const { landTokenAccounts } = useLandTokenizationProgram();
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('All');
    const [viewMode, setViewMode] = useState('grid');
    const [sortBy, setSortBy] = useState('newest');

    // Filter and sort logic
    // const filteredLands = mockLandTokens
    //     .filter(land => {
    //         const matchesSearch = land.legal_description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    //                             land.land_type.toLowerCase().includes(searchTerm.toLowerCase());
    //         const matchesFilter = filterType === 'All' || land.land_type === filterType;
    //         return matchesSearch && matchesFilter && land.is_active;
    //     })
    //     .sort((a, b) => {
    //         switch (sortBy) {
    //             case 'newest':
    //             return b.created_at.toNumber() - a.created_at.toNumber();
    //             case 'oldest':
    //             return a.created_at.toNumber() - b.created_at.toNumber();
    //             case 'price_high':
    //             return b.valuation.toNumber() - a.valuation.toNumber();
    //             case 'price_low':
    //             return a.valuation.toNumber() - b.valuation.toNumber();
    //             case 'area_large':
    //             return b.area.toNumber() - a.area.toNumber();
    //             case 'area_small':
    //             return a.area.toNumber() - b.area.toNumber();
    //             default:
    //             return 0;
    //         }
    //     });

    const landTypes = ['All', 'Residential', 'Commercial', 'Industrial', 'Agricultural', 'Forest', 'Water', 'Other'];

    return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-gray-900">MetaAcres</h1>
              <span className="text-sm text-gray-500">Land Marketplace</span>
            </div>
            <div className="flex items-center space-x-4">
              {/* <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors">
                Connect Wallet
              </button> */}
              <WalletButton />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Filters */}
        <div className="mb-8 space-y-4">
            <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
                {/* Search */}
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <Input
                        type="text"
                        placeholder="Search land parcels..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 text-black rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>

                {/* Filters */}
                <div className="flex gap-4 items-center">
                    <div className="flex items-center gap-2">
                        <Filter className="w-4 h-4 text-gray-500" />
                        {/* <select
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value)}
                            className="border border-gray-300 text-black rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            {landTypes.map(type => (
                                <option key={type} value={type}>{type}</option>
                            ))}
                        </select> */}
                        <Select
                          value={filterType}
                          onValueChange={(val) => setFilterType(val)}
                        >
                          <SelectTrigger className="w-[220px]">
                            <SelectValue placeholder="Filter Type" />
                          </SelectTrigger>
                          <SelectContent>
                            {landTypes.map((type) => (
                              <SelectItem key={type} value={type}>
                                {type}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                    </div>

                    {/* <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="border border-gray-300 text-black rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="newest">Newest First</option>
                        <option value="oldest">Oldest First</option>
                        <option value="price_high">Price: High to Low</option>
                        <option value="price_low">Price: Low to High</option>
                        <option value="area_large">Area: Largest First</option>
                        <option value="area_small">Area: Smallest First</option>
                    </select> */}

                    <Select
                      value={sortBy}
                      onValueChange={(val) => setSortBy(val)}
                    >
                      <SelectTrigger className="w-[220px]">
                        <SelectValue placeholder="Sort by" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="newest">Newest First</SelectItem>
                        <SelectItem value="oldest">Oldest First</SelectItem>
                        <SelectItem value="price_high">Price: High to Low</SelectItem>
                        <SelectItem value="price_low">Price: Low to High</SelectItem>
                        <SelectItem value="area_large">Area: Largest First</SelectItem>
                        <SelectItem value="area_small">Area: Smallest First</SelectItem>
                      </SelectContent>
                    </Select>

                    <div className="flex border border-gray-300 rounded-lg">
                        <Button
                            onClick={() => setViewMode('grid')}
                            className={`p-2 ${viewMode === 'grid' ? 'bg-blue-100 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            <Grid className="w-4 h-4" />
                        </Button>
                        <Button
                            onClick={() => setViewMode('list')}
                            className={`p-2 ${viewMode === 'list' ? 'bg-blue-100 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            <List className="w-4 h-4" />
                        </Button>
                    </div>
                </div>
            </div>
        </div>

        {/* Results Summary */}
        <div className="mb-6">
            <p className="text-gray-600">
                Showing {landTokenAccounts?.data?.length} land parcel{landTokenAccounts?.data?.length !== 1 ? 's' : ''}
                {filterType !== 'All' && ` in ${filterType}`}
            </p>
        </div>

        {/* Land Cards */}
        {landTokenAccounts?.data?.length === 0 ? (
            <div className="text-center py-12">
                <div className="text-gray-500 mb-4">
                <MapPin className="w-16 h-16 mx-auto" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No land parcels found</h3>
                <p className="text-gray-500">Try adjusting your search or filter criteria</p>
            </div>
        ) : (
            <div className={`${
                viewMode === 'grid' 
                ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' 
                : 'space-y-6'
            }`}>
                {landTokenAccounts?.data?.map((land) => (
                    <div
                        key={land.account.landId.toNumber()}
                        className={`bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden ${
                            viewMode === 'list' ? 'flex' : ''
                        }`}
                    >
                        {/* Land Image/Map Placeholder */}
                        <div className={`${
                            viewMode === 'list' ? 'w-48 flex-shrink-0' : 'h-48 w-full'
                            } bg-gradient-to-br from-green-100 to-blue-100 flex items-center justify-center`}>
                            <div className="text-center">
                                <MapPin className="w-12 h-12 text-green-600 mx-auto mb-2" />
                                <p className="text-sm text-gray-600 font-medium">
                                    {land.account.coordinates.latitude.toFixed(4)}, {land.account.coordinates.longitude.toFixed(4)}
                                </p>
                            </div>
                        </div>

                        {/* Card Content */}
                        <div className="p-6 flex-1">
                            <div className="flex justify-between items-start mb-4">
                              <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-2">
                                      <h3 className="font-semibold text-lg text-gray-900">
                                        Land #{land.account.landId.toNumber()}
                                      </h3>
                                      {/* <span className={`px-2 py-1 text-xs font-medium rounded-full ${getLandTypeColor(land.land_type)}`}> */}
                                          {/* {land.account.landType} */}
                                      {/* </span> */}
                                  </div>
                                  <p className="text-gray-600 text-sm line-clamp-2 mb-3">
                                    {land.account.legalDescription}
                                  </p>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                                <div className="flex items-center gap-2">
                                    <MapPin className="w-4 h-4 text-gray-400" />
                                    <span className="text-gray-600">{(land.account.area.toNumber() / 1000).toFixed(1)}k m²</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Coins className="w-4 h-4 text-gray-400" />
                                    <span className="text-gray-900 font-semibold">{formatSOL(land.account.valuation.toNumber())} SOL</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <User className="w-4 h-4 text-gray-400" />
                                    <span className="text-gray-600 truncate">{land.account.owner.toBase58().slice(0, 8)}...</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Calendar className="w-4 h-4 text-gray-400" />
                                    <span className="text-gray-600">{formatDate(land.account.createdAt.toNumber())}</span>
                                </div>
                            </div>

                            <div className="flex gap-2">
                                <Button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors text-sm font-medium">
                                    View Details
                                </Button>
                                <Button className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg transition-colors text-sm font-medium">
                                    Make Offer
                                </Button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        )}
      </main>
    </div>
  );
}