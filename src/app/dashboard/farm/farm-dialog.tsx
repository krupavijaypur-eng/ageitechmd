
'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore } from '@/firebase';
import { doc, setDoc, serverTimestamp, addDoc, collection, deleteDoc } from 'firebase/firestore';
import { type Farm } from './page';
import { useToast } from '@/hooks/use-toast';
import { useEffect, useState } from 'react';
import { useTranslation } from '@/hooks/use-translation';
import { Trash2, Loader2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const formSchema = z.object({
  name: z.string().min(2, 'Farm name must be at least 2 characters.'),
  owner: z.string().min(2, 'Owner name must be at least 2 characters.'),
  location: z.string().min(2, 'Location is required.'),
  size: z.coerce.number().positive('Size must be a positive number.'),
});

type FarmDialogProps = {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  farm?: Farm | null;
  isFirstFarm?: boolean;
};

export function FarmDialog({ isOpen, setIsOpen, farm, isFirstFarm = false }: FarmDialogProps) {
  const firestore = useFirestore();
  const { toast } = useToast();
  const { t } = useTranslation();
  const [isDeleteAlertOpen, setDeleteAlertOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
        name: '',
        owner: '',
        location: '',
        size: 0,
    }
  });

  useEffect(() => {
    if (isOpen) {
      if (farm) {
        form.reset({
          name: farm.name || '',
          owner: farm.owner || '',
          location: farm.location || '',
          size: farm.size || 0,
        });
      } else {
          form.reset({
              name: '',
              owner: '',
              location: '',
              size: 0,
          })
      }
    }
  }, [farm, form, isOpen]);


  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!firestore) return;
    setIsSubmitting(true);

    try {
      if (farm) {
        // Update existing farm
        const farmRef = doc(firestore, 'farms', farm.id);
        await setDoc(farmRef, values, { merge: true });
        toast({ title: 'Farm Updated', description: 'Your farm details have been successfully updated.' });
      } else {
        // Create new farm
        const farmData = { ...values, createdAt: serverTimestamp() };
        await addDoc(collection(firestore, 'farms'), farmData);
        toast({ title: 'Farm Created', description: 'Your farm has been successfully created.' });
      }
      setIsOpen(false);
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Could not save farm details.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!firestore || !farm) return;

    try {
        const farmRef = doc(firestore, 'farms', farm.id);
        await deleteDoc(farmRef);
        toast({ title: 'Farm Deleted', description: 'Your farm has been successfully deleted.' });
        setIsOpen(false);
    } catch (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not delete the farm.' });
    } finally {
        setDeleteAlertOpen(false);
    }
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{farm ? 'Edit Farm Details' : 'Add Your Farm'}</DialogTitle>
            <DialogDescription>
              {farm ? 'Update the details of your farm.' : 'Enter the details of your farm to get started.'}
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                      <FormItem>
                      <FormLabel>Farm Name</FormLabel>
                      <FormControl>
                          <Input placeholder="Enter farm name" {...field} />
                      </FormControl>
                      <FormMessage />
                      </FormItem>
                  )}
                  />
                  <FormField
                  control={form.control}
                  name="owner"
                  render={({ field }) => (
                      <FormItem>
                      <FormLabel>Owner Name</FormLabel>
                      <FormControl>
                          <Input placeholder="Enter owner name" {...field} />
                      </FormControl>
                      <FormMessage />
                      </FormItem>
                  )}
                  />
                  <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                      <FormItem>
                      <FormLabel>Location</FormLabel>
                      <FormControl>
                          <Input placeholder="e.g., Dharwad, Karnataka" {...field} />
                      </FormControl>
                      <FormMessage />
                      </FormItem>
                  )}
                  />
                  <FormField
                  control={form.control}
                  name="size"
                  render={({ field }) => (
                      <FormItem>
                      <FormLabel>Size (in acres)</FormLabel>
                      <FormControl>
                          <Input type="number" placeholder="e.g., 5" {...field} />
                      </FormControl>
                      <FormMessage />
                      </FormItem>
                  )}
                  />
                  <DialogFooter className="flex-col sm:flex-row gap-2 pt-4">
                  {farm && (
                      <Button type="button" variant="destructive" className="w-full sm:w-auto sm:mr-auto" onClick={() => setDeleteAlertOpen(true)}>
                          <Trash2 className="mr-2 h-4 w-4" /> {t('farm.deleteFarm')}
                      </Button>
                  )}
                  <div className="flex flex-col-reverse sm:flex-row gap-2 w-full sm:w-auto">
                      <Button type="button" variant="outline" onClick={() => setIsOpen(false)} className="w-full sm:w-auto">
                          Cancel
                      </Button>
                      <Button type="submit" className="w-full sm:w-auto" disabled={isSubmitting}>
                        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {farm ? 'Save Changes' : 'Create Farm'}
                      </Button>
                  </div>
                  </DialogFooter>
              </form>
          </Form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isDeleteAlertOpen} onOpenChange={setDeleteAlertOpen}>
          <AlertDialogContent>
              <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete your farm and all its associated data (fields, harvests).
              </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete}>Continue</AlertDialogAction>
              </AlertDialogFooter>
          </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
