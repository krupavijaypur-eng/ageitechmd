
'use client';

import { useState, useMemo, useEffect } from "react";
import { useFirestore, useCollection, useMemoFirebase, useUser } from "@/firebase";
import { collection, query, orderBy, where, CollectionReference, Query } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2, ArrowRightLeft, Store, Users, Globe, Handshake, ShoppingBag, Info, SlidersHorizontal } from "lucide-react";
import { useTranslation } from "@/hooks/use-translation";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";

const channelIcons: Record<string, any> = {
  "APMC": Store,
  "Private Buyer": Users,
  "Contract Farming": Handshake,
  "e-NAM": Globe,
  "Direct Sales": ShoppingBag,
};

export function ComparisonForm() {
  const firestore = useFirestore();
  const { user } = useUser();
  const { t } = useTranslation();

  const [selectedState, setSelectedState] = useState<string>("");
  const [selectedDistrict, setSelectedDistrict] = useState<string>("");
  const [selectedCrop, setSelectedCrop] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("price-desc");

  // 1. Fetch States
  const statesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, "states");
  }, [firestore]);
  const { data: states, isLoading: loadingStates } = useCollection(statesQuery);

  // 2. Fetch Districts for selected State
  const districtsQuery = useMemoFirebase(() => {
    if (!firestore || !selectedState) return null;
    return collection(firestore, `states/${selectedState}/districts`);
  }, [firestore, selectedState]);
  const { data: districts, isLoading: loadingDistricts } = useCollection(districtsQuery);

  // 3. Fetch Crops
  const cropsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, "crops");
  }, [firestore]);
  const { data: crops, isLoading: loadingCrops } = useCollection(cropsQuery);

  // 4. Fetch Market Prices for selected District and Crop
  const marketPricesQuery = useMemoFirebase(() => {
    if (!firestore || !selectedState || !selectedDistrict || !selectedCrop) return null;
    const path = `states/${selectedState}/districts/${selectedDistrict}/crops/${selectedCrop}/marketPrices`;
    
    let baseQuery: CollectionReference | Query = collection(firestore, path);
    
    if (sortBy === "price-desc") {
      baseQuery = query(baseQuery, orderBy("pricePerQuintal", "desc"));
    } else if (sortBy === "date-desc") {
      baseQuery = query(baseQuery, orderBy("lastUpdated", "desc"));
    }
    
    return baseQuery;
  }, [firestore, selectedState, selectedDistrict, selectedCrop, sortBy]);

  const { data: marketPrices, isLoading: loadingPrices } = useCollection(marketPricesQuery);

  // 5. Save Search History when a complete search is performed
  useEffect(() => {
    if (user && firestore && selectedState && selectedDistrict && selectedCrop) {
      const historyRef = collection(firestore, 'users', user.uid, 'searchHistory');
      addDocumentNonBlocking(historyRef, {
        farmerId: user.uid,
        searchDate: new Date().toISOString(),
        stateId: selectedState,
        districtId: selectedDistrict,
        cropId: selectedCrop,
      });
    }
  }, [user, firestore, selectedState, selectedDistrict, selectedCrop]);

  const resetSelection = () => {
    setSelectedState("");
    setSelectedDistrict("");
    setSelectedCrop("");
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ArrowRightLeft className="h-5 w-5 text-primary" />
            {t('market.comparison.form.title')}
          </CardTitle>
          <CardDescription>{t('market.comparison.form.description')}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* State Selection */}
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('market.comparison.form.state.label')}</label>
              <Select value={selectedState} onValueChange={(val) => { setSelectedState(val); setSelectedDistrict(""); }}>
                <SelectTrigger>
                  <SelectValue placeholder={loadingStates ? "Loading..." : t('market.comparison.form.state.placeholder')} />
                </SelectTrigger>
                <SelectContent>
                  {states?.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* District Selection */}
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('market.comparison.form.district.label')}</label>
              <Select 
                value={selectedDistrict} 
                onValueChange={setSelectedDistrict} 
                disabled={!selectedState || loadingDistricts}
              >
                <SelectTrigger>
                  <SelectValue placeholder={loadingDistricts ? "Loading..." : t('market.comparison.form.district.placeholder')} />
                </SelectTrigger>
                <SelectContent>
                  {districts?.map((d) => (
                    <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Crop Selection */}
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('market.comparison.form.crop.label')}</label>
              <Select value={selectedCrop} onValueChange={setSelectedCrop}>
                <SelectTrigger>
                  <SelectOverlay placeholder={loadingCrops ? "Loading..." : t('market.comparison.form.crop.placeholder')} />
                </SelectTrigger>
                <SelectContent>
                  {crops?.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex justify-end mt-4">
            <Button variant="ghost" size="sm" onClick={resetSelection}>
              {t('market.comparison.form.reset')}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Results Section */}
      {selectedState && selectedDistrict && selectedCrop && (
        <div className="space-y-4 animate-in fade-in-50">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <h3 className="text-lg font-semibold">{t('market.comparison.result.title')}</h3>
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[180px] h-8">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="price-desc">{t('market.comparison.filter.highestPrice')}</SelectItem>
                  <SelectItem value="date-desc">{t('market.comparison.filter.latestUpdate')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Card className="border-primary/20 shadow-md">
            <CardContent className="p-0">
              <div className="rounded-md border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead>{t('market.comparison.result.channel')}</TableHead>
                      <TableHead>{t('market.comparison.result.buyer')}</TableHead>
                      <TableHead>{t('market.comparison.result.price')}</TableHead>
                      <TableHead className="hidden md:table-cell">{t('market.comparison.result.updated')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loadingPrices ? (
                      <TableRow>
                        <TableCell colSpan={4} className="h-24 text-center">
                          <Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" />
                        </TableCell>
                      </TableRow>
                    ) : marketPrices && marketPrices.length > 0 ? (
                      marketPrices.map((item) => {
                        const Icon = channelIcons[item.marketType] || Info;
                        return (
                          <TableRow key={item.id} className="hover:bg-muted/30">
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <div className="p-1.5 rounded-full bg-primary/10 text-primary">
                                  <Icon className="h-4 w-4" />
                                </div>
                                <div className="flex flex-col">
                                  <span className="font-medium">{item.marketType}</span>
                                  <span className="text-[10px] text-muted-foreground md:hidden">
                                    {new Date(item.lastUpdated).toLocaleDateString()}
                                  </span>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                                <div className="flex flex-col">
                                    <span className="text-sm font-medium">{item.buyerName}</span>
                                    <span className="text-xs text-muted-foreground">{item.sourceName}</span>
                                </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-col">
                                <span className="text-lg font-bold text-primary">₹{item.pricePerQuintToe}</span>
                                <span className="text-[10px] text-muted-foreground">/ quintal</span>
                              </div>
                            </TableCell>
                            <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                              {new Date(item.lastUpdated).toLocaleDateString()}
                            </TableCell>
                          </TableRow>
                        );
                      })
                    ) : (
                      <TableRow>
                        <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                          {t('market.comparison.result.noData')}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

function SelectOverlay({ placeholder }: { placeholder: string }) {
    return <SelectValue placeholder={placeholder} />;
}
