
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
import { doc, setDoc, serverTimestamp, addDoc, collection } from 'firebase/firestore';
import { type Farm } from './page';
import { useToast } from '@/hooks/use-toast';
import { useEffect } from 'react';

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
      console.error('Error saving farm details: ', error);
      toast({ variant: 'destructive', title: 'Error', description: 'Could not save farm details.' });
    }
  };

  return (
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
                        <Input placeholder="e.g., Sunny Meadows" {...field} />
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
                        <Input placeholder="e.g., John Doe" {...field} />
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
                        <Input placeholder="e.g., California, USA" {...field} />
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
                        <Input type="number" placeholder="e.g., 150" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <DialogFooter className="flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsOpen(false)} className="w-full sm:w-auto">
                    Cancel
                </Button>
                <Button type="submit" className="w-full sm:w-auto">{farm ? 'Save Changes' : 'Create Farm'}</Button>
                </DialogFooter>
            </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
