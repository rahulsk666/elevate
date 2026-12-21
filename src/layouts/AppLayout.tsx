import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/App-Sidebar";
import { Outlet } from "react-router-dom";
import { useProfile } from "@/hooks/useProfile";
import { PageFetchIndicator } from "@/components/PageFetchIndicator";

export default function AppLayout() {
  useProfile();

  return (
    <SidebarProvider>
      <PageFetchIndicator />
      <AppSidebar />
      <main className="flex min-w-0 flex-1 flex-col overflow-x-hidden">
        <div className="flex items-center px-4 pt-4 md:px-6 md:pt-6">
          <SidebarTrigger />
        </div>
        <div className="flex-1 p-4 pt-4 md:p-6 md:pt-5">
          <Outlet />
        </div>
      </main>
    </SidebarProvider>
  );
}
