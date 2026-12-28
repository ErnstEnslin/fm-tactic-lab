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
      admin_users: {
        Row: {
          user_id: string
        }
        ComputedFields: never
        Insert: {
          user_id: string
        }
        Update: {
          user_id?: string
        }
        Relationships: []
      }
      checkpoints: {
        Row: {
          checkpoint_type: string
          contains_post_dismissal: boolean
          goals_against: number | null
          goals_for: number | null
          id: string
          label: string
          league_position: number | null
          matches_played: number | null
          notes: string | null
          points: number | null
          run_id: string
          xg: number | null
          xga: number | null
          xpoints: number | null
        }
        ComputedFields: never
        Insert: {
          checkpoint_type: string
          contains_post_dismissal?: boolean
          goals_against?: number | null
          goals_for?: number | null
          id?: string
          label: string
          league_position?: number | null
          matches_played?: number | null
          notes?: string | null
          points?: number | null
          run_id: string
          xg?: number | null
          xga?: number | null
          xpoints?: number | null
        }
        Update: {
          checkpoint_type?: string
          contains_post_dismissal?: boolean
          goals_against?: number | null
          goals_for?: number | null
          id?: string
          label?: string
          league_position?: number | null
          matches_played?: number | null
          notes?: string | null
          points?: number | null
          run_id?: string
          xg?: number | null
          xga?: number | null
          xpoints?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "checkpoints_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "runs"
            referencedColumns: ["id"]
          },
        ]
      }
      configurations: {
        Row: {
          changed_instructions: string | null
          id: string
          is_baseline: boolean
          name: string
          notes: string | null
          project_id: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          changed_instructions?: string | null
          id?: string
          is_baseline?: boolean
          name: string
          notes?: string | null
          project_id: string
          slug: string
        }
        Update: {
          changed_instructions?: string | null
          id?: string
          is_baseline?: boolean
          name?: string
          notes?: string | null
          project_id?: string
          slug?: string
        }
        Relationships: [
          {
            foreignKeyName: "configurations_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          club: string
          created_at: string
          game_version: string
          id: string
          league: string | null
          methodology: string | null
          provenance: string
          published: boolean
          season: string | null
          slug: string
          title: string
        }
        ComputedFields: never
        Insert: {
          club: string
          created_at?: string
          game_version: string
          id?: string
          league?: string | null
          methodology?: string | null
          provenance: string
          published?: boolean
          season?: string | null
          slug: string
          title: string
        }
        Update: {
          club?: string
          created_at?: string
          game_version?: string
          id?: string
          league?: string | null
          methodology?: string | null
          provenance?: string
          published?: boolean
          season?: string | null
          slug?: string
          title?: string
        }
        Relationships: []
      }
      runs: {
        Row: {
          configuration_id: string | null
          created_at: string
          dismissal_note: string | null
          experiment_comparison: string | null
          id: string
          interpretation: string | null
          notes: string | null
          project_id: string
          relegated: boolean | null
          run_number: number
          source_reference: string | null
          source_status: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          configuration_id?: string | null
          created_at?: string
          dismissal_note?: string | null
          experiment_comparison?: string | null
          id?: string
          interpretation?: string | null
          notes?: string | null
          project_id: string
          relegated?: boolean | null
          run_number: number
          source_reference?: string | null
          source_status?: string | null
          status: string
        }
        Update: {
          configuration_id?: string | null
          created_at?: string
          dismissal_note?: string | null
          experiment_comparison?: string | null
          id?: string
          interpretation?: string | null
          notes?: string | null
          project_id?: string
          relegated?: boolean | null
          run_number?: number
          source_reference?: string | null
          source_status?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "runs_project_id_configuration_id_fkey"
            columns: ["project_id", "configuration_id"]
            isOneToOne: false
            referencedRelation: "configurations"
            referencedColumns: ["project_id", "id"]
          },
          {
            foreignKeyName: "runs_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      save_run: { Args: { p_checkpoints: Json; p_run: Json }; Returns: string }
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
