import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Upload, MapPin, Camera, Plane, TreePine, Users, Calendar, FileText, Loader2, X, ZoomIn, ZoomOut, RotateCcw } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useProjects } from "@/hooks/useProjects";
import { useToast } from "@/hooks/use-toast";
import Navigation from "@/components/Navigation";
import { Toaster } from "@/components/ui/toaster";

// State boundaries data
const stateBoundaries = {
  "West Bengal": { 
    center: [22.9868, 87.8550] as [number, number]
  },
  "Kerala": { 
    center: [10.8505, 76.2711] as [number, number]
  },
  "Tamil Nadu": { 
    center: [11.1271, 78.6569] as [number, number]
  },
  "Odisha": { 
    center: [20.9517, 85.0985] as [number, number]
  },
  "Gujarat": { 
    center: [22.2587, 71.1924] as [number, number]
  }
};

// India map bounds for coordinate conversion
const indiaBounds = {
  north: 37.6,    // Ladakh
  south: 6.8,     // Kanyakumari
  east: 97.4,     // Arunachal Pradesh
  west: 68.1      // Gujarat
};

const allowedFileTypes = [
  "image/jpeg", "image/png", "image/jpg", "image/webp", "image/gif",
  "application/vnd.google-earth.kml+xml", "application/vnd.google-earth.kmz", "application/gpx+xml"
];

const DataSubmission = () => {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [formData, setFormData] = useState({
    name: '',
    project_type: '',
    description: '',
    state: '',
    latitude: '',
    longitude: '',
    area: '',
    plantation_date: '',
    organization: '',
    participants: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<[number, number] | null>(null);
  const [mapImageLoaded, setMapImageLoaded] = useState(false);
  const { addProject } = useProjects();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mapImageRef = useRef<HTMLImageElement>(null);

  // Convert image coordinates to real latitude/longitude
  const imageToLatLng = (x: number, y: number): [number, number] => {
    const lat = indiaBounds.north - (y * (indiaBounds.north - indiaBounds.south));
    const lng = indiaBounds.west + (x * (indiaBounds.east - indiaBounds.west));
    return [lat, lng];
  };

  // Convert latitude/longitude to image coordinates
  const latLngToImage = (lat: number, lng: number): { x: number, y: number } => {
    const x = (lng - indiaBounds.west) / (indiaBounds.east - indiaBounds.west);
    const y = (indiaBounds.north - lat) / (indiaBounds.north - indiaBounds.south);
    return { x, y };
  };

  const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!mapImageRef.current) return;

    const rect = mapImageRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;

    // Only process clicks within the image bounds
    if (x >= 0 && x <= 1 && y >= 0 && y <= 1) {
      const [lat, lng] = imageToLatLng(x, y);
      setSelectedLocation([lat, lng]);
      handleInputChange('latitude', lat.toFixed(6));
      handleInputChange('longitude', lng.toFixed(6));
    }
  };

  // Update selected location when coordinates are manually entered
  const updateLocationFromCoords = () => {
    if (formData.latitude && formData.longitude) {
      const lat = parseFloat(formData.latitude);
      const lng = parseFloat(formData.longitude);
      
      if (!isNaN(lat) && !isNaN(lng)) {
        setSelectedLocation([lat, lng]);
      }
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const files = Array.from(event.target.files);
      const filtered = files.filter(f =>
        allowedFileTypes.includes(f.type) ||
        [".kml", ".kmz", ".gpx"].some(ext => f.name.toLowerCase().endsWith(ext))
      );
      if (filtered.length < files.length) {
        toast({
          title: "Invalid File Type",
          description: "Some files were not accepted due to unsupported format.",
          variant: "destructive",
        });
      }
      setSelectedFiles(filtered);
    }
  };

  const handleRemoveFile = (fileToRemove: File) => {
    setSelectedFiles(files => files.filter(f => f !== fileToRemove));
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Update location when coordinates change
    if ((field === 'latitude' || field === 'longitude') && formData.latitude && formData.longitude) {
      setTimeout(updateLocationFromCoords, 100);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.project_type || !formData.state) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    // Validate numeric fields
    if (
      (formData.latitude && (parseFloat(formData.latitude) < -90 || parseFloat(formData.latitude) > 90)) ||
      (formData.longitude && (parseFloat(formData.longitude) < -180 || parseFloat(formData.longitude) > 180)) ||
      (formData.area && parseFloat(formData.area) < 0) ||
      (formData.participants && parseInt(formData.participants) < 0)
    ) {
      toast({
        title: "Invalid Numeric Value",
        description: "Please enter valid values for latitude, longitude, area, and participants.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    const projectData = {
      name: formData.name,
      project_type: formData.project_type,
      description: formData.description || null,
      state: formData.state,
      latitude: formData.latitude ? parseFloat(formData.latitude) : null,
      longitude: formData.longitude ? parseFloat(formData.longitude) : null,
      area: formData.area ? parseFloat(formData.area) : null,
      plantation_date: formData.plantation_date || null,
      organization: formData.organization || null,
      participants: formData.participants ? parseInt(formData.participants) : null,
      storage_urls: selectedFiles.length > 0 ? selectedFiles.map(f => f.name) : null,
      data_hash: `hash_${Date.now()}`,
    };

    try {
      const result = await addProject(projectData);

      if (result.success) {
        // Reset form
        setFormData({
          name: '', project_type: '', description: '', state: '',
          latitude: '', longitude: '', area: '', plantation_date: '',
          organization: '', participants: ''
        });
        setSelectedFiles([]);
        setSelectedLocation(null);
        if (fileInputRef.current) fileInputRef.current.value = "";

        toast({
          title: "Submission Successful",
          description: "Your project data has been submitted for verification.",
          variant: "default",
        });
      } else {
        toast({
          title: "Submission Failed",
          description: result.error || "An error occurred while submitting the project.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Submission Error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Navigation />
      <div className="min-h-screen bg-background pt-20">
        <div className="container mx-auto px-4 sm:px-6 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-2">Field Data Submission</h1>
            <p className="text-base sm:text-lg text-muted-foreground">Submit restoration data for blockchain verification and carbon credit generation</p>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            {/* Main Form */}
            <div className="xl:col-span-2">
              <form onSubmit={handleSubmit}>
                <Card className="shadow-ocean">
                  <CardHeader className="bg-gradient-ocean text-white rounded-t-lg">
                    <CardTitle className="flex items-center space-x-2">
                      <TreePine className="w-6 h-6" />
                      <span>Restoration Project Data</span>
                    </CardTitle>
                    <CardDescription className="text-blue-100">
                      Complete all fields to ensure accurate MRV documentation
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-4 sm:p-6 space-y-6">
                    {/* Project Information */}
                    <div className="space-y-4">
                      <div className="flex items-center space-x-2 text-lg font-semibold text-foreground">
                        <FileText className="w-5 h-5 text-primary" />
                        <span>Project Information</span>
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="projectName">Project Name *</Label>
                          <Input 
                            id="projectName" 
                            placeholder="Enter project name" 
                            value={formData.name}
                            onChange={(e) => handleInputChange('name', e.target.value)}
                            required
                            disabled={isSubmitting}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="projectType">Project Type *</Label>
                          <Select 
                            value={formData.project_type} 
                            onValueChange={(value) => handleInputChange('project_type', value)} 
                            disabled={isSubmitting}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="mangrove">Mangrove Plantation</SelectItem>
                              <SelectItem value="seagrass">Seagrass Restoration</SelectItem>
                              <SelectItem value="saltmarsh">Salt Marsh Restoration</SelectItem>
                              <SelectItem value="coral">Coral Reef Protection</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="description">Project Description</Label>
                        <Textarea 
                          id="description" 
                          placeholder="Describe the restoration activities..." 
                          rows={3}
                          value={formData.description}
                          onChange={(e) => handleInputChange('description', e.target.value)}
                          disabled={isSubmitting}
                        />
                      </div>
                    </div>

                    {/* Location Data */}
                    <div className="space-y-4">
                      <div className="flex items-center space-x-2 text-lg font-semibold text-foreground">
                        <MapPin className="w-5 h-5 text-primary" />
                        <span>Location Data</span>
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="state">State *</Label>
                          <Select 
                            value={formData.state} 
                            onValueChange={(value) => handleInputChange('state', value)} 
                            disabled={isSubmitting}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select state" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="West Bengal">West Bengal</SelectItem>
                              <SelectItem value="Kerala">Kerala</SelectItem>
                              <SelectItem value="Tamil Nadu">Tamil Nadu</SelectItem>
                              <SelectItem value="Odisha">Odisha</SelectItem>
                              <SelectItem value="Gujarat">Gujarat</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="latitude">Latitude</Label>
                          <Input 
                            id="latitude" 
                            placeholder="e.g., 22.5726"
                            value={formData.latitude}
                            onChange={(e) => handleInputChange('latitude', e.target.value)}
                            type="number"
                            step="any"
                            min={-90}
                            max={90}
                            disabled={isSubmitting}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="longitude">Longitude</Label>
                          <Input 
                            id="longitude" 
                            placeholder="e.g., 88.3639"
                            value={formData.longitude}
                            onChange={(e) => handleInputChange('longitude', e.target.value)}
                            type="number"
                            step="any"
                            min={-180}
                            max={180}
                            disabled={isSubmitting}
                          />
                        </div>
                      </div>

                      {/* Interactive Map */}
                      <div className="space-y-2">
                        <Label>Select Location on India Map</Label>
                        <div 
                          className="w-full h-64 border border-border rounded-lg cursor-pointer bg-gray-100 relative overflow-hidden"
                          onClick={handleMapClick}
                        >
                          <img
                            ref={mapImageRef}
                            src="/india-physical-map.png" // Make sure to put your image in public folder
                            alt="India Map"
                            className={`w-full h-full object-contain ${mapImageLoaded ? 'opacity-100' : 'opacity-0'}`}
                            onLoad={() => setMapImageLoaded(true)}
                            onError={(e) => {
                              // Fallback to a simple SVG if image fails to load
                              e.currentTarget.style.display = 'none';
                              setMapImageLoaded(true);
                            }}
                          />
                          {!mapImageLoaded && (
                            <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                              Loading map...
                            </div>
                          )}
                          {selectedLocation && (
                            <div
                              className="absolute w-4 h-4 bg-red-600 border-2 border-white rounded-full transform -translate-x-2 -translate-y-2 shadow-lg animate-pulse"
                              style={{
                                left: `${latLngToImage(selectedLocation[0], selectedLocation[1]).x * 100}%`,
                                top: `${latLngToImage(selectedLocation[0], selectedLocation[1]).y * 100}%`
                              }}
                            />
                          )}
                          
                          {/* State labels overlay */}
                          <div className="absolute top-2 right-2 bg-white/90 rounded-lg p-2 text-xs">
                            <div className="font-semibold mb-1">States:</div>
                            <div className="space-y-1">
                              <div className="flex items-center">
                                <div className="w-3 h-3 bg-green-500 rounded-full mr-1"></div>
                                <span>Kerala</span>
                              </div>
                              <div className="flex items-center">
                                <div className="w-3 h-3 bg-green-500 rounded-full mr-1"></div>
                                <span>Tamil Nadu</span>
                              </div>
                              <div className="flex items-center">
                                <div className="w-3 h-3 bg-green-500 rounded-full mr-1"></div>
                                <span>Gujarat</span>
                              </div>
                              <div className="flex items-center">
                                <div className="w-3 h-3 bg-green-500 rounded-full mr-1"></div>
                                <span>Odisha</span>
                              </div>
                              <div className="flex items-center">
                                <div className="w-3 h-3 bg-green-500 rounded-full mr-1"></div>
                                <span>West Bengal</span>
                              </div>
                            </div>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Click on the map to select project location or enter coordinates manually
                        </p>
                        {selectedLocation && (
                          <p className="text-sm text-green-600">
                            Location selected: {selectedLocation[0].toFixed(6)}, {selectedLocation[1].toFixed(6)}
                          </p>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="area">Area (hectares)</Label>
                          <Input 
                            id="area" 
                            type="number" 
                            placeholder="Enter area in hectares"
                            value={formData.area}
                            onChange={(e) => handleInputChange('area', e.target.value)}
                            min={0}
                            step="0.01"
                            disabled={isSubmitting}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="plantationDate">Plantation Date</Label>
                          <Input 
                            id="plantationDate" 
                            type="date"
                            value={formData.plantation_date}
                            onChange={(e) => handleInputChange('plantation_date', e.target.value)}
                            disabled={isSubmitting}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Community Information */}
                    <div className="space-y-4">
                      <div className="flex items-center space-x-2 text-lg font-semibold text-foreground">
                        <Users className="w-5 h-5 text-primary" />
                        <span>Community Involvement</span>
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="organization">Organization/Panchayat</Label>
                          <Input 
                            id="organization" 
                            placeholder="Enter organization name"
                            value={formData.organization}
                            onChange={(e) => handleInputChange('organization', e.target.value)}
                            disabled={isSubmitting}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="participants">Number of Participants</Label>
                          <Input 
                            id="participants" 
                            type="number" 
                            placeholder="Enter participant count"
                            value={formData.participants}
                            onChange={(e) => handleInputChange('participants', e.target.value)}
                            min={0}
                            disabled={isSubmitting}
                          />
                        </div>
                      </div>
                    </div>

                    {/* File Upload */}
                    <div className="space-y-4">
                      <div className="flex items-center space-x-2 text-lg font-semibold text-foreground">
                        <Camera className="w-5 h-5 text-primary" />
                        <span>Supporting Evidence</span>
                      </div>
                      
                      <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
                        <Upload className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                        <Label
                          htmlFor="fileUpload"
                          className="cursor-pointer"
                          tabIndex={0}
                          role="button"
                        >
                          <span className="text-lg font-medium text-foreground">Upload photos and drone data</span>
                          <p className="text-sm text-muted-foreground mt-2">Drag and drop files or click to browse</p>
                          <Input
                            id="fileUpload"
                            type="file"
                            multiple
                            accept="image/*,.kml,.kmz,.gpx"
                            className="hidden"
                            onChange={handleFileUpload}
                            ref={fileInputRef}
                            disabled={isSubmitting}
                          />
                        </Label>
                      </div>

                      {selectedFiles.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-sm font-medium text-foreground">Selected Files:</p>
                          <div className="flex flex-wrap gap-2">
                            {selectedFiles.map((file, index) => (
                              <Badge key={`${file.name}-${file.size}-${index}`} variant="secondary" className="flex items-center gap-1">
                                {file.name}
                                <button
                                  type="button"
                                  aria-label="Remove file"
                                  className="ml-1 text-muted-foreground hover:text-destructive"
                                  onClick={() => handleRemoveFile(file)}
                                  disabled={isSubmitting}
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <Button 
                      className="w-full bg-gradient-ocean text-white shadow-ocean hover:bg-gradient-ocean/90" 
                      size="lg"
                      type="submit"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                          Submitting...
                        </>
                      ) : (
                        <>
                          <TreePine className="w-5 h-5 mr-2" />
                          Submit for Verification
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </form>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Data Requirements */}
              <Card className="shadow-coastal">
                <CardHeader className="bg-gradient-coastal text-white rounded-t-lg">
                  <CardTitle className="flex items-center space-x-2">
                    <Plane className="w-5 h-5" />
                    <span>Data Requirements</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 sm:p-6 space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-secondary rounded-full mt-2 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-foreground">GPS Coordinates</p>
                        <p className="text-sm text-muted-foreground">Precise location data for plantation sites</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-secondary rounded-full mt-2 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-foreground">Photographic Evidence</p>
                        <p className="text-sm text-muted-foreground">Before, during, and after restoration photos</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-secondary rounded-full mt-2 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-foreground">Drone Surveillance</p>
                        <p className="text-sm text-muted-foreground">Aerial imagery and mapping data</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-secondary rounded-full mt-2 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-foreground">Species Information</p>
                        <p className="text-sm text-muted-foreground">Details about planted species and density</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Verification Process */}
              <Card className="shadow-elevation">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2 text-foreground">
                    <Calendar className="w-5 h-5 text-primary" />
                    <span>Verification Timeline</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 sm:p-6">
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">1</div>
                      <div>
                        <p className="font-medium text-foreground">Data Submission</p>
                        <p className="text-sm text-muted-foreground">Upload complete project data</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-secondary text-secondary-foreground rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">2</div>
                      <div>
                        <p className="font-medium text-foreground">NCCR Review</p>
                        <p className="text-sm text-muted-foreground">5-7 days verification</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-accent text-accent-foreground rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">3</div>
                      <div>
                        <p className="font-medium text-foreground">Blockchain Recording</p>
                        <p className="text-sm text-muted-foreground">Immutable storage</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-muted text-muted-foreground rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">4</div>
                      <div>
                        <p className="font-medium text-foreground">Credit Generation</p>
                        <p className="text-sm text-muted-foreground">Tokenized carbon credits</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
      <Toaster />
    </>
  );
};

export default DataSubmission;