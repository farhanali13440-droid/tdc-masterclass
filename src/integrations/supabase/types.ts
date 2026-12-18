export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      coupons: {
        Row: {
          active: boolean
          code: string
          created_at: string
          discount_percent: number
          expires_at: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          code: string
          created_at?: string
          discount_percent: number
          expires_at?: string | null
          id?: string
        }
        Update: {
          active?: boolean
          code?: string
          created_at?: string
          discount_percent?: number
          expires_at?: string | null
          id?: string
        }
        Relationships: []
      }
      ghl_sync_events: {
        Row: {
          attempts: number
          created_at: string
          event_type: string
          ghl_contact_id: string | null
          id: string
          last_error: string | null
          locked_until: string | null
          registration_id: string
          sent_at: string | null
          source_url: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          created_at?: string
          event_type: string
          ghl_contact_id?: string | null
          id?: string
          last_error?: string | null
          locked_until?: string | null
          registration_id: string
          sent_at?: string | null
          source_url?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          created_at?: string
          event_type?: string
          ghl_contact_id?: string | null
          id?: string
          last_error?: string | null
          locked_until?: string | null
          registration_id?: string
          sent_at?: string | null
          source_url?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ghl_sync_events_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "masterclass_registrations"
            referencedColumns: ["id"]
          },
        ]
      }
      giveaway_applications: {
        Row: {
          age: number | null
          biggest_challenges: string[]
          campaign: string
          city: string
          commitment: string
          consent: boolean
          created_at: string
          diabetes_duration: string
          diabetes_type: string
          full_name: string
          gender: string | null
          hba1c: string
          id: string
          join_if_not_winner: string
          last_sugar_reading: string | null
          medication: string
          source_url: string | null
          utm: Json | null
          whatsapp: string
          whatsapp_normalized: string
          why_select_you: string
        }
        ComputedFields: never
        Insert: {
          age?: number | null
          biggest_challenges?: string[]
          campaign?: string
          city: string
          commitment: string
          consent?: boolean
          created_at?: string
          diabetes_duration: string
          diabetes_type: string
          full_name: string
          gender?: string | null
          hba1c?: string
          id?: string
          join_if_not_winner: string
          last_sugar_reading?: string | null
          medication: string
          source_url?: string | null
          utm?: Json | null
          whatsapp: string
          whatsapp_normalized: string
          why_select_you: string
        }
        Update: {
          age?: number | null
          biggest_challenges?: string[]
          campaign?: string
          city?: string
          commitment?: string
          consent?: boolean
          created_at?: string
          diabetes_duration?: string
          diabetes_type?: string
          full_name?: string
          gender?: string | null
          hba1c?: string
          id?: string
          join_if_not_winner?: string
          last_sugar_reading?: string | null
          medication?: string
          source_url?: string | null
          utm?: Json | null
          whatsapp?: string
          whatsapp_normalized?: string
          why_select_you?: string
        }
        Relationships: []
      }
      masterclass_registrations: {
        Row: {
          age: number | null
          amount_pkr: number
          checkout_token: string | null
          city: string
          coupon_code: string | null
          created_at: string
          diabetes_type: string | null
          discount_amount_pkr: number
          email: string
          full_name: string
          has_diabetes: string | null
          id: string
          lead_status: string
          learning_goal: string | null
          original_amount_pkr: number
          payment_proof_path: string
          payment_status: string
          payment_submitted_at: string | null
          registration_status: string
          status: string
          whatsapp: string
        }
        ComputedFields: never
        Insert: {
          age?: number | null
          amount_pkr?: number
          checkout_token?: string | null
          city: string
          coupon_code?: string | null
          created_at?: string
          diabetes_type?: string | null
          discount_amount_pkr?: number
          email: string
          full_name: string
          has_diabetes?: string | null
          id?: string
          lead_status?: string
          learning_goal?: string | null
          original_amount_pkr?: number
          payment_proof_path: string
          payment_status?: string
          payment_submitted_at?: string | null
          registration_status?: string
          status?: string
          whatsapp: string
        }
        Update: {
          age?: number | null
          amount_pkr?: number
          checkout_token?: string | null
          city?: string
          coupon_code?: string | null
          created_at?: string
          diabetes_type?: string | null
          discount_amount_pkr?: number
          email?: string
          full_name?: string
          has_diabetes?: string | null
          id?: string
          lead_status?: string
          learning_goal?: string | null
          original_amount_pkr?: number
          payment_proof_path?: string
          payment_status?: string
          payment_submitted_at?: string | null
          registration_status?: string
          status?: string
          whatsapp?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
