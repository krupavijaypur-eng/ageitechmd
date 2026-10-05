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
import { type Harvest } from './page';
import { useToast } from '@/hooks/use-toast';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { CalendarIcon, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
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
import { useState, useEffect } from 'react';
import { setDocumentNonBlocking, addDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';

const formSchema = z.object({
  crop: z.string().min(2, 'Crop name is required.'),
  quantity: z.coerce.number().positive('Quantity must be a positive number.'),
  unit: z.string().min(1, 'Unit is required.'),
  date: z.date({
    required_error: 'A harvest date is required.',
  }),
  quality: z.string().min(1, 'Quality grade is required.'),
});

type HarvestDialogProps = {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  farmId: string;
  harvest?: Harvest | null;
};

export function HarvestDialog({ isOpen, setIsOpen, farmId, harvest }: HarvestDialogProps) {
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const [isDeleteAlertOpen, setDeleteAlertOpen] = useState(false);

  // Use a static date for default values to prevent SSR hydration mismatch
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
        crop: '',
        quantity: 0,
        unit: 'Quintals',
        date: new Date('2025-01-01'), 
        quality: 'A-Grade',
    }
  });

  useEffect(() => {
    if (isOpen) {
        if (harvest) {
            form.reset({
                crop: harvest.crop || '',
                quantity: harvest.quantity || 0,
                unit: harvest.unit || 'Quintals',
                date: harvest.date ? new Date(harvest.date) : new Date(),
                quality: harvest.quality || 'A-Grade',
            });
        } else {
            form.reset({
                crop: '',
                quantity: 0,
                unit: 'Quintals',
                date: new Date(),
                quality: 'A-Grade',
            });
        }
    }
  }, [harvest, form, isOpen]);


  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!firestore || !farmId || !user) return;

    const dataToSave = {
        ...values,
        date: values.date.toISOString().split('T')[0],
    };

    if (harvest) {
      const harvestRef = doc(firestore, 'users', user.uid, 'farms', farmId, 'harvests', harvest.id);
      setDocumentNonBlocking(harvestRef, dataToSave, { merge: true });
      toast({ title: 'Harvest Updated', description: 'Harvest record saved.' });
    } else {
      const harvestsRef = collection(firestore, 'users', user.uid, 'farms', farmId, 'harvests');
      addDocumentNonBlocking(harvestsRef, dataToSave);
      toast({ title: 'Harvest Added', description: 'New harvest record added.' });
    }
    setIsOpen(false);
  };

  const handleDelete = () => {
    if (!firestore || !farmId || !harvest || !user) return;

    const harvestRef = doc(firestore, 'users', user.uid, 'farms', farmId, 'harvests', harvest.id);
    deleteDocumentNonBlocking(harvestRef);
    toast({ title: 'Harvest Deleted', description: 'Harvest record removed.' });
    setIsOpen(false);
    setDeleteAlertOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{harvest ? 'Edit Harvest' : 'Add Harvest Record'}</DialogTitle>
          <DialogDescription>
            {harvest ? 'Update this harvest record.' : 'Log a new harvest to track your farm yields.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
             <FormField
              control={form.control}
              name="crop"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Crop</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Wheat" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                control={form.control}
                name="quantity"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Quantity</FormLabel>
                    <FormControl>
                        <Input type="number" step="0.1" placeholder="e.g., 50" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="unit"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Unit</FormLabel>
                    <FormControl>
                        <Input placeholder="e.g., Quintals" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                 <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                    <FormItem className="flex flex-col">
                    <FormLabel>Harvest Date</FormLabel>
                    <Popover>
                        <PopoverTrigger asChild>
                        <FormControl>
                            <Button
                            variant={"outline"}
                            className={cn(
                                "w-full pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                            )}
                            >
                            {field.value ? (
                                format(field.value, "PPP")
                            ) : (
                                <span>Pick a date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                        </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) =>
                                date > new Date() || date < new Date("1900-01-01")
                            }
                            initialFocus
                        />
                        </PopoverContent>
                    </Popover>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="quality"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Quality</FormLabel>
                    <FormControl>
                        <Input placeholder="e.g., A-Grade" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
            </div>
            <DialogFooter className="pt-4">
              <div className="flex items-center justify-end w-full flex-col-reverse sm:flex-row sm:gap-2">
                {harvest && (
                    <AlertDialog open={isDeleteAlertOpen} onOpenChange={setDeleteAlertOpen}>
                        <Button type="button" variant="destructive" className="w-full sm:w-auto sm:mr-auto mt-2 sm:mt-0" onClick={() => setDeleteAlertOpen(true)}>
                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                        </Button>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This will permanently delete this harvest record.
                            </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                            <AlertDialogCancel onClick={() => setDeleteAlertOpen(false)}>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                )}
                <Button type="button" variant="outline" onClick={() => setIsOpen(false)}  className="w-full sm:w-auto">
                    Cancel
                </Button>
                <Button type="submit" className="w-full sm:w-auto">{harvest ? 'Save Changes' : 'Add Record'}</Button>
              </div>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
