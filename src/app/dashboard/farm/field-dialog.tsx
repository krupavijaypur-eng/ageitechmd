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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore, useUser } from '@/firebase';
import { doc, setDoc, addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { type Field } from './page';
import { useToast } from '@/hooks/use-toast';
import { Trash2 } from 'lucide-react';
import { useEffect } from 'react';


const formSchema = z.object({
  name: z.string().min(2, 'Field name must be at least 2 characters.'),
  size: z.coerce.number().positive('Size must be a positive number.'),
  crop: z.string().min(2, 'Crop name is required.'),
  status: z.enum(['Growing', 'Harvested', 'Planting', 'Fallow']),
});

type FieldDialogProps = {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  farmId: string;
  field?: Field | null;
  onDelete: (field: Field) => void;
};

export function FieldDialog({ isOpen, setIsOpen, farmId, field, onDelete }: FieldDialogProps) {
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      size: 0,
      crop: '',
      status: 'Fallow',
    }
  });

  useEffect(() => {
    if (isOpen) {
      if (field) {
        form.reset({
          name: field.name || '',
          size: field.size || 0,
          crop: field.crop || '',
          status: field.status as any || 'Fallow',
        });
      } else {
          form.reset({
              name: '',
              size: 0,
              crop: '',
              status: 'Fallow',
          })
      }
    }
  }, [field, form, isOpen]);


  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!firestore || !farmId || !user) return;

    try {
      if (field) {
        // Update existing field
        const fieldRef = doc(firestore, 'users', user.uid, 'farms', farmId, 'fields', field.id);
        await setDoc(fieldRef, values, { merge: true });
        toast({ title: 'Field Updated', description: 'The field details have been successfully updated.' });
      } else {
        // Create new field
        await addDoc(collection(firestore, 'users', user.uid, 'farms', farmId, 'fields'), {
          ...values,
          createdAt: serverTimestamp(),
        });
        toast({ title: 'Field Added', description: 'A new field has been added to your farm.' });
      }
      setIsOpen(false);
    } catch (error) {
      console.error('Error saving field: ', error);
      toast({ variant: 'destructive', title: 'Error', description: 'Could not save the field.' });
    }
  };


  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{field ? 'Edit Field' : 'Add New Field'}</DialogTitle>
          <DialogDescription>
            {field ? 'Update the details for this field.' : 'Enter the details for the new field.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Field Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., North Field" {...field} />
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
                  <FormLabel>Size (acres)</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="e.g., 50" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="crop"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Current Crop</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Tomatoes" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Planting">Planting</SelectItem>
                      <SelectItem value="Growing">Growing</SelectItem>
                      <SelectItem value="Harvested">Harvested</SelectItem>
                      <SelectItem value="Fallow">Fallow</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter className="pt-4">
                <div className="flex items-center justify-end w-full flex-col-reverse sm:flex-row sm:gap-2">
                    {field && (
                         <Button type="button" variant="destructive" className="w-full sm:w-auto sm:mr-auto mt-2 sm:mt-0" onClick={() => onDelete(field)}>
                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                        </Button>
                    )}
                    <Button type="button" variant="outline" onClick={() => setIsOpen(false)} className="w-full sm:w-auto mt-2 sm:mt-0">
                        Cancel
                    </Button>
                    <Button type="submit" className="w-full sm:w-auto">{field ? 'Save Changes' : 'Add Field'}</Button>
                </div>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}