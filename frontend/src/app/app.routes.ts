import { Routes } from "@angular/router";
import { authGuard, adminGuard, agentGuard } from "./guards/auth.guard";

export const routes: Routes = [
  { path: "", redirectTo: "/home", pathMatch: "full" },
  {
    path: "home",
    loadComponent: () =>
      import("./pages/home/home.component").then((m) => m.HomeComponent),
  },
  {
    path: "login",
    loadComponent: () =>
      import("./pages/auth/login/login.component").then(
        (m) => m.LoginComponent
      ),
  },
  {
    path: "register",
    loadComponent: () =>
      import("./pages/auth/register/register.component").then(
        (m) => m.RegisterComponent
      ),
  },
  {
    path: "dashboard",
    loadComponent: () =>
      import("./pages/dashboard/dashboard.component").then(
        (m) => m.DashboardComponent
      ),
    canActivate: [authGuard],
  },
  {
    path: "policies",
    loadComponent: () =>
      import("./pages/policies/policies.component").then(
        (m) => m.PoliciesComponent
      ),
  },
  {
    path: "policy/:id",
    loadComponent: () =>
      import("./pages/policy-detail/policy-detail.component").then(
        (m) => m.PolicyDetailComponent
      ),
  },
  {
    path: "my-policies",
    loadComponent: () =>
      import("./pages/my-policies/my-policies.component").then(
        (m) => m.MyPoliciesComponent
      ),
    canActivate: [authGuard],
  },
  {
    path: "claims",
    loadComponent: () =>
      import("./pages/claims/claims.component").then((m) => m.ClaimsComponent),
    canActivate: [authGuard],
  },
  {
    path: "payments",
    loadComponent: () =>
      import("./pages/payments/payments.component").then(
        (m) => m.PaymentsComponent
      ),
    canActivate: [authGuard],
  },
  {
    path: "admin",
    loadComponent: () =>
      import("./pages/admin/admin.component").then((m) => m.AdminComponent),
    canActivate: [adminGuard],
  },
  {
    path: "agent",
    loadComponent: () =>
      import("./pages/agent/agent.component").then((m) => m.AgentComponent),
    canActivate: [agentGuard],
  },
  { path: "**", redirectTo: "/home" },
];
