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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      categories: {
        Row: {
          catalog_label: string
          code: string
          label: string
          position: number
        }
        ComputedFields: never
        Insert: {
          catalog_label: string
          code: string
          label: string
          position: number
        }
        Update: {
          catalog_label?: string
          code?: string
          label?: string
          position?: number
        }
        Relationships: []
      }
      edu_admins: {
        Row: {
          granted_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          granted_at?: string
          user_id: string
        }
        Update: {
          granted_at?: string
          user_id?: string
        }
        Relationships: []
      }
      events: {
        Row: {
          description: string | null
          editorial_status: string
          ends_at: string | null
          ends_on: string | null
          extra_id: string
          id: string
          location: string | null
          name: string
          position: number
          starts_at: string | null
          starts_on: string | null
          time_label: string | null
          time_zone: string
          url: string | null
          visibility: string
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          editorial_status?: string
          ends_at?: string | null
          ends_on?: string | null
          extra_id: string
          id?: string
          location?: string | null
          name: string
          position: number
          starts_at?: string | null
          starts_on?: string | null
          time_label?: string | null
          time_zone?: string
          url?: string | null
          visibility?: string
        }
        Update: {
          description?: string | null
          editorial_status?: string
          ends_at?: string | null
          ends_on?: string | null
          extra_id?: string
          id?: string
          location?: string | null
          name?: string
          position?: number
          starts_at?: string | null
          starts_on?: string | null
          time_label?: string | null
          time_zone?: string
          url?: string | null
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "events_extra_id_fkey"
            columns: ["extra_id"]
            isOneToOne: false
            referencedRelation: "extras"
            referencedColumns: ["id"]
          },
        ]
      }
      extra_areas: {
        Row: {
          extra_id: string
          id: string
          label: string
          position: number
        }
        ComputedFields: never
        Insert: {
          extra_id: string
          id?: string
          label: string
          position: number
        }
        Update: {
          extra_id?: string
          id?: string
          label?: string
          position?: number
        }
        Relationships: [
          {
            foreignKeyName: "extra_areas_extra_id_fkey"
            columns: ["extra_id"]
            isOneToOne: false
            referencedRelation: "extras"
            referencedColumns: ["id"]
          },
        ]
      }
      extra_contacts: {
        Row: {
          extra_id: string
          featured: boolean
          id: string
          name: string
          position: number
          type: string
          url: string
        }
        ComputedFields: never
        Insert: {
          extra_id: string
          featured?: boolean
          id?: string
          name: string
          position: number
          type: string
          url: string
        }
        Update: {
          extra_id?: string
          featured?: boolean
          id?: string
          name?: string
          position?: number
          type?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "extra_contacts_extra_id_fkey"
            columns: ["extra_id"]
            isOneToOne: false
            referencedRelation: "extras"
            referencedColumns: ["id"]
          },
        ]
      }
      extra_interests: {
        Row: {
          extra_id: string
          interest_code: string
          position: number
        }
        ComputedFields: never
        Insert: {
          extra_id: string
          interest_code: string
          position: number
        }
        Update: {
          extra_id?: string
          interest_code?: string
          position?: number
        }
        Relationships: [
          {
            foreignKeyName: "extra_interests_extra_id_fkey"
            columns: ["extra_id"]
            isOneToOne: false
            referencedRelation: "extras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "extra_interests_interest_code_fkey"
            columns: ["interest_code"]
            isOneToOne: false
            referencedRelation: "interests"
            referencedColumns: ["code"]
          },
        ]
      }
      extra_profiles: {
        Row: {
          audience: string | null
          banner_filename: string | null
          extra_id: string
          founded: number | null
          location: string | null
          logo_filename: string | null
          meetings: string | null
          members: number | null
          participation_label: string | null
          participation_text: string | null
          participation_url: string | null
          updated_at: string
          workload: string | null
        }
        ComputedFields: never
        Insert: {
          audience?: string | null
          banner_filename?: string | null
          extra_id: string
          founded?: number | null
          location?: string | null
          logo_filename?: string | null
          meetings?: string | null
          members?: number | null
          participation_label?: string | null
          participation_text?: string | null
          participation_url?: string | null
          updated_at?: string
          workload?: string | null
        }
        Update: {
          audience?: string | null
          banner_filename?: string | null
          extra_id?: string
          founded?: number | null
          location?: string | null
          logo_filename?: string | null
          meetings?: string | null
          members?: number | null
          participation_label?: string | null
          participation_text?: string | null
          participation_url?: string | null
          updated_at?: string
          workload?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "extra_profiles_extra_id_fkey"
            columns: ["extra_id"]
            isOneToOne: true
            referencedRelation: "extras"
            referencedColumns: ["id"]
          },
        ]
      }
      extra_representatives: {
        Row: {
          extra_id: string
          granted_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          extra_id: string
          granted_at?: string
          user_id: string
        }
        Update: {
          extra_id?: string
          granted_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "extra_representatives_extra_id_fkey"
            columns: ["extra_id"]
            isOneToOne: false
            referencedRelation: "extras"
            referencedColumns: ["id"]
          },
        ]
      }
      extra_roles: {
        Row: {
          description: string | null
          extra_id: string
          icon: string | null
          id: string
          name: string
          position: number
          project: string | null
          requirements: string | null
          skills: string | null
          task: string | null
          tools: string | null
          training: string | null
          workload: string | null
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          extra_id: string
          icon?: string | null
          id?: string
          name: string
          position: number
          project?: string | null
          requirements?: string | null
          skills?: string | null
          task?: string | null
          tools?: string | null
          training?: string | null
          workload?: string | null
        }
        Update: {
          description?: string | null
          extra_id?: string
          icon?: string | null
          id?: string
          name?: string
          position?: number
          project?: string | null
          requirements?: string | null
          skills?: string | null
          task?: string | null
          tools?: string | null
          training?: string | null
          workload?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "extra_roles_extra_id_fkey"
            columns: ["extra_id"]
            isOneToOne: false
            referencedRelation: "extras"
            referencedColumns: ["id"]
          },
        ]
      }
      extra_units: {
        Row: {
          extra_id: string
          position: number
          unit_code: string
        }
        ComputedFields: never
        Insert: {
          extra_id: string
          position: number
          unit_code: string
        }
        Update: {
          extra_id?: string
          position?: number
          unit_code?: string
        }
        Relationships: [
          {
            foreignKeyName: "extra_units_extra_id_fkey"
            columns: ["extra_id"]
            isOneToOne: false
            referencedRelation: "extras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "extra_units_unit_code_fkey"
            columns: ["unit_code"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["code"]
          },
        ]
      }
      extras: {
        Row: {
          category: string
          category_code: string
          correction_url: string | null
          created_at: string
          description: string
          editorial_status: string
          id: string
          legacy_id: string
          name: string
          slug: string
          type_code: string
          updated_at: string
          verified_on: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          category_code: string
          correction_url?: string | null
          created_at?: string
          description: string
          editorial_status?: string
          id?: string
          legacy_id: string
          name: string
          slug: string
          type_code: string
          updated_at?: string
          verified_on?: string | null
        }
        Update: {
          category?: string
          category_code?: string
          correction_url?: string | null
          created_at?: string
          description?: string
          editorial_status?: string
          id?: string
          legacy_id?: string
          name?: string
          slug?: string
          type_code?: string
          updated_at?: string
          verified_on?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "extras_category_code_fkey"
            columns: ["category_code"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "extras_type_code_fkey"
            columns: ["type_code"]
            isOneToOne: false
            referencedRelation: "organization_types"
            referencedColumns: ["code"]
          },
        ]
      }
      interests: {
        Row: {
          catalog_label: string
          code: string
          label: string
          position: number
        }
        ComputedFields: never
        Insert: {
          catalog_label: string
          code: string
          label: string
          position: number
        }
        Update: {
          catalog_label?: string
          code?: string
          label?: string
          position?: number
        }
        Relationships: []
      }
      organization_types: {
        Row: {
          code: string
          label: string
        }
        ComputedFields: never
        Insert: {
          code: string
          label: string
        }
        Update: {
          code?: string
          label?: string
        }
        Relationships: []
      }
      profile_sections: {
        Row: {
          body: string | null
          extra_id: string
          id: string
          link_label: string | null
          position: number
          title: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          extra_id: string
          id?: string
          link_label?: string | null
          position: number
          title: string
          url?: string | null
        }
        Update: {
          body?: string | null
          extra_id?: string
          id?: string
          link_label?: string | null
          position?: number
          title?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profile_sections_extra_id_fkey"
            columns: ["extra_id"]
            isOneToOne: false
            referencedRelation: "extras"
            referencedColumns: ["id"]
          },
        ]
      }
      selection_processes: {
        Row: {
          description: string | null
          editorial_status: string
          ends_on: string | null
          extra_id: string
          id: string
          position: number
          starts_on: string | null
          title: string | null
          url: string | null
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          editorial_status?: string
          ends_on?: string | null
          extra_id: string
          id?: string
          position: number
          starts_on?: string | null
          title?: string | null
          url?: string | null
        }
        Update: {
          description?: string | null
          editorial_status?: string
          ends_on?: string | null
          extra_id?: string
          id?: string
          position?: number
          starts_on?: string | null
          title?: string | null
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "selection_processes_extra_id_fkey"
            columns: ["extra_id"]
            isOneToOne: false
            referencedRelation: "extras"
            referencedColumns: ["id"]
          },
        ]
      }
      units: {
        Row: {
          code: string
          kind: string
          label: string
        }
        ComputedFields: never
        Insert: {
          code: string
          kind: string
          label: string
        }
        Update: {
          code?: string
          kind?: string
          label?: string
        }
        Relationships: []
      }
      user_profiles: {
        Row: {
          created_at: string
          display_name: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          updated_at?: string
          user_id?: string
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
