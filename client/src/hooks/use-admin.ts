import { useState, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { api } from '@shared/routes';
import { z } from 'zod';

const STORAGE_KEY = 'storm_admin_key';

export function useAdmin() {
  const [adminKey, setAdminKey] = useState<string | null>(() => 
    localStorage.getItem(STORAGE_KEY)
  );

  const isAdmin = !!adminKey;

  const verifyMutation = useMutation({
    mutationFn: async (password: string) => {
      const res = await fetch(api.admin.verify.path, {
        method: api.admin.verify.method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      
      if (!res.ok) {
        throw new Error('Invalid password');
      }
      
      return res.json();
    },
    onSuccess: (_, password) => {
      localStorage.setItem(STORAGE_KEY, password);
      setAdminKey(password);
    }
  });

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setAdminKey(null);
  };

  return {
    isAdmin,
    adminKey,
    verify: verifyMutation.mutateAsync,
    isVerifying: verifyMutation.isPending,
    logout
  };
}
