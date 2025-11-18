
"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tractor } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/use-translation.tsx";

const farmData = {
    name: "Sunny Meadows Farm",
    owner: "Farmer John",
    location: "Central Valley, California",
    size: 150, // in acres
};

const fields = [
    { id: 'F001', name: 'North Field', size: 50, crop: 'Tomatoes', status: 'Growing' },
    { id: 'F002', name: 'West Field', size: 40, crop: 'Lettuce', status: 'Harvested' },
    { id: 'F003', name: 'East Field', size: 60, crop: 'Corn', status: 'Planting' },
];

const harvests = [
    { id: 'H001', crop: 'Lettuce', quantity: 800, unit: 'crates', date: '2024-06-15', quality: 'A-Grade' },
    { id: 'H002', crop: 'Wheat', quantity: 20, unit: 'tons', date: '2023-11-20', quality: 'B-Grade' },
    { id: 'H003', crop: 'Soybeans', quantity: 25, unit: 'tons', date: '2023-10-05', quality: 'A-Grade' },
];


export default function FarmPage() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Tractor className="text-primary h-6 w-6" /> {t('farm.title')}</CardTitle>
          <CardDescription>
            {t('farm.description')}
          </CardDescription>
        </CardHeader>
        <CardContent>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm p-4 border rounded-lg bg-muted/50">
                <div>
                    <p className="text-muted-foreground">{t('farm.farmName')}</p>
                    <p className="font-medium">{farmData.name}</p>
                </div>
                 <div>
                    <p className="text-muted-foreground">{t('farm.owner')}</p>
                    <p className="font-medium">{farmData.owner}</p>
                </div>
                 <div>
                    <p className="text-muted-foreground">{t('farm.location')}</p>
                    <p className="font-medium">{farmData.location}</p>
                </div>
                 <div>
                    <p className="text-muted-foreground">{t('farm.totalSize')}</p>
                    <p className="font-medium">{farmData.size} acres</p>
                </div>
            </div>
            <div className="flex justify-end mt-4">
                <Button>{t('farm.editDetails')}</Button>
            </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
            <CardTitle>{t('farm.fields.title')}</CardTitle>
        </CardHeader>
        <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>{t('farm.fields.name')}</TableHead>
                        <TableHead>{t('farm.fields.size')}</TableHead>
                        <TableHead>{t('farm.fields.currentCrop')}</TableHead>
                        <TableHead className="text-right">{t('farm.fields.status')}</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {fields.map((field) => (
                        <TableRow key={field.id}>
                            <TableCell className="font-medium">{field.name}</TableCell>
                            <TableCell>{field.size}</TableCell>
                            <TableCell>{field.crop}</TableCell>
                            <TableCell className="text-right">
                                <Badge 
                                    variant={field.status === 'Harvested' ? 'secondary' : field.status === 'Growing' ? 'default' : 'outline'}
                                    className={field.status === 'Growing' ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300' : ''}
                                >
                                    {t(`farm.fields.statuses.${field.status.toLowerCase()}`)}
                                </Badge>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
            <CardTitle>{t('farm.harvest.title')}</CardTitle>
        </CardHeader>
        <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>{t('farm.harvest.crop')}</TableHead>
                        <TableHead>{t('farm.harvest.quantity')}</TableHead>
                        <TableHead>{t('farm.harvest.date')}</TableHead>
                        <TableHead className="text-right">{t('farm.harvest.quality')}</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {harvests.map((harvest) => (
                        <TableRow key={harvest.id}>
                            <TableCell className="font-medium">{harvest.crop}</TableCell>
                            <TableCell>{harvest.quantity} {harvest.unit}</TableCell>
                            <TableCell>{harvest.date}</TableCell>
                            <TableCell className="text-right">
                                <Badge variant={harvest.quality === 'A-Grade' ? 'default' : 'outline'}>{harvest.quality}</Badge>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </CardContent>
      </Card>
    </div>
  );
}
