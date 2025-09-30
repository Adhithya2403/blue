import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Shield, TrendingUp, Award, Coins, ExternalLink, Calendar, MapPin, Loader2 } from "lucide-react";
import { useCredits } from "@/hooks/useCredits";
import { useProjects } from "@/hooks/useProjects";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import Navigation from "@/components/Navigation";
import { Toaster } from "@/components/ui/toaster";

const CarbonCredits = () => {
  const { credits, loading } = useCredits();
  const { projects } = useProjects();
  const [isTrading, setIsTrading] = useState(false);
  const { toast } = useToast();

  // Process real credits data
  const creditPortfolio = credits.map((credit, index) => {
    const project = projects.find(p => p.id === credit.project_id);
    return {
      id: credit.id,
      project: project?.name || `Project ${index + 1}`,
      location: project?.state || 'Unknown',
      credits: credit.credits_amount || 0,
      price: 50 + Math.floor(Math.random() * 10), // Mock pricing
      status: credit.minted_to ? 'Active' : 'Pending',
      vintage: credit.vintage || '2024',
      verificationDate: credit.created_at ? new Date(credit.created_at).toLocaleDateString() : 'Pending'
    };
  });

  // Mock portfolio for fallback
  const mockPortfolio = [
    {
      id: "BCR-001",
      project: "Sundarbans Mangrove Restoration",
      location: "West Bengal",
      credits: 2340,
      price: 50,
      status: "Active",
      vintage: "2024",
      verificationDate: "2024-03-15"
    },
    {
      id: "BCR-002", 
      project: "Kerala Backwater Conservation",
      location: "Kerala",
      credits: 1890,
      price: 52,
      status: "Traded",
      vintage: "2024",
      verificationDate: "2024-02-28"
    },
    {
      id: "BCR-003",
      project: "Tamil Nadu Coastal Plantation", 
      location: "Tamil Nadu",
      credits: 0,
      price: 0,
      status: "Pending",
      vintage: "2024",
      verificationDate: "Pending"
    }
  ];

  // Use real data if available, otherwise use mock data
  const displayPortfolio = creditPortfolio.length > 0 ? creditPortfolio : mockPortfolio;

  const totalValue = displayPortfolio.reduce((sum, item) => sum + (item.credits * item.price), 0);
  const activeCredits = displayPortfolio.filter(item => item.status === "Active").reduce((sum, item) => sum + item.credits, 0);

  const handleTrade = async (action: 'buy' | 'sell' | 'transfer') => {
    setIsTrading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    toast({
      title: "Transaction Submitted",
      description: `Your ${action} order has been submitted to the blockchain`,
    });
    
    setIsTrading(false);
  };

  return (
    <>
      <Navigation />
      <div className="min-h-screen bg-background pt-20">
        <div className="container mx-auto px-4 sm:px-6 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-2">Carbon Credit Portfolio</h1>
            <p className="text-base sm:text-lg text-muted-foreground">Manage tokenized carbon credits from blue carbon restoration projects</p>
          </div>

          {/* Portfolio Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
            <Card className="bg-card shadow-md">
              <CardContent className="p-6 text-center">
                <Award className="w-8 h-8 text-primary mx-auto mb-2" />
                <div className="text-3xl font-bold text-foreground">{activeCredits}</div>
                <div className="text-sm text-muted-foreground">Active Credits (tCO₂)</div>
              </CardContent>
            </Card>

            <Card className="bg-card shadow-md">
              <CardContent className="p-6 text-center">
                <Coins className="w-8 h-8 text-secondary mx-auto mb-2" />
                <div className="text-3xl font-bold text-foreground">₹{totalValue.toLocaleString()}</div>
                <div className="text-sm text-muted-foreground">Portfolio Value</div>
              </CardContent>
            </Card>

            <Card className="bg-card shadow-md">
              <CardContent className="p-6 text-center">
                <TrendingUp className="w-8 h-8 text-accent mx-auto mb-2" />
                <div className="text-3xl font-bold text-foreground">₹51</div>
                <div className="text-sm text-muted-foreground">Avg. Price/tCO₂</div>
              </CardContent>
            </Card>

            <Card className="bg-card shadow-md">
              <CardContent className="p-6 text-center">
                <Shield className="w-8 h-8 text-primary mx-auto mb-2" />
                <div className="text-3xl font-bold text-foreground">{displayPortfolio.length}</div>
                <div className="text-sm text-muted-foreground">Projects</div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 sm:gap-8">
            {/* Credit Listings */}
            <div className="xl:col-span-2">
              <Card className="shadow-md">
                <CardHeader className="bg-primary text-primary-foreground rounded-t-lg">
                  <CardTitle className="flex items-center space-x-2">
                    <Shield className="w-6 h-6" />
                    <span>Carbon Credit Registry</span>
                  </CardTitle>
                  <CardDescription className="text-primary-foreground/80">
                    Verified credits from blockchain-secured restoration projects
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  {loading ? (
                    <div className="flex justify-center p-8">
                      <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    </div>
                  ) : displayPortfolio.length > 0 ? (
                    displayPortfolio.map((credit) => (
                      <div key={credit.id} className="border rounded-lg p-6 bg-muted/30">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-4 space-y-2 sm:space-y-0">
                          <div className="flex-1">
                            <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-2 mb-2">
                              <h4 className="text-lg font-semibold text-foreground">{credit.project}</h4>
                              <Badge 
                                variant={credit.status === 'Active' ? 'default' : credit.status === 'Traded' ? 'secondary' : 'outline'}
                                className={`w-fit ${credit.status === 'Active' ? 'bg-primary' : credit.status === 'Traded' ? 'bg-secondary' : ''}`}
                              >
                                {credit.status}
                              </Badge>
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-center text-sm text-muted-foreground space-y-1 sm:space-y-0 sm:space-x-4">
                              <span className="flex items-center space-x-1">
                                <span>ID: {credit.id}</span>
                              </span>
                              <span className="flex items-center space-x-1">
                                <MapPin className="w-4 h-4" />
                                <span>{credit.location}</span>
                              </span>
                              <span className="flex items-center space-x-1">
                                <Calendar className="w-4 h-4" />
                                <span>Vintage: {credit.vintage}</span>
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-2xl font-bold text-foreground">{credit.credits}</div>
                            <div className="text-sm text-muted-foreground">tCO₂ Credits</div>
                            {credit.price > 0 && (
                              <div className="text-lg font-semibold text-secondary mt-1">
                                ₹{credit.price}/tCO₂
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between space-y-2 sm:space-y-0">
                          <div className="text-sm text-muted-foreground">
                            Verified: {credit.verificationDate}
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {credit.status === 'Active' && (
                              <>
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  onClick={() => handleTrade('transfer')}
                                  disabled={isTrading}
                                >
                                  {isTrading ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : null}
                                  Transfer
                                </Button>
                                <Button 
                                  size="sm" 
                                  className="bg-primary text-primary-foreground"
                                  onClick={() => handleTrade('sell')}
                                  disabled={isTrading}
                                >
                                  Trade Credits
                                </Button>
                              </>
                            )}
                            {credit.status === 'Pending' && (
                              <Button size="sm" variant="outline" disabled>
                                Awaiting Verification
                              </Button>
                            )}
                            <Button size="sm" variant="ghost">
                              <ExternalLink className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center p-8 text-muted-foreground">
                      <Shield className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No carbon credits found. Complete verified projects to earn credits.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Trading Panel */}
            <div className="space-y-6">
              <Card className="shadow-md">
                <CardHeader className="bg-primary text-primary-foreground rounded-t-lg">
                  <CardTitle className="flex items-center space-x-2">
                    <TrendingUp className="w-5 h-5" />
                    <span>Market Insights</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-foreground">₹52.30</div>
                    <div className="text-sm text-muted-foreground mb-1">Current Market Price</div>
                    <Badge variant="secondary" className="bg-secondary text-secondary-foreground">
                      +4.2% (24h)
                    </Badge>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">24h High</span>
                      <span className="font-medium text-foreground">₹53.10</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">24h Low</span>
                      <span className="font-medium text-foreground">₹49.80</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Volume</span>
                      <span className="font-medium text-foreground">12,450 tCO₂</span>
                    </div>
                  </div>

                  <div className="space-y-3 pt-4 border-t">
                    <Button 
                      className="w-full bg-primary text-primary-foreground"
                      onClick={() => handleTrade('buy')}
                      disabled={isTrading}
                    >
                      {isTrading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                      Buy Credits
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => handleTrade('sell')}
                      disabled={isTrading}
                    >
                      Sell Credits
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-md">
                <CardHeader>
                  <CardTitle className="text-foreground">Credit Standards</CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-primary rounded-full" />
                    <span className="text-sm text-foreground">Verified Carbon Standard (VCS)</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-secondary rounded-full" />
                    <span className="text-sm text-foreground">Blue Carbon Methodology</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-accent rounded-full" />
                    <span className="text-sm text-foreground">NCCR Verification</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-primary rounded-full" />
                    <span className="text-sm text-foreground">Blockchain Immutable</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

{/* Mobile Footer Navigation */}
<footer className="fixed bottom-0 left-0 w-full bg-white border-t shadow-md md:hidden z-50">
  <nav className="flex justify-between">
    <a href="/" className="flex flex-col items-center py-2 text-gray-600 hover:text-blue-600">
      <svg className="w-6 h-6 mb-1" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l9-9 9 9v9a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-9z"/>
      </svg>
      <span className="text-xs">Home</span>
    </a>
    <a href="/dashboard" className="flex flex-col items-center py-2 text-gray-600 hover:text-blue-600">
      <svg className="w-6 h-6 mb-1" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h7v7H3V3z M14 3h7v7h-7V3z M3 14h7v7H3v-7z M14 14h7v7h-7v-7z"/>
      </svg>
      <span className="text-xs">Dashboard</span>
    </a>
    <a href="/submit" className="flex flex-col items-center py-2 text-gray-600 hover:text-blue-600">
      <svg className="w-6 h-6 mb-1" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4"/>
      </svg>
      <span className="text-xs">Submit</span>
    </a>
    <a href="/credits" className="flex flex-col items-center py-2 text-gray-600 hover:text-blue-600">
      <svg className="w-6 h-6 mb-1" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-3.31 0-6 1.79-6 4s2.69 4 6 4 6-1.79 6-4-2.69-4-6-4z"/>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v4m0 8v4"/>
      </svg>
      <span className="text-xs">Credits</span>
    </a>
    <a href="/admin" className="flex flex-col items-center py-2 text-gray-600 hover:text-blue-600">
      <svg className="w-6 h-6 mb-1" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4z"/>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 20v-2a4 4 0 0 1 8 0v2"/>
      </svg>
      <span className="text-xs">Admin</span>
    </a>
  </nav>
</footer>


      <Toaster />
    </>
  );
};

export default CarbonCredits;