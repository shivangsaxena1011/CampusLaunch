import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { UserRole } from '../types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseUrl.startsWith('https://') &&
    !supabaseUrl.includes('your-project-id') &&
    supabaseAnonKey &&
    supabaseAnonKey.length > 20 &&
    !supabaseAnonKey.includes('your-anon-key')
);

export const isProductionEnvironment = import.meta.env.VITE_APP_ENV === 'production';

let client: SupabaseClient | null = null;

if (isSupabaseConfigured) {
  try {
    client = createClient(supabaseUrl!, supabaseAnonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  } catch (err) {
    console.error('[CampusLaunch] Failed to initialize Supabase client:', err);
    client = null;
  }
}

export const supabase = client;

// Service helper methods for Supabase queries when configured
export async function fetchUserRoleFromDatabase(userId: string): Promise<UserRole | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', userId)
      .maybeSingle();

    if (error || !data) return null;
    return data.role as UserRole;
  } catch {
    return null;
  }
}

export async function logModerationAudit(
  adminId: string,
  adminName: string,
  action: string,
  targetId: string,
  targetType: string,
  notes?: string
) {
  if (!supabase) return;
  try {
    await supabase.from('moderation_audit_logs').insert([
      {
        admin_id: adminId,
        action,
        target_id: targetId,
        target_type: targetType,
        notes,
        metadata: { admin_name: adminName },
      },
    ]);
  } catch (err) {
    console.error('Failed to log moderation audit:', err);
  }
}
