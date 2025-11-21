'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  onSnapshot,
  type DocumentReference,
  type DocumentData,
  type SnapshotOptions,
} from 'firebase/firestore';

export function useDoc(
  docRef: DocumentReference | null,
  options?: SnapshotOptions
) {
  const [data, setData] = useState<DocumentData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const memoizedOptions = useMemo(() => options, []);

  useEffect(() => {
    if (!docRef) {
      setData(null);
      setLoading(false);
      return;
    }

    const unsubscribe = onSnapshot(
      docRef,
      (snapshot) => {
        let docData: DocumentData | null = null;
        if (snapshot.exists()) {
          docData = { id: snapshot.id, ...snapshot.data(memoizedOptions) };
        }
        
        setData(currentData => {
            if (JSON.stringify(currentData) !== JSON.stringify(docData)) {
                return docData;
            }
            return currentData;
        });

        setLoading(false);
      },
      (err) => {
        console.error(err);
        setError(err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [docRef]);

  return { data, loading, error };
}
