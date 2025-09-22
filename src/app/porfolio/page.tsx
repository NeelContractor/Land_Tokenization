"use client"

import { useLandTokenizationProgram } from "@/components/land_tokenization/land-data-access";
import { WalletButton } from "@/components/solana/solana-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useWallet } from "@solana/wallet-adapter-react";
import { 
  Calendar, 
  Coins, 
  MapPin, 
  TrendingUp,
  Building,
  Sprout,
  Factory,
  Trees,
  Waves,
  Home,
  PieChart,
  BarChart3,
  Eye,
  Plus,
  Wallet,
  Activity,
  DollarSign,
  ArrowUpRight,
  Loader2,
  ShoppingCart,
  Settings,
  Filter,
  Search,
  Grid,
  List,
  MoreHorizontal
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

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

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const getLandTypeIcon = (landType: any) => {
  const typeKey = Object.keys(landType)[0];
  
  switch (typeKey) {
    case 'residential': return <Home className="w-4 h-4" />;
    case 'commercial': return <Building className="w-4 h-4" />;
    case 'industrial': return <Factory className="w-4 h-4" />;
    case 'agricultural': return <Sprout className="w-4 h-4" />;
    case 'forest': return <Trees className="w-4 h-4" />;
    case 'water': return <Waves className="w-4 h-4" />;
    default: return <MapPin className="w-4 h-4" />;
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

export default function Portfolio() {
  const { publicKey, connected } = useWallet();
  const { landTokenAccounts } = useLandTokenizationProgram();
  const router = useRouter();
  const [viewMode, setViewMode] = useState('grid');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  // Filter lands owned by current wallet
  const ownedLands = useMemo(() => {
    if (!publicKey || !landTokenAccounts.data) return [];
    return landTokenAccounts.data.filter(land => 
      land.account.owner.equals(publicKey) && land.account.isActive
    );
  }, [publicKey, landTokenAccounts.data]);

  // Filter and sort owned lands
  const filteredOwnedLands = useMemo(() => {
    return ownedLands.filter(land => {
      const matchesSearch = land.account.legalDescription.toLowerCase().includes(searchTerm.toLowerCase());
      const landTypeName = getLandTypeName(land.account.landType);
      const matchesFilter = filterType === 'All' || landTypeName === filterType;
      return matchesSearch && matchesFilter;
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
    });
  }, [ownedLands, searchTerm, filterType, sortBy]);

  // Calculate portfolio stats
  const portfolioStats = useMemo(() => {
    const totalValue = ownedLands.reduce((sum, land) => sum + land.account.valuation.toNumber(), 0);
    const totalArea = ownedLands.reduce((sum, land) => sum + land.account.area.toNumber(), 0);
    
    // Calculate type distribution
    const typeDistribution: Record<string, number> = {};
    ownedLands.forEach(land => {
      const typeName = getLandTypeName(land.account.landType);
      typeDistribution[typeName] = (typeDistribution[typeName] || 0) + 1;
    });

    return {
      totalValue,
      totalArea,
      propertyCount: ownedLands.length,
      typeDistribution,
      avgValue: ownedLands.length > 0 ? totalValue / ownedLands.length : 0
    };
  }, [ownedLands]);

  const landTypes = ['All', 'Residential', 'Commercial', 'Industrial', 'Agricultural', 'Forest', 'Water', 'Other'];

  if (!connected) {
    return (
      <div className="min-h-screen w-full bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-8">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-blue-600 rounded-xl flex items-center justify-center mx-auto mb-6">
              <Wallet className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Your Portfolio</h1>
            <p className="text-gray-600 mb-8">Connect your wallet to view your tokenized land assets</p>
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
                  <Wallet className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">My Portfolio</h1>
                  <p className="text-xs text-gray-500">Land Assets Overview</p>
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
        {/* Portfolio Summary */}
        <div className="mb-8">
          <div className="bg-gradient-to-r from-green-600 to-blue-700 rounded-2xl p-8 text-white">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold mb-2">Portfolio Overview</h2>
                <p className="text-green-100">Your tokenized land investments</p>
              </div>
              <div className="hidden md:block">
                <div className="w-16 h-16 bg-white/10 rounded-xl flex items-center justify-center">
                  <PieChart className="w-8 h-8 text-white/80" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white/10 rounded-xl p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Building className="w-5 h-5 text-white/80" />
                  <span className="text-sm text-white/80">Properties</span>
                </div>
                <p className="text-2xl font-bold">{portfolioStats.propertyCount}</p>
              </div>

              <div className="bg-white/10 rounded-xl p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <DollarSign className="w-5 h-5 text-white/80" />
                  <span className="text-sm text-white/80">Total Value</span>
                </div>
                <p className="text-2xl font-bold">{formatSOL(portfolioStats.totalValue)} SOL</p>
                <p className="text-xs text-white/60 mt-1">
                  ~${(parseFloat(formatSOL(portfolioStats.totalValue)) * 180).toFixed(0)} USD
                </p>
              </div>

              <div className="bg-white/10 rounded-xl p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <MapPin className="w-5 h-5 text-white/80" />
                  <span className="text-sm text-white/80">Total Area</span>
                </div>
                <p className="text-2xl font-bold">{formatArea(portfolioStats.totalArea)}</p>
              </div>

              <div className="bg-white/10 rounded-xl p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <BarChart3 className="w-5 h-5 text-white/80" />
                  <span className="text-sm text-white/80">Avg. Value</span>
                </div>
                <p className="text-2xl font-bold">{formatSOL(portfolioStats.avgValue)} SOL</p>
              </div>
            </div>
          </div>
        </div>

        {/* Portfolio Analytics */}
        {ownedLands.length > 0 && (
          <div className="mb-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Property Type Distribution */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Property Types</h3>
              <div className="space-y-3">
                {Object.entries(portfolioStats.typeDistribution).map(([type, count]) => (
                  <div key={type} className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className={`w-3 h-3 rounded-full ${getLandTypeColor({ [type.toLowerCase()]: {} }).replace('text-', 'bg-').split(' ')[0]}`} />
                      <span className="text-sm text-gray-600">{type}</span>
                    </div>
                    <span className="text-sm font-medium text-gray-900">{count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Stats */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Stats</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="w-4 h-4 text-green-500" />
                    <span className="text-sm text-gray-600">Portfolio Growth</span>
                  </div>
                  <span className="text-sm font-medium text-green-600">+5.2%</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Activity className="w-4 h-4 text-blue-500" />
                    <span className="text-sm text-gray-600">Active Properties</span>
                  </div>
                  <span className="text-sm font-medium text-gray-900">{ownedLands.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Wallet className="w-4 h-4 text-purple-500" />
                    <span className="text-sm text-gray-600">Wallet</span>
                  </div>
                  <span className="text-sm font-medium text-green-600">Connected</span>
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
              <div className="space-y-3">
                {ownedLands.slice(0, 3).map((land) => (
                  <div key={land.account.landId.toNumber()} className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                      <Plus className="w-4 h-4 text-green-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        Land #{land.account.landId.toNumber()}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatDate(land.account.createdAt.toNumber())}
                      </p>
                    </div>
                  </div>
                ))}
                {ownedLands.length === 0 && (
                  <p className="text-sm text-gray-500">No recent activity</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Search and Filters - Only show when user has properties */}
        {ownedLands.length > 0 && (
          <div className="mb-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
                {/* Search */}
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <Input
                    type="text"
                    placeholder="Search your properties..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  />
                </div>

                {/* Filters */}
                <div className="flex gap-3 items-center">
                  <div className="flex items-center gap-2">
                    <Filter className="w-4 h-4 text-gray-500" />
                    {/* <select
                      value={filterType}
                      onChange={(e) => setFilterType(e.target.value)}
                      className="border border-gray-300 rounded-lg px-3 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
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
                    className="border border-gray-300 rounded-lg px-3 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  >
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                    <option value="price_high">Value: High to Low</option>
                    <option value="price_low">Value: Low to High</option>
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
        )}

        {/* Properties Section Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">My Properties</h3>
              {filteredOwnedLands.length > 0 && (
                <p className="text-sm text-gray-600">
                  Showing {filteredOwnedLands.length} of {ownedLands.length} properties
                </p>
              )}
            </div>
            {ownedLands.length > 0 && (
              <Button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors text-sm font-medium flex items-center gap-2">
                <Plus className="w-4 h-4" />
                Add Property
              </Button>
            )}
          </div>
        </div>

        {/* Loading State */}
        {landTokenAccounts.isLoading && (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <Loader2 className="w-8 h-8 text-blue-500 animate-spin mx-auto mb-4" />
              <p className="text-gray-500">Loading your portfolio...</p>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!landTokenAccounts.isLoading && ownedLands.length === 0 && (
          <div className="text-center py-12">
            <div className="bg-white rounded-xl p-8 shadow-sm">
              <div className="text-gray-400 mb-4">
                <Building className="w-16 h-16 mx-auto" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No properties in your portfolio</h3>
              <p className="text-gray-500 mb-6">Start building your real estate portfolio by purchasing tokenized land assets</p>
              <Button 
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors font-medium flex items-center gap-2 mx-auto"
                onClick={() => {
                    router.push("/home")
                }}
                >
                <ShoppingCart className="w-4 h-4" />
                Browse Marketplace
              </Button>
            </div>
          </div>
        )}

        {/* Properties Grid/List */}
        {!landTokenAccounts.isLoading && filteredOwnedLands.length > 0 && (
          <div className={`${
            viewMode === 'grid' 
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' 
              : 'space-y-4'
          }`}>
            {filteredOwnedLands.map((land) => (
              <div
                key={land.account.landId.toNumber()}
                className={`bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden border border-gray-200 group ${
                  viewMode === 'list' ? 'flex' : ''
                }`}
              >
                {/* Property Image/Map */}
                <div className={`${
                  viewMode === 'list' ? 'w-48 flex-shrink-0' : 'h-48 w-full'
                } bg-gradient-to-br from-green-100 via-blue-50 to-indigo-100 flex items-center justify-center relative overflow-hidden`}>
                  <div className="text-center z-10">
                    {getLandTypeIcon(land.account.landType)}
                    <p className="text-xs text-gray-600 font-medium mt-2">
                      {land.account.coordinates.latitude.toFixed(4)}, {land.account.coordinates.longitude.toFixed(4)}
                    </p>
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent" />
                  
                  {/* Land Type Badge */}
                  <div className="absolute top-3 left-3">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getLandTypeColor(land.account.landType)}`}>
                      {getLandTypeName(land.account.landType)}
                    </span>
                  </div>

                  {/* Owner Badge */}
                  <div className="absolute top-3 right-3">
                    <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
                      Owned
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
                        <Button className="text-gray-400 hover:text-gray-600">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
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
                  </div>

                  {/* Current Value with Performance Indicator */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Coins className="w-5 h-5 text-amber-500" />
                        <span className="text-xl font-bold text-gray-900">{formatSOL(land.account.valuation.toNumber())} SOL</span>
                      </div>
                      <div className="flex items-center gap-1 text-green-600">
                        <ArrowUpRight className="w-4 h-4" />
                        <span className="text-sm font-medium">+2.5%</span>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      ~${(parseFloat(formatSOL(land.account.valuation.toNumber())) * 180).toFixed(0)} USD
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <Button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2.5 rounded-lg transition-colors text-sm font-medium flex items-center justify-center gap-2">
                      <Eye className="w-4 h-4" />
                      Details
                    </Button>
                    <Button className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2.5 rounded-lg transition-colors text-sm font-medium flex items-center justify-center gap-2">
                      <Settings className="w-4 h-4" />
                      Manage
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Performance Section */}
        {ownedLands.length > 0 && (
          <div className="mt-12">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Portfolio Performance</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <TrendingUp className="w-8 h-8 text-green-600" />
                  </div>
                  <p className="text-2xl font-bold text-gray-900 mb-1">+5.2%</p>
                  <p className="text-sm text-gray-600">Total Return</p>
                  <p className="text-xs text-gray-500 mt-1">Last 30 days</p>
                </div>

                <div className="text-center">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <BarChart3 className="w-8 h-8 text-blue-600" />
                  </div>
                  <p className="text-2xl font-bold text-gray-900 mb-1">{formatSOL(portfolioStats.avgValue)} SOL</p>
                  <p className="text-sm text-gray-600">Average Property Value</p>
                  <p className="text-xs text-gray-500 mt-1">Portfolio average</p>
                </div>

                <div className="text-center">
                  <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <PieChart className="w-8 h-8 text-purple-600" />
                  </div>
                  <p className="text-2xl font-bold text-gray-900 mb-1">{Object.keys(portfolioStats.typeDistribution).length}</p>
                  <p className="text-sm text-gray-600">Property Types</p>
                  <p className="text-xs text-gray-500 mt-1">Diversification</p>
                </div>
              </div>

              {/* Portfolio Health Indicators */}
              <div className="mt-8 pt-6 border-t border-gray-200">
                <h4 className="text-md font-semibold text-gray-900 mb-4">Portfolio Health</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-sm text-gray-700">Diversification Score</span>
                    </div>
                    <span className="text-sm font-medium text-green-700">
                      {Object.keys(portfolioStats.typeDistribution).length > 2 ? 'Excellent' : 'Good'}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <span className="text-sm text-gray-700">Active Properties</span>
                    </div>
                    <span className="text-sm font-medium text-blue-700">
                      {portfolioStats.propertyCount} / {portfolioStats.propertyCount}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Quick Actions Panel */}
        {ownedLands.length > 0 && (
          <div className="mt-8">
            <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl p-6 border border-gray-200">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h4>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Button className="flex flex-col items-center p-4 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow border border-gray-200">
                  <Plus className="w-6 h-6 text-blue-600 mb-2" />
                  <span className="text-sm font-medium text-gray-900">Add Property</span>
                  <span className="text-xs text-gray-500">Tokenize new land</span>
                </Button>
                
                <Button className="flex flex-col items-center p-4 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow border border-gray-200">
                  <BarChart3 className="w-6 h-6 text-green-600 mb-2" />
                  <span className="text-sm font-medium text-gray-900">View Analytics</span>
                  <span className="text-xs text-gray-500">Detailed insights</span>
                </Button>
                
                <Button className="flex flex-col items-center p-4 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow border border-gray-200">
                  <ShoppingCart className="w-6 h-6 text-purple-600 mb-2" />
                  <span className="text-sm font-medium text-gray-900">Browse Market</span>
                  <span className="text-xs text-gray-500">Find opportunities</span>
                </Button>
                
                <Button className="flex flex-col items-center p-4 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow border border-gray-200">
                  <Settings className="w-6 h-6 text-gray-600 mb-2" />
                  <span className="text-sm font-medium text-gray-900">Settings</span>
                  <span className="text-xs text-gray-500">Manage account</span>
                </Button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

// "use client"
// import { useLandTokenizationProgram } from "@/components/land_tokenization/land-data-access";
// import { WalletButton } from "@/components/solana/solana-provider";
// import { useWallet } from "@solana/wallet-adapter-react";
// import { Calendar, Coins, MapPin, User } from "lucide-react";

// const formatSOL = (lamports: number) => {
//     return (lamports / 1000000000).toFixed(2);
// };
  
// const formatDate = (timestamp: number) => {
//     return new Date(timestamp * 1000).toLocaleDateString('en-US', {
//         year: 'numeric',
//         month: 'short',
//         day: 'numeric'
//     });
// };

// export default function Porfolio() {
//     const { publicKey, connected } = useWallet();
//     const { landTokenAccounts } = useLandTokenizationProgram();

//     if (!connected) {
//         return (
//             <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
//                 <div className="text-center">
//                     <h1 className="text-4xl font-bold text-gray-900 mb-8">Land Tokenization Platform</h1>
//                     <p className="text-lg text-gray-600 mb-8">Connect your wallet to start tokenizing land assets</p>
//                     <WalletButton />
//                 </div>
//             </div>
//         )
//     }

//     return <div>
//         <div className="flex justify-center font-bold text-2xl border-b">
//             <h1>Porfolio</h1>
//             <div>
//                 <WalletButton />
//             </div>
//         </div>
//         <div>
//             {landTokenAccounts?.data?.length === 0 ? (
//                 <div className="text-center py-12">
//                     <div className="text-gray-500 mb-4">
//                     <MapPin className="w-16 h-16 mx-auto" />
//                     </div>
//                     <h3 className="text-lg font-medium mb-2">No land parcels found</h3>
//                     <p className="text-gray-500">Try adjusting your search or filter criteria</p>
//                 </div>
//             ) : (
//                 <div className={`${
//                     'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' 
//                     // viewMode === 'grid' 
//                     // ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' 
//                     // : 'space-y-6'
//                 }`}>
//                     {landTokenAccounts?.data?.map((land) => (
//                         <div
//                             key={land.account.landId.toNumber()}
//                             className={`bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden`}
//                             // className={`bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden ${
//                             //     viewMode === 'list' ? 'flex' : ''
//                             // }`}
//                         >
//                             {/* Land Image/Map Placeholder */}
//                             <div className={`${
//                                 'h-48 w-full'
//                                 // viewMode === 'list' ? 'w-48 flex-shrink-0' : 'h-48 w-full'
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
//         </div>
//     </div>
// }