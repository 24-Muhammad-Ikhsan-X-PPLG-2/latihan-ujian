"use client";

import { supabase } from "./supabase/client";
import { errorResponse, successResponse } from "./supabase/response";

export class Auth {
  static async login(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      console.error(error);
      return errorResponse(error.message);
    }
    return successResponse();
  }
  static async register(email: string, username: string, password: string) {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username,
        },
      },
    });
    if (error) {
      console.error(error);
      return errorResponse(error.message);
    }
    return successResponse();
  }
  static async logout() {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error(error);
      return errorResponse(error.message);
    }
    return successResponse();
  }
  async getUser() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return successResponse(user);
  }
  static async getAdminUser() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return null;
    }
    const { data } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    return data ? user : null;
  }
}
