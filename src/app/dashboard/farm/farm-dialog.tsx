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
import { useFirestore, useUser } from '@/firebase';
import { doc, collection } from 'firebase/firestore';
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
import { setDocumentNonBlocking, addDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';

const formSchema = z.object({
  name: z.string().min(1, 'Farm name is required.'),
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
  const { user } = useUser();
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
              owner: user?.displayName || '',
              location: '',
              size: 0,
          })
      }
    }
  }, [farm, form, isOpen, user]);


  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!firestore || !user) {
      toast({
        variant: "destructive",
        title: "Session Error",
        description: "Please wait while we initialize your secure session."
      });
      return;
    }
    
    setIsSubmitting(true);

    try {
      // Ensure user profile exists
      if (isFirstFarm) {
        const userRef = doc(firestore, 'users', user.uid);
        setDocumentNonBlocking(userRef, {
          id: user.uid,
          name: user.displayName || 'Anonymous Farmer',
          contactEmail: user.email || '',
        }, { merge: true });
      }

      if (farm) {
          const farmRef = doc(firestore, 'users', user.uid, 'farms', farm.id);
          setDocumentNonBlocking(farmRef, values, { merge: true });
          toast({ title: 'Farm Updated', description: 'Your farm details have been updated.' });
      } else {
          const farmData = { 
            ...values, 
            farmerId: user.uid, 
            createdAt: new Date().toISOString()
          };
          addDocumentNonBlocking(collection(firestore, 'users', user.uid, 'farms'), farmData);
          toast({ title: 'Farm Registered', description: 'Your new farm has been registered.' });
      }
      setIsOpen(false);
    } catch (e) {
      console.error(e);
      toast({
        variant: "destructive",
        title: "Error",
        description: "An unexpected error occurred while saving your farm."
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = () => {
    if (!firestore || !farm || !user) return;

    const farmRef = doc(firestore, 'users', user.uid, 'farms', farm.id);
    deleteDocumentNonBlocking(farmRef);
    toast({ title: 'Farm Deleted', description: 'Your farm has been removed.' });
    setIsOpen(false);
    setDeleteAlertOpen(false);
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{farm ? 'Edit Farm' : 'Register New Farm'}</DialogTitle>
            <DialogDescription>
              {farm ? 'Update your farm assets.' : 'Enter details to start managing your farm fields and harvests.'}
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
                          <Input placeholder="e.g. Green Valley Farm" {...field} />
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
                          <Input placeholder="Enter registered owner" {...field} />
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
                          <Input placeholder="e.g. Nagpur, Maharashtra" {...field} />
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
                      <FormLabel>Size (Acres)</FormLabel>
                      <FormControl>
                          <Input type="number" step="0.1" placeholder="e.g. 5.5" {...field} />
                      </FormControl>
                      <FormMessage />
                      </FormItem>
                  )}
                  />
                  <DialogFooter className="flex-col sm:flex-row gap-2 pt-4">
                  {farm && (
                      <Button type="button" variant="destructive" className="w-full sm:w-auto sm:mr-auto" onClick={() => setDeleteAlertOpen(true)}>
                          <Trash2 className="mr-2 h-4 w-4" /> Delete Farm
                      </Button>
                  )}
                  <div className="flex flex-col-reverse sm:flex-row gap-2 w-full sm:w-auto">
                      <Button type="button" variant="outline" onClick={() => setIsOpen(false)} className="w-full sm:w-auto">
                          Cancel
                      </Button>
                      <Button type="submit" className="w-full sm:w-auto" disabled={isSubmitting}>
                        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {farm ? 'Save Changes' : 'Register Farm'}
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
                  This action cannot be undone. This will permanently delete your farm and all associated field and harvest records.
              </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete permanently</AlertDialogAction>
              </AlertDialogFooter>
          </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
