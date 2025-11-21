'use client';
import { useState, useEffect, useMemo } from 'react';
import {
  onSnapshot,
  type Query,
  type DocumentData,
  type SnapshotOptions,
} from 'firebase/firestore';

export function useCollection(
  query: Query | null,
  options?: SnapshotOptions
) {
  const [data, setData] = useState<DocumentData[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const memoizedOptions = useMemo(() => options, []);

  useEffect(() => {
    if (!query) {
      setData(null);
      setLoading(false);
      return;
    }

    const unsubscribe = onSnapshot(
      query,
      (snapshot) => {
        const docs = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(memoizedOptions),
        }));
        
        setData(currentData => {
            if (JSON.stringify(currentData) !== JSON.stringify(docs)) {
                return docs;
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
  }, [query]);

  return { data, loading, error };
}
