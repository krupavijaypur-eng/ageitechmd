
'use client';

import { useState } from 'react';
import { Tractor, PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FarmDialog } from './farm-dialog';

export function WelcomeFarm() {
  const [isFarmDialogOpen, setFarmDialogOpen] = useState(false);

  return (
     <div className="flex flex-col items-center justify-center h-full text-center space-y-4 p-4">
        <Tractor className="w-16 h-16 text-muted-foreground" />
        <h2 className="text-2xl font-semibold">Welcome to Your Farm Dashboard</h2>
        <p className="text-muted-foreground">You haven't set up your farm yet. Get started by adding your farm details.</p>
        <Button onClick={() => setFarmDialogOpen(true)}>
            <PlusCircle className="mr-2 h-4 w-4" /> Add Your Farm
        </Button>
        <FarmDialog isOpen={isFarmDialogOpen} setIsOpen={setFarmDialogOpen} isFirstFarm={true} />
    </div>
  );
}
