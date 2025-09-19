import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar"
import { LucideLandmark, HomeIcon, LandPlotIcon, ArrowLeftRightIcon, Edit2, LucideEraser } from "lucide-react"


// Menu items.
const items = [
    {
      title: "Marketplace",
      url: "/home",
      icon: LucideLandmark,
    },
    {
      title: "Porfolio",
      url: "/porfolio",
      icon: HomeIcon,
    },
    {
      title: "Tokenize Land",
      url: "/tokenizeLand",
      icon: LandPlotIcon,
    },
    {
      title: "Transfer Land",
      url: "/transferLand",
      icon: ArrowLeftRightIcon,
    },
    {
      title: "Update Valuation",
      url: "/updateValuation",
      icon: Edit2,
    },
    {
      title: "Deactivate Land",
      url: "/deactivateLand",
      icon: LucideEraser,
    },
  ]
  
export function AppSidebar() {
    return (
        <Sidebar>
            <SidebarContent>
                <SidebarGroup>
                <SidebarGroupLabel>Application</SidebarGroupLabel>
                <SidebarGroupContent>
                    <SidebarMenu>
                    {items.map((item) => (
                        <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton asChild>
                            <a href={item.url}>
                                <item.icon />
                                <span>{item.title}</span>
                            </a>
                        </SidebarMenuButton>
                        </SidebarMenuItem>
                    ))}
                    </SidebarMenu>
                </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>
        </Sidebar>
    )
}