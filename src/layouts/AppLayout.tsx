import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/App-Sidebar";
import { Outlet } from "react-router-dom";
import { useProfile } from "@/hooks/useProfile";

export default function AppLayout() {
  useProfile();

  return (
    <SidebarProvider>
      <AppSidebar />
      <main className="flex-1 p-6">
        <SidebarTrigger />
        <Outlet />
      </main>
    </SidebarProvider>
  );
}
