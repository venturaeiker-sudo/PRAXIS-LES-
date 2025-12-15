import { supabase } from './supabase';
import { AIReport } from '@/types';

export const AIReportService = {
    /**
     * Fetches the most recent completed AI report for the firm.
     */
    async getLatestReport(firmId: string): Promise<AIReport | null> {
        const { data, error } = await supabase
            .from('ai_reports')
            .select('*')
            .eq('firm_id', firmId)
            .order('created_at', { ascending: false })
            .limit(1)
            .single();

        if (error) {
            if (error.code === 'PGRST116') return null; // No rows found
            console.error('Error fetching AI report:', error);
            throw error;
        }

        return data as AIReport;
    },

    /**
     * Triggers the generation of a new AI report via Edge Function.
     */
    async generateReport(firmId: string): Promise<{ reportId: string }> {
        const { data, error } = await supabase.functions.invoke('generate-ai-report', {
            body: { firmId },
        });

        if (error) {
            console.error('Error invoking generate-ai-report:', error);
            throw error;
        }

        return data;
    },

    /**
     * Subscribes to changes on the specific report to update the UI in real-time.
     */
    subscribeToReport(reportId: string, onUpdate: (report: AIReport) => void) {
        return supabase
            .channel(`report-${reportId}`)
            .on(
                'postgres_changes',
                {
                    event: 'UPDATE',
                    schema: 'public',
                    table: 'ai_reports',
                    filter: `id=eq.${reportId}`,
                },
                (payload) => {
                    onUpdate(payload.new as AIReport);
                }
            )
            .subscribe();
    }
};
