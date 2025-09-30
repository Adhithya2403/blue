import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface Credit {
  id: string;
  project_id: string | null;
  token_id: number | null;
  credits_amount: number | null;
  token_contract: string | null;
  vintage: string | null;
  minted_to: string | null;
  tx_hash: string | null;
  created_at: string | null;
}

export const useCredits = () => {
  const [credits, setCredits] = useState<Credit[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchCredits = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('credits')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCredits(data || []);
    } catch (error) {
      console.error('Error fetching credits:', error);
      toast({
        title: "Error",
        description: "Failed to fetch credits",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const mintCredits = async (projectId: string, amount: number) => {
    try {
      const { data, error } = await supabase
        .from('credits')
        .insert([{
          project_id: projectId,
          credits_amount: amount,
          vintage: new Date().getFullYear().toString(),
        }])
        .select()
        .single();

      if (error) throw error;
      
      setCredits(prev => [data, ...prev]);
      toast({
        title: "Success",
        description: `${amount} carbon credits minted successfully`,
      });
      
      return { success: true, data };
    } catch (error) {
      console.error('Error minting credits:', error);
      toast({
        title: "Error",
        description: "Failed to mint credits",
        variant: "destructive",
      });
      return { success: false, error };
    }
  };

  useEffect(() => {
    fetchCredits();
  }, []);

  return {
    credits,
    loading,
    fetchCredits,
    mintCredits,
  };
};