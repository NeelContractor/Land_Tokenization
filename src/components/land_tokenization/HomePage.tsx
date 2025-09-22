"use client"
import { useState, useEffect } from "react";
import { LandPlot, ArrowRight, TrendingUp, Shield, Globe, Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "../ui/button";

interface FeatureCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  isActive: boolean;
  onClick: () => void;
}

const FeatureCard: React.FC<FeatureCardProps> = ({ title, description, icon, isActive, onClick }) => (
  <div 
    className={`bg-white rounded-lg p-6 cursor-pointer transition-all duration-300 hover:shadow-lg hover:scale-105 ${
      isActive ? 'ring-2 ring-green-700 shadow-lg scale-105' : ''
    }`}
    onClick={onClick}
  >
    <div className="flex items-center gap-3 mb-3">
      <div className={`p-2 rounded-md ${isActive ? 'bg-green-700 text-white' : 'bg-gray-100 text-gray-600'} transition-colors`}>
        {icon}
      </div>
      <h1 className="text-xl font-semibold">{title}</h1>
    </div>
    {/* {isActive && (
      <p className="text-gray-600 text-sm mt-3 animate-fadeIn">
        {description}
      </p>
    )} */}
    {isActive === true ? (
      <p className="text-gray-600 text-sm mt-3 animate-fadeIn">
        {description}
      </p>
    ) : (
        <p className="blur-sm text-gray-600 text-sm mt-3 animate-fadeOut">
            {description}
        </p> 
    )}
  </div>
);

interface StatCardProps {
  label: string;
  value: string;
  trend: string;
}

const StatCard: React.FC<StatCardProps> = ({ label, value, trend }) => (
  <div className="text-center">
    <div className="text-4xl font-bold text-green-700 mb-2">{value}</div>
    <div className="text-gray-600 text-sm mb-1">{label}</div>
    <div className="text-green-600 text-xs font-medium">{trend}</div>
  </div>
);

export default function HomePage() {
  const [activeFeature, setActiveFeature] = useState(0);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();

  const features = [
    {
      title: "TokenizeLand",
      description: "Transform any real estate property into digital tokens on the Solana blockchain. Set custom token supply and pricing.",
      icon: <LandPlot className="w-5 h-5" />
    },
    {
      title: "TransferLand",
      description: "Instantly transfer ownership of tokenized land to other users with zero paperwork and minimal transaction fees.",
      icon: <ArrowRight className="w-5 h-5" />
    },
    {
      title: "UpdateValuation",
      description: "Keep your property values current with real-time market data and automated valuation updates.",
      icon: <TrendingUp className="w-5 h-5" />
    },
    {
      title: "DeactivateLand",
      description: "Safely remove properties from the marketplace while preserving ownership records and transaction history.",
      icon: <Shield className="w-5 h-5" />
    }
  ];

  useEffect(() => {
    setMounted(true);
    const interval = setInterval(() => {
      setActiveFeature((prev) => (prev + 1) % features.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [features.length]);

  if (!mounted) return null;

  return (
    <div className="bg-[#d9d9d9] text-black min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center p-6">
        <div className="flex gap-3 items-center">
          <div className="bg-black rounded-md p-2 hover:bg-gray-800 transition-colors">
            <LandPlot className="text-white w-6 h-6" />
          </div>
          <h1 className="text-3xl font-medium">MetaAcres</h1>
        </div>
        
        {/* Navigation */}
        <nav className="hidden md:flex gap-8 text-sm font-medium">
          <a href="#features" className="hover:text-green-700 transition-colors">Features</a>
          <a href="#stats" className="hover:text-green-700 transition-colors">Statistics</a>
          <a href="#about" className="hover:text-green-700 transition-colors">About</a>
        </nav>
      </div>

      {/* Hero Section */}
      <div className="max-w-6xl mx-auto px-6 py-16">
        <h1 className="text-center text-6xl md:text-8xl lg:text-9xl font-light leading-tight mb-8">
          making land investment{" "}
          <span className="text-green-700 font-medium">borderless</span>,{" "}
          <span className="text-green-700 font-medium">simple</span>, and{" "}
          <span className="text-green-700 font-medium">accessible</span>.
        </h1>

        <div className="flex justify-center py-12">
          <Button 
            className="group bg-[#1d1d1d] text-[#e5e4e0] px-12 py-8 rounded-xl text-base uppercase tracking-wide hover:bg-black transition-all duration-300 flex items-center gap-3 hover:gap-4"
            onClick={() => {
              router.push("/home")
            }}
          >
            Start Investing
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>

        <div className="max-w-4xl mx-auto">
          <p className="text-center text-xl font-medium leading-relaxed text-gray-700">
            Transform real estate into digital assets. Buy, sell, and trade tokenized land 
            with lightning-fast transactions and minimal fees on the Solana blockchain.
          </p>
        </div>
      </div>

      {/* Stats Section */}
      <div id="stats" className="bg-white/50 backdrop-blur-sm py-16">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <StatCard label="Properties Tokenized" value="1,247" trend="+18% this month" />
            <StatCard label="Total Value Locked" value="$8.4M" trend="+24% this week" />
            <StatCard label="Active Investors" value="3,892" trend="+156 new users" />
            <StatCard label="Countries" value="47" trend="Global reach" />
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div id="features" className="max-w-6xl mx-auto px-6 py-16">
        <h2 className="text-center text-4xl font-medium mb-4 text-gray-800">
          Core Features
        </h2>
        <p className="text-center text-gray-600 mb-12 text-lg">
          Everything you need to tokenize and manage land investments
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <FeatureCard
              key={index}
              title={feature.title}
              description={feature.description}
              icon={feature.icon}
              isActive={activeFeature === index}
              onClick={() => setActiveFeature(index)}
            />
          ))}
        </div>
      </div>

      {/* Benefits Section */}
      <div className="bg-white/30 py-16">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="w-8 h-8 text-green-700" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Lightning Fast</h3>
              <p className="text-gray-600">Built on Solana for sub-second transactions and ultra-low fees.</p>
            </div>
            
            <div className="text-center">
              <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Globe className="w-8 h-8 text-green-700" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Global Access</h3>
              <p className="text-gray-600">Invest in land anywhere in the world, 24/7 with no restrictions.</p>
            </div>
            
            <div className="text-center">
              <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-green-700" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Secure & Transparent</h3>
              <p className="text-gray-600">Every transaction recorded on-chain with full transparency.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Section */}
      <div id="about" className="bg-[#1d1d1d] text-[#e5e4e0]">
        <div className="max-w-6xl mx-auto">
          <div className="px-10 py-16">
            <div className="flex items-start gap-6 mb-8">
              <div className="text-6xl">🏘️</div>
              <h1 className="text-6xl md:text-7xl lg:text-8xl font-light leading-tight">
                Experience the future of real estate with{" "}
                <span className="text-green-400">blockchain-powered</span> land tokenization
              </h1>
            </div>
            
            {/* <div className="grid grid-cols-1 md:grid-cols-3 gap-8 py-12">
              <div>
                <h3 className="text-xl font-semibold mb-4 text-green-400">Get Started</h3>
                <ul className="space-y-2 text-gray-300">
                  <li>Create Account</li>
                  <li>Connect Wallet</li>
                  <li>Browse Properties</li>
                  <li>Start Investing</li>
                </ul>
              </div>
              
              <div>
                <h3 className="text-xl font-semibold mb-4 text-green-400">Resources</h3>
                <ul className="space-y-2 text-gray-300">
                  <li>Documentation</li>
                  <li>API Reference</li>
                  <li>Community Forum</li>
                  <li>Support Center</li>
                </ul>
              </div>
              
              <div>
                <h3 className="text-xl font-semibold mb-4 text-green-400">Connect</h3>
                <ul className="space-y-2 text-gray-300">
                  <li>Discord</li>
                  <li>Twitter</li>
                  <li>Telegram</li>
                  <li>LinkedIn</li>
                </ul>
              </div>
            </div> */}
          </div>
          
          <div className="border-t border-gray-700 px-10 py-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <p className="text-gray-400">© 2025 MetaAcres. All rights reserved.</p>
              <div className="flex gap-6 text-sm text-gray-400">
                <a href="#" className="hover:text-green-400 transition-colors">Privacy Policy</a>
                <a href="#" className="hover:text-green-400 transition-colors">Terms of Service</a>
                <a href="#" className="hover:text-green-400 transition-colors">Contact</a>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}