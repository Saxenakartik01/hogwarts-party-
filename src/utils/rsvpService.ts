export type HouseName = 'Gryffindor' | 'Slytherin' | 'Ravenclaw' | 'Hufflepuff';
export type AttendanceStatus = 'attending' | 'declined';

export interface RsvpPayload {
  guest_name: string;
  house: HouseName;
  attendance: AttendanceStatus;
  guest_count: number;
  dietary_preferences: string;
  special_message: string;
}

export interface RsvpRecord extends RsvpPayload {
  id: string;
  created_at: string;
}

const STORAGE_KEY = 'magical_celebration_rsvp_ledger_v1';

export function validateRsvp(payload: RsvpPayload): Record<string, string> {
  const errors: Record<string, string> = {};
  const name = payload.guest_name.trim();

  if (!name) {
    errors.guest_name = 'Please inscribe your full name upon the parchment.';
  } else if (name.length < 2) {
    errors.guest_name = 'Your wizarding name must be at least 2 characters.';
  } else if (name.length > 80) {
    errors.guest_name = 'Please keep your name under 80 characters.';
  }

  const validHouses: HouseName[] = ['Gryffindor', 'Slytherin', 'Ravenclaw', 'Hufflepuff'];
  if (!validHouses.includes(payload.house)) {
    errors.house = 'Please select your Hogwarts House.';
  }

  if (payload.attendance !== 'attending' && payload.attendance !== 'declined') {
    errors.attendance = 'Please indicate whether you shall attend the celebration.';
  }

  if (payload.attendance === 'attending') {
    if (!Number.isInteger(payload.guest_count) || payload.guest_count < 1 || payload.guest_count > 6) {
      errors.guest_count = 'Number of guests must be between 1 and 6.';
    }
  }

  if (payload.special_message.length > 500) {
    errors.special_message = 'Your owl post message may not exceed 500 characters.';
  }

  return errors;
}

export function getSavedRsvps(): RsvpRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function submitRsvp(payload: RsvpPayload): Promise<RsvpRecord> {
  // Server-style sanitization & validation
  const sanitized: RsvpPayload = {
    guest_name: payload.guest_name.trim().replace(/\s+/g, ' '),
    house: payload.house,
    attendance: payload.attendance,
    guest_count: payload.attendance === 'attending' ? Math.max(1, Math.min(6, Number(payload.guest_count) || 1)) : 0,
    dietary_preferences: payload.dietary_preferences.trim().slice(0, 160),
    special_message: payload.special_message.trim().slice(0, 500),
  };

  const errors = validateRsvp(sanitized);
  if (Object.keys(errors).length > 0) {
    const firstError = Object.values(errors)[0];
    throw new Error(firstError);
  }

  // Duplicate submission protection
  const existing = getSavedRsvps();
  const normalizedName = sanitized.guest_name.toLowerCase();
  const duplicate = existing.find(
    (entry) => entry.guest_name.trim().toLowerCase() === normalizedName
  );
  if (duplicate) {
    throw new Error(
      `An owl carrying the reply for "${sanitized.guest_name}" has already departed for the castle.`
    );
  }

  const record: RsvpRecord = {
    id: `owl-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    ...sanitized,
    created_at: new Date().toISOString(),
  };

  // Optional Supabase REST persistence if environment variables are supplied at build time
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

  if (supabaseUrl && supabaseAnonKey) {
    const response = await fetch(`${supabaseUrl}/rest/v1/rsvps`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${supabaseAnonKey}`,
        Prefer: 'return=representation',
      },
      body: JSON.stringify(record),
    });

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      throw new Error(text || 'The Ministry Owl Post encountered a magical storm. Please try again.');
    }
  } else {
    // Realistic network/owl-seal dispatch delay
    await new Promise((resolve) => setTimeout(resolve, 650));
  }

  // Persist to local Owl Post Ledger
  try {
    const updated = [record, ...existing];
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors
  }

  return record;
}
