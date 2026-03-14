import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { Eye, Zap, Palette, Settings, Activity, BarChart3, Shield } from "lucide-react";
import { getLoginUrl } from "@/const";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [brightness, setBrightness] = useState(50);
  const [contrast, setContrast] = useState(0);
  const [zoom, setZoom] = useState(100);
  const [colorFilter, setColorFilter] = useState("none");

  // Query hooks
  const visionQuery = trpc.vision.getDefaultProfile.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const accessibilityQuery = trpc.accessibility.getSettings.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const metricsQuery = trpc.monitoring.getMetrics.useQuery();

  // Mutation hooks
  const adjustBrightnessMutation = trpc.vision.adjustBrightness.useMutation();
  const adjustContrastMutation = trpc.vision.adjustContrast.useMutation();
  const setZoomMutation = trpc.vision.setZoom.useMutation();
  const applyColorFilterMutation = trpc.vision.applyColorFilter.useMutation();
  const updateAccessibilityMutation = trpc.accessibility.updateSettings.useMutation();

  const handleBrightnessChange = (value: number[]) => {
    const newValue = value[0];
    setBrightness(newValue);
    adjustBrightnessMutation.mutate({ brightness: newValue });
  };

  const handleContrastChange = (value: number[]) => {
    const newValue = value[0];
    setContrast(newValue);
    adjustContrastMutation.mutate({ contrast: newValue });
  };

  const handleZoomChange = (value: number[]) => {
    const newValue = value[0];
    setZoom(newValue);
    setZoomMutation.mutate({ zoom: newValue });
  };

  const handleColorFilterChange = (filter: string) => {
    setColorFilter(filter);
    applyColorFilterMutation.mutate({ colorFilter: filter });
  };

  const handleAccessibilityToggle = (setting: string, value: boolean) => {
    const updates: Record<string, boolean> = {};
    updates[setting] = value;
    updateAccessibilityMutation.mutate(updates as any);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center px-4">
        <Card className="w-full max-w-md border-emerald-500/20 bg-slate-800/50 backdrop-blur">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <Eye className="w-12 h-12 text-emerald-400" />
            </div>
            <CardTitle className="text-2xl text-emerald-400">Vision Enhancement Platform</CardTitle>
            <CardDescription className="text-slate-300 mt-2">
              Adaptive vision technology for enhanced clarity and accessibility
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
              onClick={() => {
                window.location.href = getLoginUrl();
              }}
            >
              Sign In to Continue
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-emerald-400 mb-2">Vision Enhancement Dashboard</h1>
          <p className="text-slate-300">Personalized visual adjustments for optimal clarity and accessibility</p>
        </div>

        {/* Main Tabs */}
        <Tabs defaultValue="adjustments" className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-8 bg-slate-800/50 border border-emerald-500/20">
            <TabsTrigger value="adjustments" className="text-emerald-400">
              <Zap className="w-4 h-4 mr-2" />
              Adjustments
            </TabsTrigger>
            <TabsTrigger value="filters" className="text-emerald-400">
              <Palette className="w-4 h-4 mr-2" />
              Filters
            </TabsTrigger>
            <TabsTrigger value="accessibility" className="text-emerald-400">
              <Shield className="w-4 h-4 mr-2" />
              Accessibility
            </TabsTrigger>
            <TabsTrigger value="monitoring" className="text-emerald-400">
              <BarChart3 className="w-4 h-4 mr-2" />
              Monitoring
            </TabsTrigger>
          </TabsList>

          {/* Adjustments Tab */}
          <TabsContent value="adjustments" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Brightness Control */}
              <Card className="border-emerald-500/20 bg-slate-800/50 backdrop-blur">
                <CardHeader>
                  <CardTitle className="text-emerald-400 flex items-center gap-2">
                    <Zap className="w-5 h-5" />
                    Brightness
                  </CardTitle>
                  <CardDescription>Adjust display brightness (0-100%)</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Slider
                    value={[brightness]}
                    onValueChange={handleBrightnessChange}
                    min={0}
                    max={100}
                    step={1}
                    className="w-full"
                  />
                  <div className="flex justify-between items-center">
                    <span className="text-slate-300 font-semibold">{brightness}%</span>
                    <Badge className="bg-emerald-600 text-white">Active</Badge>
                  </div>
                </CardContent>
              </Card>

              {/* Contrast Control */}
              <Card className="border-emerald-500/20 bg-slate-800/50 backdrop-blur">
                <CardHeader>
                  <CardTitle className="text-emerald-400 flex items-center gap-2">
                    <Eye className="w-5 h-5" />
                    Contrast
                  </CardTitle>
                  <CardDescription>Adjust contrast levels (-50 to +100)</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Slider
                    value={[contrast]}
                    onValueChange={handleContrastChange}
                    min={-50}
                    max={100}
                    step={1}
                    className="w-full"
                  />
                  <div className="flex justify-between items-center">
                    <span className="text-slate-300 font-semibold">{contrast > 0 ? "+" : ""}{contrast}</span>
                    <Badge className="bg-emerald-600 text-white">Active</Badge>
                  </div>
                </CardContent>
              </Card>

              {/* Zoom Control */}
              <Card className="border-emerald-500/20 bg-slate-800/50 backdrop-blur">
                <CardHeader>
                  <CardTitle className="text-emerald-400 flex items-center gap-2">
                    <Palette className="w-5 h-5" />
                    Magnification
                  </CardTitle>
                  <CardDescription>Zoom level (1x to 10x)</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Slider
                    value={[zoom]}
                    onValueChange={handleZoomChange}
                    min={100}
                    max={1000}
                    step={50}
                    className="w-full"
                  />
                  <div className="flex justify-between items-center">
                    <span className="text-slate-300 font-semibold">{(zoom / 100).toFixed(1)}x</span>
                    <Badge className="bg-emerald-600 text-white">Active</Badge>
                  </div>
                </CardContent>
              </Card>

              {/* Clarity Control */}
              <Card className="border-emerald-500/20 bg-slate-800/50 backdrop-blur">
                <CardHeader>
                  <CardTitle className="text-emerald-400 flex items-center gap-2">
                    <Settings className="w-5 h-5" />
                    Clarity
                  </CardTitle>
                  <CardDescription>Image sharpness enhancement (0-100%)</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Slider
                    value={[50]}
                    onValueChange={() => {}}
                    min={0}
                    max={100}
                    step={1}
                    className="w-full"
                  />
                  <div className="flex justify-between items-center">
                    <span className="text-slate-300 font-semibold">50%</span>
                    <Badge className="bg-emerald-600 text-white">Active</Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Filters Tab */}
          <TabsContent value="filters" className="space-y-6">
            <Card className="border-emerald-500/20 bg-slate-800/50 backdrop-blur">
              <CardHeader>
                <CardTitle className="text-emerald-400">Color Blindness Filters</CardTitle>
                <CardDescription>Select appropriate filter for your vision needs</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { id: "none", label: "None", desc: "Normal vision" },
                    { id: "deuteranopia", label: "Deuteranopia", desc: "Red-green" },
                    { id: "protanopia", label: "Protanopia", desc: "Red-green" },
                    { id: "tritanopia", label: "Tritanopia", desc: "Blue-yellow" },
                  ].map((filter) => (
                    <Button
                      key={filter.id}
                      variant={colorFilter === filter.id ? "default" : "outline"}
                      className={`h-auto py-4 flex flex-col items-center gap-2 transition-all ${
                        colorFilter === filter.id
                          ? "bg-emerald-600 border-emerald-400 text-white shadow-lg shadow-emerald-500/50"
                          : "border-emerald-500/20 text-slate-300 hover:border-emerald-500 hover:text-emerald-400"
                      }`}
                      onClick={() => handleColorFilterChange(filter.id)}
                    >
                      <span className="font-semibold">{filter.label}</span>
                      <span className="text-xs opacity-75">{filter.desc}</span>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Accessibility Tab */}
          <TabsContent value="accessibility" className="space-y-6">
            <Card className="border-emerald-500/20 bg-slate-800/50 backdrop-blur">
              <CardHeader>
                <CardTitle className="text-emerald-400">Accessibility Settings</CardTitle>
                <CardDescription>Configure accessibility features for your needs</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[
                    { key: "highContrast", label: "High Contrast", desc: "Increase contrast for better visibility" },
                    { key: "largeText", label: "Large Text", desc: "Increase text size throughout the interface" },
                    { key: "voiceControl", label: "Voice Control", desc: "Control interface with voice commands" },
                    { key: "screenReader", label: "Screen Reader", desc: "Enable screen reader compatibility" },
                    { key: "keyboardNavigation", label: "Keyboard Navigation", desc: "Full keyboard navigation support" },
                    { key: "reducedMotion", label: "Reduced Motion", desc: "Minimize animations and transitions" },
                    { key: "textToSpeech", label: "Text to Speech", desc: "Read content aloud automatically" },
                  ].map((setting) => (
                    <div key={setting.key} className="flex items-center justify-between p-4 rounded-lg border border-emerald-500/20 bg-slate-700/30">
                      <div>
                        <Label className="text-emerald-400 font-semibold">{setting.label}</Label>
                        <p className="text-xs text-slate-400 mt-1">{setting.desc}</p>
                      </div>
                      <Switch
                        checked={accessibilityQuery.data?.[setting.key as keyof typeof accessibilityQuery.data] || false}
                        onCheckedChange={(value) => handleAccessibilityToggle(setting.key, value)}
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Monitoring Tab */}
          <TabsContent value="monitoring" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* System Metrics */}
              <Card className="border-emerald-500/20 bg-slate-800/50 backdrop-blur">
                <CardHeader>
                  <CardTitle className="text-emerald-400">System Performance</CardTitle>
                  <CardDescription>Real-time system metrics</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-300">CPU Usage</span>
                      <Badge className="bg-emerald-600">{metricsQuery.data?.cpuUsage?.toFixed(1) || 0}%</Badge>
                    </div>
                    <div className="w-full bg-slate-700 rounded-full h-2">
                      <div
                        className="bg-emerald-500 h-2 rounded-full transition-all"
                        style={{ width: `${metricsQuery.data?.cpuUsage || 0}%` }}
                      />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-300">Memory Usage</span>
                      <Badge className="bg-emerald-600">{metricsQuery.data?.memoryUsage?.toFixed(1) || 0}%</Badge>
                    </div>
                    <div className="w-full bg-slate-700 rounded-full h-2">
                      <div
                        className="bg-emerald-500 h-2 rounded-full transition-all"
                        style={{ width: `${metricsQuery.data?.memoryUsage || 0}%` }}
                      />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-300">Disk Usage</span>
                      <Badge className="bg-emerald-600">{metricsQuery.data?.diskUsage?.toFixed(1) || 0}%</Badge>
                    </div>
                    <div className="w-full bg-slate-700 rounded-full h-2">
                      <div
                        className="bg-emerald-500 h-2 rounded-full transition-all"
                        style={{ width: `${metricsQuery.data?.diskUsage || 0}%` }}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Service Health */}
              <Card className="border-emerald-500/20 bg-slate-800/50 backdrop-blur">
                <CardHeader>
                  <CardTitle className="text-emerald-400">Service Health</CardTitle>
                  <CardDescription>Status of platform services</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {[
                    { name: "Vision Engine", status: "operational" },
                    { name: "AR Overlays", status: "operational" },
                    { name: "Clinical Tracking", status: "operational" },
                    { name: "Data Sync", status: "operational" },
                  ].map((service) => (
                    <div key={service.name} className="flex items-center justify-between p-3 rounded-lg border border-emerald-500/20 bg-slate-700/30">
                      <span className="text-slate-300">{service.name}</span>
                      <Badge className="bg-emerald-600 text-white">
                        <span className="w-2 h-2 bg-white rounded-full mr-2 inline-block" />
                        {service.status}
                      </Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
