export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      tenants: {
        Row: {
          id: string
          owner_id: string
          slug: string
          name: string
          logo_url: string | null
          primary_color: string
          theme_id: string
          theme_settings: Json
          subscription_status: string
          subscription_expiry: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          owner_id: string
          slug: string
          name: string
          logo_url?: string | null
          primary_color?: string
          subscription_status?: string
          subscription_expiry?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          owner_id?: string
          slug?: string
          name?: string
          logo_url?: string | null
          primary_color?: string
          subscription_status?: string
          subscription_expiry?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      products: {
        Row: {
          id: string
          tenant_id: string
          title: string
          description: string
          price: number
          condition: 'new' | 'used'
          image_urls: string[]
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          tenant_id: string
          title: string
          description: string
          price: number
          condition: 'new' | 'used'
          image_urls: string[]
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          tenant_id?: string
          title?: string
          description?: string
          price?: number
          condition?: 'new' | 'used'
          image_urls?: string[]
          created_at?: string
          updated_at?: string
        }
      }
      orders: {
        Row: {
          id: string
          tenant_id: string
          customer_name: string
          customer_email: string
          customer_phone: string | null
          total_amount: number
          status: string
          items: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          tenant_id: string
          customer_name: string
          customer_email: string
          customer_phone?: string | null
          total_amount: number
          status?: string
          items: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          tenant_id?: string
          customer_name?: string
          customer_email?: string
          customer_phone?: string | null
          total_amount?: number
          status?: string
          items?: Json
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}
