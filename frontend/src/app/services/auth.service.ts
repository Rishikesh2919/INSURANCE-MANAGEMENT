import { Injectable } from "@angular/core";
import { BehaviorSubject, Observable } from "rxjs";
import { tap } from "rxjs/operators";
import { ApiService } from "./api.service";
import {
  User,
  LoginRequest,
  RegisterRequest,
  LoginResponse,
  RegisterResponse,
} from "../models";

@Injectable({
  providedIn: "root",
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private apiService: ApiService) {
    // Check if user is already logged in
    this.checkAuthStatus();
  }

  private checkAuthStatus(): void {
    const token = localStorage.getItem("token");
    if (token) {
      this.apiService.get<User>("/auth/me").subscribe({
        next: (user) => this.currentUserSubject.next(user),
        error: () => this.logout(),
      });
    }
  }

  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.apiService
      .postPublic<LoginResponse>("/auth/login", credentials)
      .pipe(
        tap((response) => {
          localStorage.setItem("token", response.token);
          this.currentUserSubject.next(response.user);
        })
      );
  }

  register(userData: RegisterRequest): Observable<RegisterResponse> {
    return this.apiService
      .postPublic<RegisterResponse>("/auth/register", userData)
      .pipe(
        tap((response) => {
          // Auto-login after registration
          this.login({
            email: userData.email,
            password: userData.password,
          }).subscribe();
        })
      );
  }

  logout(): void {
    localStorage.removeItem("token");
    this.currentUserSubject.next(null);
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem("token");
  }

  hasRole(role: string): boolean {
    const user = this.getCurrentUser();
    return user ? user.role === role : false;
  }

  isAdmin(): boolean {
    return this.hasRole("admin");
  }

  isAgent(): boolean {
    return this.hasRole("agent");
  }

  isCustomer(): boolean {
    return this.hasRole("customer");
  }
}
