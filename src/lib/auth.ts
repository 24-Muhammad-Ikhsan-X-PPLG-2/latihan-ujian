"use client";

import { supabase } from "./supabase/client";
import { errorResponse, successResponse } from "./supabase/response";

export class Auth {
  async login(email: string, password: string) {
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
  async register(email: string, username: string, password: string) {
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
  async logout() {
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
}
