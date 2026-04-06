'use client';

import { useMemo, useState } from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tractor, PlusCircle, Loader2 } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';
import { useFirestore, useCollection, useUser, useMemoFirebase } from '@/firebase';
import {
  collection,
  type DocumentData,
} from 'firebase/firestore';
import { FarmDialog } from '@/app/dashboard/farm/farm-dialog';
import { FieldDialog } from '@/app/dashboard/farm/field-dialog';
import { HarvestDialog } from './harvest-dialog';
import { useToast } from '@/hooks/use-toast';
import { deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';

export type Farm = {
  id: string;
  name: string;
  owner: string;
  location: string;
  size: number;
};

export type Field = {
  id: string;
  name: string;
  size: number;
  crop: string;
  status: string;
};

export type Harvest = {
  id: string;
  crop: string;
  quantity: number;
  unit: string;
  date: string;
  quality: string;
};

export default function FarmPage() {
  const { t } = useTranslation();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();

  const [isFarmDialogOpen, setFarmDialogOpen] = useState(false);
  const [isFieldDialogOpen, setFieldDialogOpen] = useState(false);
  const [isHarvestDialogOpen, setHarvestDialogOpen] = useState(false);
  const [isDeleteFieldAlertOpen, setDeleteFieldAlertOpen] = useState(false);
  
  const [selectedField, setSelectedField] = useState<Field | null>(null);
  const [selectedHarvest, setSelectedHarvest] = useState<Harvest | null>(null);

  // Memoized farms query
  const farmsQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return collection(firestore, 'users', user.uid, 'farms');
  }, [firestore, user?.uid]);

  const { data: farms, isLoading: loadingFarms } = useCollection(farmsQuery);
  
  // Memoize the farm object ID to stabilize downstream queries
  const farmId = useMemo(() => {
      if (!farms || farms.length === 0) return null;
      return farms[0].id;
  }, [farms]);

  const farm = useMemo(() => {
    if (!farms || farms.length === 0) return null;
    const f = farms[0];
    return { id: f.id, name: f.name, owner: f.owner, location: f.location, size: f.size } as Farm;
  }, [farms]);

  // Memoized fields query
  const fieldsQuery = useMemoFirebase(() => {
    if (!farmId || !firestore || !user?.uid) return null;
    return collection(firestore, 'users', user.uid, 'farms', farmId, 'fields');
  }, [farmId, firestore, user?.uid]);

  const { data: fields, isLoading: loadingFields } = useCollection(fieldsQuery);

  // Memoized harvests query
  const harvestsQuery = useMemoFirebase(() => {
    if (!farmId || !firestore || !user?.uid) return null;
    return collection(firestore, 'users', user.uid, 'farms', farmId, 'harvests');
  }, [farmId, firestore, user?.uid]);

  const { data: harvests, isLoading: loadingHarvests } = useCollection(harvestsQuery);

  const handleEditFarm = () => {
    setFarmDialogOpen(true);
  };

  const handleAddNewField = () => {
    setSelectedField(null);
    setFieldDialogOpen(true);
  };

  const handleEditField = (field: DocumentData) => {
    setSelectedField(field as Field);
    setFieldDialogOpen(true);
  };

  const handleDeleteFieldRequest = (field: Field) => {
    setSelectedField(field);
    setDeleteFieldAlertOpen(true);
  };

  const handleDeleteField = () => {
    if (!firestore || !farmId || !selectedField || !user?.uid) return;

    import('firebase/firestore').then(({ doc }) => {
        const ref = doc(firestore, 'users', user.uid, 'farms', farmId, 'fields', selectedField.id);
        deleteDocumentNonBlocking(ref);
        toast({ title: 'Field Deleted', description: 'The field has been successfully deleted.' });
        setDeleteFieldAlertOpen(false);
        setSelectedField(null);
    });
  };
  
  const handleAddNewHarvest = () => {
    setSelectedHarvest(null);
    setHarvestDialogOpen(true);
  };
  
  const handleEditHarvest = (harvest: DocumentData) => {
    setSelectedHarvest(harvest as Harvest);
    setHarvestDialogOpen(true);
  };

  if (isUserLoading || loadingFarms) {
    return (
        <div className="flex h-[400px] items-center justify-center flex-col gap-4">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-muted-foreground">Loading your farm data...</p>
        </div>
    );
  }

  if (!farm) {
    return (
        <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-4 p-4 border rounded-xl bg-card">
            <Tractor className="w-16 h-16 text-muted-foreground" />
            <h2 className="text-2xl font-semibold">Welcome to Your Farm Dashboard</h2>
            <p className="text-muted-foreground max-w-md">You haven't set up your farm yet. Get started by adding your farm details to track fields and harvests.</p>
            <Button onClick={() => setFarmDialogOpen(true)}>
                <PlusCircle className="mr-2 h-4 w-4" /> Add Your Farm
            </Button>
            <FarmDialog isOpen={isFarmDialogOpen} setIsOpen={setFarmDialogOpen} isFirstFarm={true} />
        </div>
    );
  }

  return (
    <div className="space-y-6">
      <FarmDialog
        isOpen={isFarmDialogOpen}
        setIsOpen={setFarmDialogOpen}
        farm={farm}
      />
      <FieldDialog
          isOpen={isFieldDialogOpen}
          setIsOpen={setFieldDialogOpen}
          farmId={farm.id}
          field={selectedField}
          onDelete={handleDeleteFieldRequest}
      />
      <HarvestDialog
          isOpen={isHarvestDialogOpen}
          setIsOpen={setHarvestDialogOpen}
          farmId={farm.id}
          harvest={selectedHarvest}
      />

       <AlertDialog open={isDeleteFieldAlertOpen} onOpenChange={setDeleteFieldAlertOpen}>
            <AlertDialogContent>
                <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete this field from your farm.
                </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setSelectedField(null)}>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteField} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>

      <Card>
        <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
                <CardTitle className="flex items-center gap-2">
                    <Tractor className="text-primary h-6 w-6" /> {t('farm.title')}
                </CardTitle>
                <CardDescription>{t('farm.description')}</CardDescription>
            </div>
            <Button onClick={handleEditFarm} className="w-full sm:w-auto">{t('farm.editDetails')}</Button>
        </CardHeader>

        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm p-4 border rounded-lg bg-muted/50">
            <div>
              <p className="text-muted-foreground">{t('farm.farmName')}</p>
              <p className="font-medium">{farm.name}</p>
            </div>
            <div>
              <p className="text-muted-foreground">{t('farm.owner')}</p>
              <p className="font-medium">{farm.owner}</p>
            </div>
            <div>
              <p className="text-muted-foreground">{t('farm.location')}</p>
              <p className="font-medium">{farm.location}</p>
            </div>
            <div>
              <p className="text-muted-foreground">{t('farm.totalSize')}</p>
              <p className="font-medium">{farm.size} acres</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <CardTitle>{t('farm.fields.title')}</CardTitle>
          <Button variant="outline" size="sm" onClick={handleAddNewField} className="w-full sm:w-auto">
             <PlusCircle className="mr-2 h-4 w-4" /> {t('farm.fields.addField')}
          </Button>
        </CardHeader>
        <CardContent>
          <div className="w-full overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('farm.fields.name')}</TableHead>
                  <TableHead>{t('farm.fields.size')}</TableHead>
                  <TableHead>{t('farm.fields.currentCrop')}</TableHead>
                  <TableHead>{t('farm.fields.status')}</TableHead>
                  <TableHead className="text-right"><span className="sr-only">Edit</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingFields ? (
                  <TableRow><TableCell colSpan={5} className="text-center">Loading fields...</TableCell></TableRow>
                ) : fields && fields.length > 0 ? (
                  fields.map((field) => (
                    <TableRow key={field.id} onClick={() => handleEditField(field)} className="cursor-pointer">
                      <TableCell className="font-medium">{field.name}</TableCell>
                      <TableCell>{field.size}</TableCell>
                      <TableCell>{field.crop}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            field.status === 'Harvested'
                              ? 'secondary'
                              : field.status === 'Growing'
                              ? 'default'
                              : 'outline'
                          }
                          className={
                            field.status === 'Growing'
                              ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300'
                              : ''
                          }
                        >
                          {t(`farm.fields.statuses.${field.status.toLowerCase()}`)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                          <Button variant="ghost" size="sm">Edit</Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow><TableCell colSpan={5} className="text-center">{t('farm.fields.noFields')}</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <CardTitle>{t('farm.harvest.title')}</CardTitle>
          <Button variant="outline" size="sm" onClick={handleAddNewHarvest} className="w-full sm:w-auto">
            <PlusCircle className="mr-2 h-4 w-4" /> {t('farm.harvest.addHarvest')}
          </Button>
        </CardHeader>
        <CardContent>
          <div className="w-full overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('farm.harvest.crop')}</TableHead>
                  <TableHead>{t('farm.harvest.quantity')}</TableHead>
                  <TableHead>{t('farm.harvest.date')}</TableHead>
                  <TableHead>{t('farm.harvest.quality')}</TableHead>
                  <TableHead className="text-right"><span className="sr-only">Edit</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingHarvests ? (
                  <TableRow><TableCell colSpan={5} className="text-center">Loading harvests...</TableCell></TableRow>
                ) : harvests && harvests.length > 0 ? (
                  harvests.map((harvest) => (
                    <TableRow key={harvest.id} onClick={() => handleEditHarvest(harvest)} className="cursor-pointer">
                      <TableCell className="font-medium">{harvest.crop}</TableCell>
                      <TableCell>
                        {harvest.quantity} {harvest.unit}
                      </TableCell>
                      <TableCell>{new Date(harvest.date).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Badge variant={harvest.quality === 'A-Grade' ? 'default' : 'outline'}>
                          {harvest.quality}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                          <Button variant="ghost" size="sm">Edit</Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow><TableCell colSpan={5} className="text-center">{t('farm.harvest.noHarvests')}</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
