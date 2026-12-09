import { Outlet } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "@/lib/AuthContext";
import { Toaster } from "@/components/ui/sonner";
import { createQueryClient } from "@/lib/query-client";
import { DemoStoreProvider } from "@/features/demo/demoStore";

const queryClient = createQueryClient();

export default function RootProviders() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <DemoStoreProvider>
          <Outlet />
        </DemoStoreProvider>
        <Toaster />
      </AuthProvider>
    </QueryClientProvider>
  );
}

