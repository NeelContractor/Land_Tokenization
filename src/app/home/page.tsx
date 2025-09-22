"use client"

import { useLandTokenizationProgram } from "@/components/land_tokenization/land-data-access";
import { WalletButton } from "@/components/solana/solana-provider"
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectItem, SelectContent, SelectValue, SelectTrigger } from "@/components/ui/select";
import { useWallet } from "@solana/wallet-adapter-react"
import { 
  Calendar, 
  Coins, 
  Filter, 
  Grid, 
  List, 
  MapPin, 
  Search, 
  User, 
  TrendingUp,
  Building,
  Sprout,
  Factory,
  Trees,
  Waves,
  Home,
  MoreHorizontal,
  Loader2
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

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

const formatArea = (area: number) => {
  if (area >= 1000000) {
    return `${(area / 1000000).toFixed(1)} km²`;
  } else if (area >= 1000) {
    return `${(area / 1000).toFixed(1)}k m²`;
  }
  return `${area} m²`;
};

// { key: 'residential', label: 'Residential', icon: Home, color: 'bg-blue-100 text-blue-800' },
//   { key: 'commercial', label: 'Commercial', icon: Building, color: 'bg-purple-100 text-purple-800' },
//   { key: 'industrial', label: 'Industrial', icon: Factory, color: 'bg-gray-100 text-gray-800' },
//   { key: 'agricultural', label: 'Agricultural', icon: Sprout, color: 'bg-green-100 text-green-800' },
//   { key: 'forest', label: 'Forest', icon: Trees, color: 'bg-emerald-100 text-emerald-800' },
//   { key: 'water', label: 'Water', icon: Waves, color: 'bg-cyan-100 text-cyan-800' },
//   { key: 'other', label: 'Other', icon: MoreHorizontal, color: 'bg-orange-100 text-orange-800' }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
const getLandTypeIcon = (landType: any) => {
  // Since landType is an object with one property, we need to check the key
  const typeKey = Object.keys(landType)[0];
  
  switch (typeKey) {
    case 'residential': return <Home className="w-6 h-6 text-blue-800" />;
    case 'commercial': return <Building className="w-6 h-6 text-purple-800" />;
    case 'industrial': return <Factory className="w-6 h-6 text-gray-800" />;
    case 'agricultural': return <Sprout className="w-6 h-6 text-green-800" />;
    case 'forest': return <Trees className="w-6 h-6 text-emerald-800" />;
    case 'water': return <Waves className="w-6 h-6 text-cyan-800" />;
    default: return <MapPin className="w-6 h-6 text-orange-800" />;
  }
};
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const getLandTypeColor = (landType: any) => {
  const typeKey = Object.keys(landType)[0];
  
  switch (typeKey) {
    case 'residential': return 'bg-blue-100 text-blue-800';
    case 'commercial': return 'bg-purple-100 text-purple-800';
    case 'industrial': return 'bg-gray-100 text-gray-800';
    case 'agricultural': return 'bg-green-100 text-green-800';
    case 'forest': return 'bg-emerald-100 text-emerald-800';
    case 'water': return 'bg-cyan-100 text-cyan-800';
    default: return 'bg-orange-100 text-orange-800';
  }
};
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const getLandTypeName = (landType: any) => {
  const typeKey = Object.keys(landType)[0];
  return typeKey.charAt(0).toUpperCase() + typeKey.slice(1);
};

export default function Page() {
  const { connected } = useWallet();
  const { landRegistryAccounts, landTokenAccounts } = useLandTokenizationProgram();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [viewMode, setViewMode] = useState('grid');
  const [sortBy, setSortBy] = useState('newest');

  const landTypes = ['All', 'Residential', 'Commercial', 'Industrial', 'Agricultural', 'Forest', 'Water', 'Other'];

  // Filter and sort logic
  const filteredLands = landTokenAccounts?.data?.filter(land => {
    const matchesSearch = land.account.legalDescription.toLowerCase().includes(searchTerm.toLowerCase());
    const landTypeName = getLandTypeName(land.account.landType);
    const matchesFilter = filterType === 'All' || landTypeName === filterType;
    return matchesSearch && matchesFilter && land.account.isActive;
  }).sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        return b.account.createdAt.toNumber() - a.account.createdAt.toNumber();
      case 'oldest':
        return a.account.createdAt.toNumber() - b.account.createdAt.toNumber();
      case 'price_high':
        return b.account.valuation.toNumber() - a.account.valuation.toNumber();
      case 'price_low':
        return a.account.valuation.toNumber() - b.account.valuation.toNumber();
      case 'area_large':
        return b.account.area.toNumber() - a.account.area.toNumber();
      case 'area_small':
        return a.account.area.toNumber() - b.account.area.toNumber();
      default:
        return 0;
    }
  }) || [];

  if (!connected) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-8">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center mx-auto mb-6">
              <MapPin className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">MetaAcres</h1>
            <p className="text-gray-600 mb-8">Connect your wallet to explore tokenized land assets and start building your real estate portfolio on Solana</p>
            <WalletButton />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">MetaAcres</h1>
                  <p className="text-xs text-gray-500">Land Marketplace</p>
                </div>
              </div>
              
              {/* Stats */}
              {landRegistryAccounts?.data && (
                <div className="hidden md:flex items-center space-x-6 ml-8 pl-8 border-l border-gray-200">
                  <div className="text-center">
                    <p className="text-sm font-semibold text-gray-900">{landTokenAccounts?.data?.length || 0}</p>
                    <p className="text-xs text-gray-500">Properties</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-semibold text-gray-900">
                      {formatSOL(landTokenAccounts?.data?.reduce((sum, land) => sum + land.account.valuation.toNumber(), 0) || 0)} SOL
                    </p>
                    <p className="text-xs text-gray-500">Total Value</p>
                  </div>
                </div>
              )}
            </div>
            <div className="flex items-center space-x-4">
              <WalletButton />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="mb-8">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-8 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold mb-2">Discover Tokenized Real Estate</h2>
                <p className="text-blue-100 mb-4">Invest in fractionalized land parcels with transparent ownership on Solana</p>
                <div className="flex items-center space-x-4 text-sm">
                  <div className="flex items-center space-x-1">
                    <TrendingUp className="w-4 h-4" />
                    <span>Growing Market</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <MapPin className="w-4 h-4" />
                    <span>Verified Properties</span>
                  </div>
                </div>
              </div>
              <div className="hidden md:block">
                <div className="w-24 h-24 bg-white/10 rounded-xl flex items-center justify-center">
                  <Building className="w-12 h-12 text-white/80" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
              {/* Search */}
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  type="text"
                  placeholder="Search land parcels..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 text-black rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                />
              </div>

              {/* Filters */}
              <div className="flex gap-3 items-center">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-gray-500" />
                  {/* <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="border border-gray-300 text-black rounded-lg px-3 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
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
                  className="border border-gray-300 text-black rounded-lg px-3 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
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

                <div className="flex border border-gray-300 rounded-lg overflow-hidden">
                  <Button
                    onClick={() => setViewMode('grid')}
                    className={`p-3 transition-colors ${viewMode === 'grid' 
                      ? 'bg-blue-500 text-white' 
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
                  >
                    <Grid className="w-4 h-4" />
                  </Button>
                  <Button
                    onClick={() => setViewMode('list')}
                    className={`p-3 transition-colors ${viewMode === 'list' 
                      ? 'bg-blue-500 text-white' 
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
                  >
                    <List className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Results Summary */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <p className="text-gray-600">
              Showing <span className="font-semibold">{filteredLands.length}</span> land parcel{filteredLands.length !== 1 ? 's' : ''}
              {filterType !== 'All' && <span> in <span className="font-semibold">{filterType}</span></span>}
            </p>
          </div>
        </div>

        {/* Loading State */}
        {landTokenAccounts.isLoading && (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <Loader2 className="w-8 h-8 text-blue-500 animate-spin mx-auto mb-4" />
              <p className="text-gray-500">Loading properties...</p>
            </div>
          </div>
        )}

        {/* Land Cards */}
        {!landTokenAccounts.isLoading && filteredLands.length === 0 ? (
          <div className="text-center py-12">
            <div className="bg-white rounded-xl p-8 shadow-sm">
              <div className="text-gray-400 mb-4">
                <MapPin className="w-16 h-16 mx-auto" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No land parcels found</h3>
              <p className="text-gray-500 mb-4">Try adjusting your search or filter criteria</p>
              {landTokenAccounts?.data?.length === 0 && (
                <p className="text-sm text-gray-400">No properties have been tokenized yet.</p>
              )}
            </div>
          </div>
        ) : (
          <div className={`${
            viewMode === 'grid' 
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' 
              : 'space-y-4'
          }`}>
            {filteredLands.map((land) => (
              <div
                key={land.account.landId.toNumber()}
                className={`bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden border border-gray-200 group ${
                  viewMode === 'list' ? 'flex' : ''
                }`}
              >
                {/* Land Image/Map Placeholder */}
                <div className={`${
                  viewMode === 'list' ? 'w-48 flex-shrink-0' : 'h-48 w-full'
                } bg-gradient-to-br from-green-100 via-blue-50 to-indigo-100 flex items-center justify-center relative overflow-hidden`}>
                  <div className="text-center z-10">
                    <div className="flex justify-center gap-4 text-black">
                      {getLandTypeIcon(land.account.landType)}
                    </div>
                    <p className="text-xs text-gray-600 font-medium mt-2">
                      {land.account.coordinates.latitude.toFixed(4)}, {land.account.coordinates.longitude.toFixed(4)}
                    </p>
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent" />
                  
                  {/* Status Badge */}
                  <div className="absolute top-3 left-3">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getLandTypeColor(land.account.landType)}`}>
                      {getLandTypeName(land.account.landType)}
                    </span>
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-6 flex-1">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-lg text-gray-900">
                          Land #{land.account.landId.toNumber()}
                        </h3>
                        <Link 
                          className="text-gray-400 hover:text-gray-600"
                          // https://www.google.com/maps/search/?api=1&query=47.5951518%2C-122.3316393
                          href={`https://www.google.com/maps/search/?api=1&query=${land.account.coordinates.latitude}%${land.account.coordinates.longitude}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </Link>
                      </div>
                      <p className="text-gray-600 text-sm line-clamp-2 mb-3">
                        {land.account.legalDescription}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-600">{formatArea(land.account.area.toNumber())}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-600">{formatDate(land.account.createdAt.toNumber())}</span>
                    </div>
                    <div className="flex items-center gap-2 col-span-2">
                      <User className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-600 truncate text-xs">
                        {land.account.owner.toBase58().slice(0, 8)}...{land.account.owner.toBase58().slice(-4)}
                      </span>
                    </div>
                  </div>

                  {/* Price */}
                  <div className="mb-4">
                    <div className="flex items-center gap-2">
                      <Coins className="w-5 h-5 text-amber-500" />
                      <span className="text-xl font-bold text-gray-900">{formatSOL(land.account.valuation.toNumber())} SOL</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      ~${(parseFloat(formatSOL(land.account.valuation.toNumber())) * 180).toFixed(0)} USD
                    </p>
                  </div>

                  {/* <div className="flex gap-2">
                    <Button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg transition-colors text-sm font-medium flex items-center justify-center gap-2 group">
                      <Eye className="w-4 h-4 group-hover:scale-110 transition-transform" />
                      View Details
                    </Button>
                    <Button className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2.5 rounded-lg transition-colors text-sm font-medium flex items-center justify-center gap-2">
                      <ShoppingCart className="w-4 h-4" />
                      Make Offer
                    </Button>
                  </div> */}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}


// // home
// "use client"

// import { useLandTokenizationProgram } from "@/components/land_tokenization/land-data-access";
// import { WalletButton } from "@/components/solana/solana-provider"
// import { useWallet } from "@solana/wallet-adapter-react"
// import { Calendar, Coins, Filter, Grid, List, MapPin, Search, User } from "lucide-react";
// import { useState } from "react";


// const formatSOL = (lamports: number) => {
//     return (lamports / 1000000000).toFixed(2);
//   };
  
//   const formatDate = (timestamp: number) => {
//     return new Date(timestamp * 1000).toLocaleDateString('en-US', {
//       year: 'numeric',
//       month: 'short',
//       day: 'numeric'
//     });
//   };

// export default function Page() {
//     const { connected, publicKey } = useWallet();
//     const { initializeLandRegistryHandler, landRegistryAccounts, landTokenAccounts } = useLandTokenizationProgram();
//     const [searchTerm, setSearchTerm] = useState('');
//     const [filterType, setFilterType] = useState('All');
//     const [viewMode, setViewMode] = useState('grid');
//     const [sortBy, setSortBy] = useState('newest');

//     // Filter and sort logic
//     // const filteredLands = mockLandTokens
//     //     .filter(land => {
//     //         const matchesSearch = land.legal_description.toLowerCase().includes(searchTerm.toLowerCase()) ||
//     //                             land.land_type.toLowerCase().includes(searchTerm.toLowerCase());
//     //         const matchesFilter = filterType === 'All' || land.land_type === filterType;
//     //         return matchesSearch && matchesFilter && land.is_active;
//     //     })
//     //     .sort((a, b) => {
//     //         switch (sortBy) {
//     //             case 'newest':
//     //             return b.created_at.toNumber() - a.created_at.toNumber();
//     //             case 'oldest':
//     //             return a.created_at.toNumber() - b.created_at.toNumber();
//     //             case 'price_high':
//     //             return b.valuation.toNumber() - a.valuation.toNumber();
//     //             case 'price_low':
//     //             return a.valuation.toNumber() - b.valuation.toNumber();
//     //             case 'area_large':
//     //             return b.area.toNumber() - a.area.toNumber();
//     //             case 'area_small':
//     //             return a.area.toNumber() - b.area.toNumber();
//     //             default:
//     //             return 0;
//     //         }
//     //     });

//     const landTypes = ['All', 'Residential', 'Commercial', 'Industrial', 'Agricultural', 'Forest', 'Water', 'Other'];

//     if (!connected) {
//         return (
//           <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
//             <div className="text-center">
//               <h1 className="text-4xl font-bold text-gray-900 mb-8">Land Tokenization Platform</h1>
//               <p className="text-lg text-gray-600 mb-8">Connect your wallet to start tokenizing land assets</p>
//               <WalletButton />
//             </div>
//           </div>
//         )
//     }

//     return <div>
//         <header className="bg-white shadow-sm border-b border-gray-200">
//             <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//                 <div className="flex justify-between items-center h-16">
//                     <div className="flex items-center space-x-4">
//                         <h1 className="text-2xl font-bold text-gray-900">MetaAcres</h1>
//                         <span className="text-sm text-gray-500">Land Marketplace</span>
//                     </div>
//                         <div className="flex items-center space-x-4">
//                         <WalletButton />
//                     </div>
//                 </div>
//             </div>
//         </header>

//         <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//         {/* Search and Filters */}
//         <div className="mb-8 space-y-4">
//             <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
//                 {/* Search */}
//                 <div className="relative flex-1 max-w-md">
//                     <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
//                     <input
//                         type="text"
//                         placeholder="Search land parcels..."
//                         value={searchTerm}
//                         onChange={(e) => setSearchTerm(e.target.value)}
//                         className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//                     />
//                 </div>

//                 {/* Filters */}
//                 <div className="flex gap-4 items-center">
//                     <div className="flex items-center gap-2">
//                         <Filter className="w-4 h-4 text-gray-500" />
//                         <select
//                             value={filterType}
//                             onChange={(e) => setFilterType(e.target.value)}
//                             className="border border-gray-300  rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//                         >
//                             {landTypes.map(type => (
//                                 <option key={type} value={type}>{type}</option>
//                             ))}
//                         </select>
//                     </div>

//                     <select
//                         value={sortBy}
//                         onChange={(e) => setSortBy(e.target.value)}
//                         className="border border-gray-300  rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//                     >
//                         <option value="newest">Newest First</option>
//                         <option value="oldest">Oldest First</option>
//                         <option value="price_high">Price: High to Low</option>
//                         <option value="price_low">Price: Low to High</option>
//                         <option value="area_large">Area: Largest First</option>
//                         <option value="area_small">Area: Smallest First</option>
//                     </select>

//                     <div className="flex border border-gray-300 rounded-lg">
//                         <button
//                             onClick={() => setViewMode('grid')}
//                             className={`p-2 ${viewMode === 'grid' ? 'bg-blue-100 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
//                         >
//                             <Grid className="w-4 h-4" />
//                         </button>
//                         <button
//                             onClick={() => setViewMode('list')}
//                             className={`p-2 ${viewMode === 'list' ? 'bg-blue-100 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
//                         >
//                             <List className="w-4 h-4" />
//                         </button>
//                     </div>
//                 </div>
//             </div>
//         </div>

//         {/* Results Summary */}
//         <div className="mb-6">
//             <p className="text-gray-600">
//                 Showing {landTokenAccounts?.data?.length} land parcel{landTokenAccounts?.data?.length !== 1 ? 's' : ''}
//                 {filterType !== 'All' && ` in ${filterType}`}
//             </p>
//         </div>

//         {/* Land Cards */}
//             {landTokenAccounts?.data?.length === 0 ? (
//                 <div className="text-center py-12">
//                     <div className="text-gray-500 mb-4">
//                     <MapPin className="w-16 h-16 mx-auto" />
//                     </div>
//                     <h3 className="text-lg font-medium text-gray-900 mb-2">No land parcels found</h3>
//                     <p className="text-gray-500">Try adjusting your search or filter criteria</p>
//                 </div>
//             ) : (
//                 <div className={`${
//                     viewMode === 'grid' 
//                     ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' 
//                     : 'space-y-6'
//                 }`}>
//                     {landTokenAccounts?.data?.map((land) => (
//                         <div
//                             key={land.account.landId.toNumber()}
//                             className={`bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden ${
//                                 viewMode === 'list' ? 'flex' : ''
//                             }`}
//                         >
//                             {/* Land Image/Map Placeholder */}
//                             <div className={`${
//                                 viewMode === 'list' ? 'w-48 flex-shrink-0' : 'h-48 w-full'
//                                 } bg-gradient-to-br from-green-100 to-blue-100 flex items-center justify-center`}>
//                                 <div className="text-center">
//                                     <MapPin className="w-12 h-12 text-green-600 mx-auto mb-2" />
//                                     <p className="text-sm text-gray-600 font-medium">
//                                         {land.account.coordinates.latitude.toFixed(4)}, {land.account.coordinates.longitude.toFixed(4)}
//                                     </p>
//                                 </div>
//                             </div>

//                             {/* Card Content */}
//                             <div className="p-6 flex-1">
//                                 <div className="flex justify-between items-start mb-4">
//                                 <div className="flex-1">
//                                     <div className="flex items-center gap-2 mb-2">
//                                         <h3 className="font-semibold text-lg text-gray-900">
//                                             Land #{land.account.landId.toNumber()}
//                                         </h3>
//                                         {/* <span className={`px-2 py-1 text-xs font-medium rounded-full ${getLandTypeColor(land.land_type)}`}> */}
//                                             {/* {land.account.landType} */}
//                                         {/* </span> */}
//                                     </div>
//                                     <p className="text-gray-600 text-sm line-clamp-2 mb-3">
//                                         {land.account.legalDescription}
//                                     </p>
//                                 </div>
//                                 </div>

//                                 <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
//                                     <div className="flex items-center gap-2">
//                                         <MapPin className="w-4 h-4 text-gray-400" />
//                                         <span className="text-gray-600">{(land.account.area.toNumber() / 1000).toFixed(1)}k m²</span>
//                                     </div>
//                                     <div className="flex items-center gap-2">
//                                         <Coins className="w-4 h-4 text-gray-400" />
//                                         <span className="text-gray-900 font-semibold">{formatSOL(land.account.valuation.toNumber())} SOL</span>
//                                     </div>
//                                     <div className="flex items-center gap-2">
//                                         <User className="w-4 h-4 text-gray-400" />
//                                         <span className="text-gray-600 truncate">{land.account.owner.toBase58().slice(0, 8)}...</span>
//                                     </div>
//                                     <div className="flex items-center gap-2">
//                                         <Calendar className="w-4 h-4 text-gray-400" />
//                                         <span className="text-gray-600">{formatDate(land.account.createdAt.toNumber())}</span>
//                                     </div>
//                                 </div>

//                                 <div className="flex gap-2">
//                                     <button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors text-sm font-medium">
//                                         View Details
//                                     </button>
//                                     <button className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg transition-colors text-sm font-medium">
//                                         Make Offer
//                                     </button>
//                                 </div>
//                             </div>
//                         </div>
//                     ))}
//                 </div>
//             )}
//         </main>
//     </div>
// }