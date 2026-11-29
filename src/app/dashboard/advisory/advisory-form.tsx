
"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Sprout, Info, Droplets, FlaskConical, Timer, ShieldAlert, CheckCircle2 } from "lucide-react";
import { useTranslation } from "@/hooks/use-translation";

const crops = ["Rice", "Wheat", "Maize", "Cotton", "Sugarcane", "Groundnut", "Tomato", "Onion", "Soybean"];
const soilTypes = ["Red Soil", "Black Soil", "Alluvial Soil", "Sandy Soil", "Clay Soil"];
const irrigationTypes = ["Rainfed", "Borewell", "Canal", "Drip Irrigation"];

const advisoryData: Record<string, any> = {
  "Rice": {
    suitableSoil: "Alluvial, Clay",
    irrigation: "Canal, Rainfed",
    fertilizer: "NPK 120:60:40 (Nitrogen, Phosphorus, Potassium)",
    tips: "Maintain 2-5cm water depth during tillering stage. Use bio-fertilizers like Azospirillum.",
    duration: "120-150 days",
    precautions: "Watch for blast disease and stem borer. Ensure proper leveling for uniform water distribution."
  },
  "Wheat": {
    suitableSoil: "Alluvial, Black",
    irrigation: "Borewell, Canal",
    fertilizer: "NPK 100:50:40. Apply Nitrogen in two split doses.",
    tips: "Sow seeds at 4-5cm depth. Ensure adequate moisture during Crown Root Initiation (CRI) stage.",
    duration: "110-140 days",
    precautions: "Protect from rust disease. Avoid waterlogging in the later stages of growth."
  },
  "Maize": {
    suitableSoil: "Red, Black",
    irrigation: "Borewell",
    fertilizer: "NPK 150:75:50. Supplement with Zinc for better yield.",
    tips: "Avoid high density planting. Use hybrid seeds for better pest resistance.",
    duration: "90-110 days",
    precautions: "Be cautious of Fall Armyworm. Ensure proper drainage during monsoon."
  },
  "Cotton": {
    suitableSoil: "Black, Alluvial",
    irrigation: "Drip, Borewell",
    fertilizer: "NPK 100:50:50. Top dress with Nitrogen at flowering.",
    tips: "Black soil is ideal as it retains moisture. Timely picking of bolls is essential for quality.",
    duration: "160-180 days",
    precautions: "Monitor for Pink Bollworm. Avoid excessive nitrogen which attracts pests."
  },
  "Sugarcane": {
    suitableSoil: "Black, Alluvial",
    irrigation: "Canal, Drip",
    fertilizer: "NPK 250:115:115. High Nitrogen requirement.",
    tips: "Use 'sett' treatment before planting. Mulching can help retain soil moisture.",
    duration: "10-12 months",
    precautions: "Control Red Rot disease. Harvest at peak maturity for maximum sugar content."
  },
  "Groundnut": {
    suitableSoil: "Sandy, Red",
    irrigation: "Rainfed, Drip",
    fertilizer: "NPK 25:50:75. Gypsum application is critical at pegging stage.",
    tips: "Ensure well-drained soil. Avoid deep sowing for uniform germination.",
    duration: "100-120 days",
    precautions: "Prevent Aflatoxin contamination by avoiding moisture during harvest."
  },
  "Tomato": {
    suitableSoil: "Alluvial, Red",
    irrigation: "Drip Irrigation",
    fertilizer: "NPK 100:60:60. Regular micronutrient sprays.",
    tips: "Staking is recommended for indeterminate varieties. Use mulch to prevent soil-borne diseases.",
    duration: "60-90 days",
    precautions: "Protect from Early Blight and Fruit Borer. Consistent watering prevents fruit cracking."
  },
  "Onion": {
    suitableSoil: "Alluvial, Sandy",
    irrigation: "Borewell, Drip",
    fertilizer: "NPK 100:50:50. Sulfur application improves bulb quality.",
    tips: "Proper curing after harvest increases shelf life. Avoid excessive irrigation near maturity.",
    duration: "100-120 days",
    precautions: "Watch for Thrips infestation. Ensure good drainage to prevent bulb rot."
  },
  "Soybean": {
    suitableSoil: "Black, Red",
    irrigation: "Rainfed, Borewell",
    fertilizer: "NPK 20:60:40. Seed treatment with Rhizobium is beneficial.",
    tips: "Avoid water stress during pod filling stage. Timely weed control is critical.",
    duration: "90-110 days",
    precautions: "Protect from Girdle Beetle. Harvest when pods turn golden brown."
  }
};

export function AdvisoryForm() {
  const { t } = useTranslation();
  const [crop, setCrop] = useState("");
  const [soil, setSoil] = useState("");
  const [area, setArea] = useState("");
  const [irrigation, setIrrigation] = useState("");
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");

  const handleGetAdvisory = () => {
    if (!crop || !soil || !area || !irrigation || parseFloat(area) <= 0) {
      setError(t('advisory.form.validation'));
      setResult(null);
      return;
    }

    setError("");
    const advice = advisoryData[crop];
    setResult({
      ...advice,
      cropName: crop,
      inputArea: area,
      inputSoil: soil,
      inputIrrigation: irrigation
    });
  };

  return (
    <div className="space-y-8 pb-12">
      <Card className="border-primary/10 shadow-lg">
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2">
            <Sprout className="text-primary" />
            {t('advisory.form.title') || 'Enter Farm Details'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label>{t('advisory.form.crop')}</Label>
              <Select onValueChange={setCrop} value={crop}>
                <SelectTrigger>
                  <SelectValue placeholder={t('advisory.form.crop')} />
                </SelectTrigger>
                <SelectContent>
                  {crops.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>{t('advisory.form.soil')}</Label>
              <Select onValueChange={setSoil} value={soil}>
                <SelectTrigger>
                  <SelectValue placeholder={t('advisory.form.soil')} />
                </SelectTrigger>
                <SelectContent>
                  {soilTypes.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>{t('advisory.form.area')}</Label>
              <Input 
                type="number" 
                placeholder="e.g. 5.5" 
                value={area} 
                onChange={(e) => setArea(e.target.value)} 
              />
            </div>

            <div className="space-y-2">
              <Label>{t('advisory.form.irrigation')}</Label>
              <Select onValueChange={setIrrigation} value={irrigation}>
                <SelectTrigger>
                  <SelectValue placeholder={t('advisory.form.irrigation')} />
                </SelectTrigger>
                <SelectContent>
                  {irrigationTypes.map((i) => (
                    <SelectItem key={i} value={i}>{i}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {error && <p className="text-destructive text-sm font-medium">{error}</p>}

          <Button onClick={handleGetAdvisory} className="w-full md:w-auto px-12">
            {t('advisory.form.submit')}
          </Button>
        </CardContent>
      </Card>

      {result && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-center gap-3 border-l-4 border-primary pl-4 py-2">
            <h3 className="text-2xl font-bold">{result.cropName} Advisory</h3>
            <span className="text-muted-foreground">({result.inputArea} Acres)</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  {t('advisory.result.suitableSoil')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-lg font-semibold">{result.suitableSoil}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Your soil: <span className="text-primary font-medium">{result.inputSoil}</span>
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Droplets className="h-4 w-4 text-blue-500" />
                  {t('advisory.result.recommendedIrrigation')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-lg font-semibold">{result.recommendedIrrigation}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Your method: <span className="text-primary font-medium">{result.inputIrrigation}</span>
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Timer className="h-4 w-4 text-orange-500" />
                  {t('advisory.result.duration')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-lg font-semibold">{result.duration}</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="bg-muted/30 border-primary/5">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <FlaskConical className="text-primary h-5 w-5" />
                  {t('advisory.result.fertilizer')}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm leading-relaxed">
                {result.fertilizer}
              </CardContent>
            </Card>

            <Card className="bg-muted/30 border-primary/5">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Info className="text-primary h-5 w-5" />
                  {t('advisory.result.tips')}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm leading-relaxed">
                {result.tips}
              </CardContent>
            </Card>

            <Card className="lg:col-span-2 bg-destructive/5 border-destructive/10">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2 text-destructive">
                  <ShieldAlert className="h-5 w-5" />
                  {t('advisory.result.precautions')}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm leading-relaxed italic">
                {result.precautions}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
