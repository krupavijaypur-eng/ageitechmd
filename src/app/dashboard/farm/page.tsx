
'use client';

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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tractor, PlusCircle } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { useState } from 'react';
import {
  collection,
  query,
  type DocumentData,
  doc,
  deleteDoc,
} from 'firebase/firestore';
import { FarmDialog } from '@/app/dashboard/farm/farm-dialog';
import { FieldDialog } from '@/app/dashboard/farm/field-dialog';
import { HarvestDialog } from './harvest-dialog';
import { useToast } from '@/hooks/use-toast';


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
  const { toast } = useToast();

  const [isFarmDialogOpen, setFarmDialogOpen] = useState(false);
  const [isFieldDialogOpen, setFieldDialogOpen] = useState(false);
  const [isHarvestDialogOpen, setHarvestDialogOpen] = useState(false);
  const [isDeleteAlertOpen, setDeleteAlertOpen] = useState(false);

  const [selectedField, setSelectedField] = useState<Field | null>(null);
  const [selectedHarvest, setSelectedHarvest] = useState<Harvest | null>(null);

  const farmsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'farms'));
  }, [firestore]);

  const { data: farms, loading: loadingFarms } = useCollection(farmsQuery);
  const farm: Farm | null = farms && farms.length > 0 ? { id: farms[0].id, ...farms[0] } as Farm : null;


  const fieldsQuery = useMemoFirebase(() => {
    if (!farm || !firestore) return null;
    return collection(firestore, `farms/${farm.id}/fields`);
  }, [farm, firestore]);

  const { data: fields, loading: loadingFields } = useCollection(fieldsQuery);

  const harvestsQuery = useMemoFirebase(() => {
    if (!farm || !firestore) return null;
    return collection(firestore, `farms/${farm.id}/harvests`);
  }, [farm, firestore]);

  const { data: harvests, loading: loadingHarvests } = useCollection(harvestsQuery);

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
    setDeleteAlertOpen(true);
  };

  const handleDeleteField = async () => {
    if (!firestore || !farm || !selectedField) return;

    try {
        const fieldRef = doc(firestore, 'farms', farm.id, 'fields', selectedField.id);
        await deleteDoc(fieldRef);
        toast({ title: 'Field Deleted', description: 'The field has been successfully deleted.' });
        setFieldDialogOpen(false);
    } catch (error) {
        console.error('Error deleting field: ', error);
        toast({ variant: 'destructive', title: 'Error', description: 'Could not delete the field.' });
    } finally {
        setDeleteAlertOpen(false);
        setSelectedField(null);
    }
  };
  
  const handleAddNewHarvest = () => {
    setSelectedHarvest(null);
    setHarvestDialogOpen(true);
  };
  
  const handleEditHarvest = (harvest: DocumentData) => {
    setSelectedHarvest(harvest as Harvest);
    setHarvestDialogOpen(true);
  };


  if (loadingFarms) {
    return <div>Loading...</div>;
  }

  if (!farm && !loadingFarms) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center space-y-4 p-4">
        <Tractor className="w-16 h-16 text-muted-foreground" />
        <h2 className="text-2xl font-semibold">Welcome to Your Farm Dashboard</h2>
        <p className="text-muted-foreground">You haven't set up your farm yet. Get started by adding your farm details.</p>
        <Button onClick={() => setFarmDialogOpen(true)}>
          <PlusCircle className="mr-2 h-4 w-4" /> Add Your Farm
        </Button>
        <FarmDialog
            isOpen={isFarmDialogOpen}
            setIsOpen={setFarmDialogOpen}
        />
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
      {farm && (
        <FieldDialog
          isOpen={isFieldDialogOpen}
          setIsOpen={setFieldDialogOpen}
          farmId={farm.id}
          field={selectedField}
          onDelete={handleDeleteFieldRequest}
        />
      )}
      {farm && (
        <HarvestDialog
            isOpen={isHarvestDialogOpen}
            setIsOpen={setHarvestDialogOpen}
            farmId={farm.id}
            harvest={selectedHarvest}
        />
       )}
       <AlertDialog open={isDeleteAlertOpen} onOpenChange={setDeleteAlertOpen}>
            <AlertDialogContent>
                <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete this field from your farm.
                </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setSelectedField(null)}>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteField}>Continue</AlertDialogAction>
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
              <p className="font-medium">{farm?.name}</p>
            </div>
            <div>
              <p className="text-muted-foreground">{t('farm.owner')}</p>
              <p className="font-medium">{farm?.owner}</p>
            </div>
            <div>
              <p className="text-muted-foreground">{t('farm.location')}</p>
              <p className="font-medium">{farm?.location}</p>
            </div>
            <div>
              <p className="text-muted-foreground">{t('farm.totalSize')}</p>
              <p className="font-medium">{farm?.size} acres</p>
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
                  <TableRow><TableCell colSpan={5} className="text-center">Loading...</TableCell></TableRow>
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
                  <TableRow><TableCell colSpan={5} className="text-center">Loading...</TableCell></TableRow>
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
