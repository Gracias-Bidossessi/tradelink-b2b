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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      audit_logs: {
        Row: {
          action: string
          admin_id: string | null
          created_at: string
          details: Json | null
          id: string
          target_id: string | null
          target_type: string
        }
        Insert: {
          action: string
          admin_id?: string | null
          created_at?: string
          details?: Json | null
          id?: string
          target_id?: string | null
          target_type: string
        }
        Update: {
          action?: string
          admin_id?: string | null
          created_at?: string
          details?: Json | null
          id?: string
          target_id?: string | null
          target_type?: string
        }
        Relationships: []
      }
      buyer_requests: {
        Row: {
          budget: number | null
          country: string | null
          created_at: string
          description: string | null
          id: string
          product_type: string
          quantity: number
          status: Database["public"]["Enums"]["request_status"]
          updated_at: string
          user_id: string
        }
        Insert: {
          budget?: number | null
          country?: string | null
          created_at?: string
          description?: string | null
          id?: string
          product_type: string
          quantity: number
          status?: Database["public"]["Enums"]["request_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          budget?: number | null
          country?: string | null
          created_at?: string
          description?: string | null
          id?: string
          product_type?: string
          quantity?: number
          status?: Database["public"]["Enums"]["request_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      deals: {
        Row: {
          buyer_id: string
          buyer_request_id: string | null
          commission_amount: number | null
          commission_percent: number | null
          created_at: string
          deal_status: Database["public"]["Enums"]["deal_status"]
          id: string
          notes: string | null
          payment_status: string | null
          supplier_id: string
          supplier_offer_id: string | null
          updated_at: string
        }
        Insert: {
          buyer_id: string
          buyer_request_id?: string | null
          commission_amount?: number | null
          commission_percent?: number | null
          created_at?: string
          deal_status?: Database["public"]["Enums"]["deal_status"]
          id?: string
          notes?: string | null
          payment_status?: string | null
          supplier_id: string
          supplier_offer_id?: string | null
          updated_at?: string
        }
        Update: {
          buyer_id?: string
          buyer_request_id?: string | null
          commission_amount?: number | null
          commission_percent?: number | null
          created_at?: string
          deal_status?: Database["public"]["Enums"]["deal_status"]
          id?: string
          notes?: string | null
          payment_status?: string | null
          supplier_id?: string
          supplier_offer_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "deals_buyer_request_id_fkey"
            columns: ["buyer_request_id"]
            isOneToOne: false
            referencedRelation: "buyer_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_supplier_offer_id_fkey"
            columns: ["supplier_offer_id"]
            isOneToOne: false
            referencedRelation: "supplier_offers"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          attachment_type: string | null
          attachment_url: string | null
          created_at: string
          deal_id: string | null
          id: string
          message_text: string
          read_at: string | null
          receiver_id: string
          sender_id: string
        }
        Insert: {
          attachment_type?: string | null
          attachment_url?: string | null
          created_at?: string
          deal_id?: string | null
          id?: string
          message_text: string
          read_at?: string | null
          receiver_id: string
          sender_id: string
        }
        Update: {
          attachment_type?: string | null
          attachment_url?: string | null
          created_at?: string
          deal_id?: string | null
          id?: string
          message_text?: string
          read_at?: string | null
          receiver_id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          channel: Database["public"]["Enums"]["notification_channel"]
          created_at: string
          id: string
          message: string
          read_at: string | null
          status: Database["public"]["Enums"]["notification_status"]
          title: string
          user_id: string
        }
        Insert: {
          channel?: Database["public"]["Enums"]["notification_channel"]
          created_at?: string
          id?: string
          message: string
          read_at?: string | null
          status?: Database["public"]["Enums"]["notification_status"]
          title: string
          user_id: string
        }
        Update: {
          channel?: Database["public"]["Enums"]["notification_channel"]
          created_at?: string
          id?: string
          message?: string
          read_at?: string | null
          status?: Database["public"]["Enums"]["notification_status"]
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          city: string | null
          company_description: string | null
          company_name: string | null
          country: string | null
          created_at: string
          email: string
          full_name: string
          id: string
          latitude: number | null
          longitude: number | null
          phone: string | null
          phone_number: string | null
          profile_image: string | null
          status: Database["public"]["Enums"]["user_status"]
          updated_at: string
          whatsapp_enabled: boolean | null
          years_experience: number | null
        }
        Insert: {
          city?: string | null
          company_description?: string | null
          company_name?: string | null
          country?: string | null
          created_at?: string
          email: string
          full_name: string
          id: string
          latitude?: number | null
          longitude?: number | null
          phone?: string | null
          phone_number?: string | null
          profile_image?: string | null
          status?: Database["public"]["Enums"]["user_status"]
          updated_at?: string
          whatsapp_enabled?: boolean | null
          years_experience?: number | null
        }
        Update: {
          city?: string | null
          company_description?: string | null
          company_name?: string | null
          country?: string | null
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          latitude?: number | null
          longitude?: number | null
          phone?: string | null
          phone_number?: string | null
          profile_image?: string | null
          status?: Database["public"]["Enums"]["user_status"]
          updated_at?: string
          whatsapp_enabled?: boolean | null
          years_experience?: number | null
        }
        Relationships: []
      }
      shops: {
        Row: {
          admin_notes: string | null
          availability: string | null
          banner_url: string | null
          categories: string[] | null
          city: string | null
          country: string | null
          created_at: string
          currency: string | null
          description: string | null
          id: string
          logo_url: string | null
          name: string
          owner_id: string
          slug: string
          status: Database["public"]["Enums"]["shop_status"]
          updated_at: string
          views_count: number | null
          whatsapp_contact: string | null
        }
        Insert: {
          admin_notes?: string | null
          availability?: string | null
          banner_url?: string | null
          categories?: string[] | null
          city?: string | null
          country?: string | null
          created_at?: string
          currency?: string | null
          description?: string | null
          id?: string
          logo_url?: string | null
          name: string
          owner_id: string
          slug: string
          status?: Database["public"]["Enums"]["shop_status"]
          updated_at?: string
          views_count?: number | null
          whatsapp_contact?: string | null
        }
        Update: {
          admin_notes?: string | null
          availability?: string | null
          banner_url?: string | null
          categories?: string[] | null
          city?: string | null
          country?: string | null
          created_at?: string
          currency?: string | null
          description?: string | null
          id?: string
          logo_url?: string | null
          name?: string
          owner_id?: string
          slug?: string
          status?: Database["public"]["Enums"]["shop_status"]
          updated_at?: string
          views_count?: number | null
          whatsapp_contact?: string | null
        }
        Relationships: []
      }
      supplier_offers: {
        Row: {
          admin_notes: string | null
          approved: boolean | null
          capacity: number
          country: string | null
          created_at: string
          currency: string
          description: string | null
          id: string
          price_max: number | null
          price_min: number | null
          product_image: string | null
          product_images: string[] | null
          product_type: string
          shop_id: string | null
          status: Database["public"]["Enums"]["offer_status"]
          updated_at: string
          user_id: string
          video_url: string | null
        }
        Insert: {
          admin_notes?: string | null
          approved?: boolean | null
          capacity: number
          country?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          id?: string
          price_max?: number | null
          price_min?: number | null
          product_image?: string | null
          product_images?: string[] | null
          product_type: string
          shop_id?: string | null
          status?: Database["public"]["Enums"]["offer_status"]
          updated_at?: string
          user_id: string
          video_url?: string | null
        }
        Update: {
          admin_notes?: string | null
          approved?: boolean | null
          capacity?: number
          country?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          id?: string
          price_max?: number | null
          price_min?: number | null
          product_image?: string | null
          product_images?: string[] | null
          product_type?: string
          shop_id?: string | null
          status?: Database["public"]["Enums"]["offer_status"]
          updated_at?: string
          user_id?: string
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "supplier_offers_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      transactions: {
        Row: {
          amount_service: number
          amount_total: number
          commission_tradelink: number
          created_at: string
          currency: string
          deal_id: string | null
          escrow_released_at: string | null
          escrow_released_by: string | null
          escrow_status: Database["public"]["Enums"]["escrow_status"]
          id: string
          invoice_number: string | null
          payment_method: string | null
          reference_fedapay: string | null
          status: Database["public"]["Enums"]["transaction_status"]
          supplier_offer_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          amount_service: number
          amount_total: number
          commission_tradelink: number
          created_at?: string
          currency?: string
          deal_id?: string | null
          escrow_released_at?: string | null
          escrow_released_by?: string | null
          escrow_status?: Database["public"]["Enums"]["escrow_status"]
          id?: string
          invoice_number?: string | null
          payment_method?: string | null
          reference_fedapay?: string | null
          status?: Database["public"]["Enums"]["transaction_status"]
          supplier_offer_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          amount_service?: number
          amount_total?: number
          commission_tradelink?: number
          created_at?: string
          currency?: string
          deal_id?: string | null
          escrow_released_at?: string | null
          escrow_released_by?: string | null
          escrow_status?: Database["public"]["Enums"]["escrow_status"]
          id?: string
          invoice_number?: string | null
          payment_method?: string | null
          reference_fedapay?: string | null
          status?: Database["public"]["Enums"]["transaction_status"]
          supplier_offer_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "transactions_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_supplier_offer_id_fkey"
            columns: ["supplier_offer_id"]
            isOneToOne: false
            referencedRelation: "supplier_offers"
            referencedColumns: ["id"]
          },
        ]
      }
      user_preferences: {
        Row: {
          created_at: string
          id: string
          language: string | null
          primary_color: string | null
          theme: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          language?: string | null
          primary_color?: string | null
          theme?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          language?: string | null
          primary_color?: string | null
          theme?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
          verified: boolean | null
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
          verified?: boolean | null
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
          verified?: boolean | null
        }
        Relationships: []
      }
    }
    Views: {
      public_profiles: {
        Row: {
          city: string | null
          company_description: string | null
          company_name: string | null
          country: string | null
          created_at: string | null
          full_name: string | null
          id: string | null
          profile_image: string | null
          years_experience: number | null
        }
        Insert: {
          city?: string | null
          company_description?: string | null
          company_name?: string | null
          country?: string | null
          created_at?: string | null
          full_name?: string | null
          id?: string | null
          profile_image?: string | null
          years_experience?: number | null
        }
        Update: {
          city?: string | null
          company_description?: string | null
          company_name?: string | null
          country?: string | null
          created_at?: string | null
          full_name?: string | null
          id?: string | null
          profile_image?: string | null
          years_experience?: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      increment_shop_view: {
        Args: { p_slug: string }
        Returns: undefined
      }
      get_user_status: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["user_status"]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_verified_supplier: { Args: { _user_id: string }; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "buyer" | "supplier"
      deal_status: "pending" | "active" | "completed" | "cancelled"
      escrow_status: "on_hold" | "released" | "disputed"
      notification_channel: "inapp" | "email" | "whatsapp"
      notification_status: "sent" | "pending"
      offer_status: "active" | "inactive"
      request_status: "open" | "matched" | "closed"
      shop_status: "pending" | "approved" | "suspended" | "rejected"
      transaction_status: "pending" | "success" | "failed"
      user_status: "pending" | "approved" | "blocked"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "buyer", "supplier"],
      deal_status: ["pending", "active", "completed", "cancelled"],
      escrow_status: ["on_hold", "released", "disputed"],
      notification_channel: ["inapp", "email", "whatsapp"],
      notification_status: ["sent", "pending"],
      offer_status: ["active", "inactive"],
      request_status: ["open", "matched", "closed"],
      shop_status: ["pending", "approved", "suspended", "rejected"],
      transaction_status: ["pending", "success", "failed"],
      user_status: ["pending", "approved", "blocked"],
    },
  },
} as const
