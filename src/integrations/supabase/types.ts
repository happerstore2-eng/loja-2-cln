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
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      ad_accounts: {
        Row: {
          access_token: string
          account_id: string
          created_at: string
          currency: string
          enabled: boolean
          extra: Json
          id: string
          label: string
          last_error: string | null
          last_sync_at: string | null
          platform: string
          store_id: string
          updated_at: string
        }
        Insert: {
          access_token: string
          account_id: string
          created_at?: string
          currency?: string
          enabled?: boolean
          extra?: Json
          id?: string
          label?: string
          last_error?: string | null
          last_sync_at?: string | null
          platform: string
          store_id?: string
          updated_at?: string
        }
        Update: {
          access_token?: string
          account_id?: string
          created_at?: string
          currency?: string
          enabled?: boolean
          extra?: Json
          id?: string
          label?: string
          last_error?: string | null
          last_sync_at?: string | null
          platform?: string
          store_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      ad_spend: {
        Row: {
          amount: number
          created_at: string
          date: string
          end_date: string
          id: string
          notes: string | null
          platform: string
          store_id: string
          updated_at: string
        }
        Insert: {
          amount?: number
          created_at?: string
          date: string
          end_date: string
          id?: string
          notes?: string | null
          platform: string
          store_id: string
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          date?: string
          end_date?: string
          id?: string
          notes?: string | null
          platform?: string
          store_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      admin_products: {
        Row: {
          compare_at: number | null
          cost: number | null
          created_at: string
          description: string | null
          handle: string
          id: string
          images: Json
          price: number
          review_slot_key: string | null
          show_on_home: boolean
          sort_order: number
          title: string
          updated_at: string
          vendor: string | null
        }
        Insert: {
          compare_at?: number | null
          cost?: number | null
          created_at?: string
          description?: string | null
          handle: string
          id?: string
          images?: Json
          price?: number
          review_slot_key?: string | null
          show_on_home?: boolean
          sort_order?: number
          title: string
          updated_at?: string
          vendor?: string | null
        }
        Update: {
          compare_at?: number | null
          cost?: number | null
          created_at?: string
          description?: string | null
          handle?: string
          id?: string
          images?: Json
          price?: number
          review_slot_key?: string | null
          show_on_home?: boolean
          sort_order?: number
          title?: string
          updated_at?: string
          vendor?: string | null
        }
        Relationships: []
      }
      checkout_configs: {
        Row: {
          created_at: string
          domain: string
          id: string
          is_active: boolean
          name: string
          updated_at: string
          variants: Json
        }
        Insert: {
          created_at?: string
          domain: string
          id?: string
          is_active?: boolean
          name: string
          updated_at?: string
          variants?: Json
        }
        Update: {
          created_at?: string
          domain?: string
          id?: string
          is_active?: boolean
          name?: string
          updated_at?: string
          variants?: Json
        }
        Relationships: []
      }
      checkout_prices: {
        Row: {
          amount: number
          country: string
          currency: string
          domain: string | null
          measured_at: string
          variant_id: string
        }
        Insert: {
          amount: number
          country: string
          currency: string
          domain?: string | null
          measured_at?: string
          variant_id: string
        }
        Update: {
          amount?: number
          country?: string
          currency?: string
          domain?: string | null
          measured_at?: string
          variant_id?: string
        }
        Relationships: []
      }
      checkout_rates: {
        Row: {
          country: string
          currency: string
          domain: string | null
          measured_at: string
          rate: number
          usd_base: number
        }
        Insert: {
          country: string
          currency: string
          domain?: string | null
          measured_at?: string
          rate: number
          usd_base: number
        }
        Update: {
          country?: string
          currency?: string
          domain?: string | null
          measured_at?: string
          rate?: number
          usd_base?: number
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      live_events: {
        Row: {
          city: string | null
          country: string | null
          created_at: string
          currency: string
          event: string
          id: string
          lat: number | null
          lng: number | null
          path: string | null
          product: string | null
          session_id: string
          value: number
        }
        Insert: {
          city?: string | null
          country?: string | null
          created_at?: string
          currency?: string
          event: string
          id?: string
          lat?: number | null
          lng?: number | null
          path?: string | null
          product?: string | null
          session_id: string
          value?: number
        }
        Update: {
          city?: string | null
          country?: string | null
          created_at?: string
          currency?: string
          event?: string
          id?: string
          lat?: number | null
          lng?: number | null
          path?: string | null
          product?: string | null
          session_id?: string
          value?: number
        }
        Relationships: []
      }
      order_items: {
        Row: {
          created_at: string
          id: string
          order_id: string
          product_image_url: string | null
          product_name: string
          quantity: number
          unit_price: number
          variant_title: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          order_id: string
          product_image_url?: string | null
          product_name: string
          quantity?: number
          unit_price: number
          variant_title?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          order_id?: string
          product_image_url?: string | null
          product_name?: string
          quantity?: number
          unit_price?: number
          variant_title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          created_at: string
          currency: string
          estimated_delivery: string | null
          id: string
          order_number: string
          shipping_address: string | null
          status: string
          total_amount: number
          tracking_code: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          currency?: string
          estimated_delivery?: string | null
          id?: string
          order_number: string
          shipping_address?: string | null
          status?: string
          total_amount?: number
          tracking_code?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          currency?: string
          estimated_delivery?: string | null
          id?: string
          order_number?: string
          shipping_address?: string | null
          status?: string
          total_amount?: number
          tracking_code?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      pixel_configs: {
        Row: {
          api_token: string | null
          created_at: string
          enabled: boolean
          id: string
          label: string
          pages: string[]
          pixel_id: string
          platform: string
          updated_at: string
        }
        Insert: {
          api_token?: string | null
          created_at?: string
          enabled?: boolean
          id?: string
          label?: string
          pages?: string[]
          pixel_id: string
          platform: string
          updated_at?: string
        }
        Update: {
          api_token?: string | null
          created_at?: string
          enabled?: boolean
          id?: string
          label?: string
          pages?: string[]
          pixel_id?: string
          platform?: string
          updated_at?: string
        }
        Relationships: []
      }
      product_costs: {
        Row: {
          cost: number
          created_at: string
          image_url: string | null
          name: string | null
          product_id: string | null
          product_title: string | null
          sku: string
          updated_at: string
        }
        Insert: {
          cost?: number
          created_at?: string
          image_url?: string | null
          name?: string | null
          product_id?: string | null
          product_title?: string | null
          sku: string
          updated_at?: string
        }
        Update: {
          cost?: number
          created_at?: string
          image_url?: string | null
          name?: string | null
          product_id?: string | null
          product_title?: string | null
          sku?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          address: string | null
          created_at: string
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          address?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          address?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      pushcut_sent: {
        Row: {
          order_key: string
          sent_at: string
        }
        Insert: {
          order_key: string
          sent_at?: string
        }
        Update: {
          order_key?: string
          sent_at?: string
        }
        Relationships: []
      }
      refund_requests: {
        Row: {
          additional_comments: string | null
          already_shipped: string | null
          color: string | null
          comfort: string | null
          confirm_accurate: boolean | null
          confirm_reviewed_policy: boolean | null
          confirm_understand: boolean | null
          created_at: string
          disliked: string | null
          email: string
          full_name: string
          id: string
          liked: string | null
          matched_description: string | null
          met_expectations: string | null
          order_number: string
          photo_types: string[] | null
          product_name: string | null
          purchase_again: string | null
          purchase_date: string | null
          quality_rating: string | null
          quantity: number | null
          reason: string | null
          reason_details: string | null
          recommend: string | null
          resolution_preference: string | null
          satisfaction: string | null
          size: string | null
          tracking_number: string | null
        }
        Insert: {
          additional_comments?: string | null
          already_shipped?: string | null
          color?: string | null
          comfort?: string | null
          confirm_accurate?: boolean | null
          confirm_reviewed_policy?: boolean | null
          confirm_understand?: boolean | null
          created_at?: string
          disliked?: string | null
          email: string
          full_name: string
          id?: string
          liked?: string | null
          matched_description?: string | null
          met_expectations?: string | null
          order_number: string
          photo_types?: string[] | null
          product_name?: string | null
          purchase_again?: string | null
          purchase_date?: string | null
          quality_rating?: string | null
          quantity?: number | null
          reason?: string | null
          reason_details?: string | null
          recommend?: string | null
          resolution_preference?: string | null
          satisfaction?: string | null
          size?: string | null
          tracking_number?: string | null
        }
        Update: {
          additional_comments?: string | null
          already_shipped?: string | null
          color?: string | null
          comfort?: string | null
          confirm_accurate?: boolean | null
          confirm_reviewed_policy?: boolean | null
          confirm_understand?: boolean | null
          created_at?: string
          disliked?: string | null
          email?: string
          full_name?: string
          id?: string
          liked?: string | null
          matched_description?: string | null
          met_expectations?: string | null
          order_number?: string
          photo_types?: string[] | null
          product_name?: string | null
          purchase_again?: string | null
          purchase_date?: string | null
          quality_rating?: string | null
          quantity?: number | null
          reason?: string | null
          reason_details?: string | null
          recommend?: string | null
          resolution_preference?: string | null
          satisfaction?: string | null
          size?: string | null
          tracking_number?: string | null
        }
        Relationships: []
      }
      review_image_overrides: {
        Row: {
          created_at: string
          id: string
          image_url: string
          product_key: string
          slot_index: number
          storage_path: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          image_url: string
          product_key: string
          slot_index: number
          storage_path?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          image_url?: string
          product_key?: string
          slot_index?: number
          storage_path?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      shopify_stores: {
        Row: {
          access_token: string
          created_at: string
          domain: string
          enabled: boolean
          id: string
          label: string
          pushcut_name: string | null
          pushcut_since: string | null
          pushcut_url: string | null
          updated_at: string
        }
        Insert: {
          access_token: string
          created_at?: string
          domain: string
          enabled?: boolean
          id?: string
          label: string
          pushcut_name?: string | null
          pushcut_since?: string | null
          pushcut_url?: string | null
          updated_at?: string
        }
        Update: {
          access_token?: string
          created_at?: string
          domain?: string
          enabled?: boolean
          id?: string
          label?: string
          pushcut_name?: string | null
          pushcut_since?: string | null
          pushcut_url?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          key: string
          updated_at: string
          value: Json
        }
        Insert: {
          key: string
          updated_at?: string
          value: Json
        }
        Update: {
          key?: string
          updated_at?: string
          value?: Json
        }
        Relationships: []
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      whop_attribution: {
        Row: {
          client_ip: string | null
          created_at: string
          email: string | null
          fbc: string | null
          fbp: string | null
          id: string
          plan_id: string | null
          session_id: string | null
          ttclid: string | null
          ttp: string | null
          user_agent: string | null
        }
        Insert: {
          client_ip?: string | null
          created_at?: string
          email?: string | null
          fbc?: string | null
          fbp?: string | null
          id?: string
          plan_id?: string | null
          session_id?: string | null
          ttclid?: string | null
          ttp?: string | null
          user_agent?: string | null
        }
        Update: {
          client_ip?: string | null
          created_at?: string
          email?: string | null
          fbc?: string | null
          fbp?: string | null
          id?: string
          plan_id?: string | null
          session_id?: string | null
          ttclid?: string | null
          ttp?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      whop_events_sent: {
        Row: {
          currency: string | null
          payment_id: string
          sent_at: string
          value: number | null
        }
        Insert: {
          currency?: string | null
          payment_id: string
          sent_at?: string
          value?: number | null
        }
        Update: {
          currency?: string | null
          payment_id?: string
          sent_at?: string
          value?: number | null
        }
        Relationships: []
      }
      whop_orders: {
        Row: {
          amount: number
          confirmation_sent_at: string | null
          created_at: string
          currency: string
          customer_name: string | null
          email: string | null
          order_number: string | null
          paid_at: string | null
          payment_id: string
          plan_id: string | null
          product_name: string | null
          quantity: number
          shipped_email_sent_at: string | null
          shipping_address: Json | null
          tracking_code: string | null
          tracking_url: string | null
          updated_at: string
        }
        Insert: {
          amount?: number
          confirmation_sent_at?: string | null
          created_at?: string
          currency?: string
          customer_name?: string | null
          email?: string | null
          order_number?: string | null
          paid_at?: string | null
          payment_id: string
          plan_id?: string | null
          product_name?: string | null
          quantity?: number
          shipped_email_sent_at?: string | null
          shipping_address?: Json | null
          tracking_code?: string | null
          tracking_url?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          confirmation_sent_at?: string | null
          created_at?: string
          currency?: string
          customer_name?: string | null
          email?: string | null
          order_number?: string | null
          paid_at?: string | null
          payment_id?: string
          plan_id?: string | null
          product_name?: string | null
          quantity?: number
          shipped_email_sent_at?: string | null
          shipping_address?: Json | null
          tracking_code?: string | null
          tracking_url?: string | null
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      delete_pixel: { Args: { _id: string }; Returns: undefined }
      get_active_checkout_config: {
        Args: never
        Returns: {
          domain: string
          id: string
          name: string
          variants: Json
        }[]
      }
      get_checkout_config_for_variant: {
        Args: { _key: string }
        Returns: {
          domain: string
          id: string
          name: string
          variants: Json
        }[]
      }
      get_checkout_prices: {
        Args: { _country: string }
        Returns: {
          amount: number
          currency: string
          variant_id: string
        }[]
      }
      get_checkout_rates: {
        Args: never
        Returns: {
          country: string
          currency: string
          rate: number
        }[]
      }
      get_my_whop_orders: {
        Args: never
        Returns: {
          amount: number
          created_at: string
          currency: string
          order_number: string
          paid_at: string
          product_name: string
          quantity: number
          shipped_at: string
          tracking_code: string
          tracking_url: string
        }[]
      }
      get_order_tracking: {
        Args: { order_num: string }
        Returns: {
          created_at: string
          estimated_delivery: string
          order_number: string
          status: string
        }[]
      }
      get_review_overrides: {
        Args: { _product_key: string }
        Returns: {
          image_url: string
          slot_index: number
        }[]
      }
      get_setting: { Args: { _key: string }; Returns: Json }
      get_whop_tracking: {
        Args: { code: string }
        Returns: {
          created_at: string
          customer_first_name: string
          order_number: string
          product_name: string
          shipping_city: string
          shipping_country: string
          shipping_state: string
          tracking_code: string
        }[]
      }
      list_active_pixels: {
        Args: never
        Returns: {
          id: string
          pages: string[]
          pixel_id: string
          platform: string
        }[]
      }
      list_pixels: {
        Args: never
        Returns: {
          created_at: string
          enabled: boolean
          has_token: boolean
          id: string
          label: string
          pages: string[]
          pixel_id: string
          platform: string
          updated_at: string
        }[]
      }
      list_public_admin_products: {
        Args: never
        Returns: {
          compare_at: number
          created_at: string
          description: string
          handle: string
          id: string
          images: Json
          price: number
          review_slot_key: string
          show_on_home: boolean
          sort_order: number
          title: string
          updated_at: string
          vendor: string
        }[]
      }
      next_order_number: { Args: never; Returns: string }
      set_pixel_token: {
        Args: { _id: string; _token: string }
        Returns: undefined
      }
      set_setting: { Args: { _key: string; _value: Json }; Returns: undefined }
      upsert_pixel: {
        Args: {
          _enabled: boolean
          _id: string
          _label: string
          _pages: string[]
          _pixel_id: string
          _platform: string
        }
        Returns: string
      }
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
