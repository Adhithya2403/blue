import { Button } from "@/components/ui/button";
import { ArrowRight, Waves, TreePine, Shield, Database, Users } from "lucide-react";
import { Link } from "react-router-dom";
import heroImage from "@/assets/hero-coastal-restoration.jpg";

const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image */}
      <div 
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: `url(${heroImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      >
        <div className="absolute inset-0 bg-gradient-hero/80" />
      </div>

      {/* Content */}
      <div className="relative z-10 container mx-auto px-6 text-center">
        <div className="max-w-4xl mx-auto animate-fade-in-up">
          <div className="flex justify-center mb-6">
            <div className="flex items-center space-x-4 bg-white/10 backdrop-blur-sm rounded-full px-6 py-3">
              <Waves className="w-6 h-6 text-blue-200 animate-ocean-wave" />
              <span className="text-white/90 font-medium">Blockchain-Powered</span>
              <TreePine className="w-6 h-6 text-green-200 animate-ocean-wave" style={{animationDelay: '1s'}} />
              <span className="text-white/90 font-medium">Blue Carbon Registry</span>
              <Shield className="w-6 h-6 text-blue-200 animate-ocean-wave" style={{animationDelay: '2s'}} />
            </div>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
            Restoring India's
            <span className="block bg-gradient-to-r from-blue-200 to-green-200 bg-clip-text text-transparent">
              Coastal Ecosystems
            </span>
          </h1>

          <p className="text-xl md:text-2xl text-blue-100 mb-8 leading-relaxed max-w-3xl mx-auto">
            A transparent, verifiable MRV system for blue carbon restoration. 
            Track mangrove plantations, generate tokenized carbon credits, and 
            build a sustainable coastal future through blockchain technology.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6">
            <Button 
              size="lg" 
              className="bg-accent hover:bg-accent/90 text-white px-8 py-6 text-lg shadow-coastal"
              asChild
            >
              <Link to="/dashboard" className="flex items-center space-x-2">
                <span>Explore Dashboard</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
            </Button>

            <Button 
              size="lg" 
              variant="outline" 
              className="bg-white/10 backdrop-blur-sm border-white/20 text-white hover:bg-white/20 px-8 py-6 text-lg"
              asChild
            >
              <Link to="/submit">Submit Field Data</Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
            <div className="text-center">
              <div className="w-16 h-16 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-4">
                <Database className="w-8 h-8 text-blue-200" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Immutable Records</h3>
              <p className="text-blue-100">Blockchain-secured restoration data that ensures transparency and prevents tampering</p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-green-200" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Tokenized Credits</h3>
              <p className="text-blue-100">Smart contracts automatically generate verified carbon credits from restoration activities</p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-blue-200" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Community Driven</h3>
              <p className="text-blue-100">NGOs, coastal communities, and panchayats collaborate in restoration efforts</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;