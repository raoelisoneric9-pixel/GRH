"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Users,
  Building2,
  CalendarDays,
  Clock,
  FileText,
  Stethoscope,
  Bell,
  Settings,
  ChevronDown,
  Calendar,
} from "lucide-react"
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
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/contexts/auth-context"

type NavItem = {
  title: string;
  url: string;
  icon: any;
  subItems?: NavItem[];
  badge?: number;
};

const getMainNavItems = (userRole: string, isAdmin: boolean): NavItem[] => {
  const baseItems: NavItem[] = [
    {
      title: "Tableau de bord",
      url: "/dashboard",
      icon: LayoutDashboard,
    },
  ]

  if (userRole === "employee") {
    // Menu pour les employés
    return [
      ...baseItems,
      {
        title: "Mon profil",
        url: "/profile",
        icon: Users,
      },
      {
        title: "Organisation",
        url: "/organization",
        icon: Building2,
      },
      {
        title: "Planning",
        url: "/planning",
        icon: Calendar,
      },
      {
        title: "Demande de congé",
        url: "/leave",
        icon: CalendarDays,
      },
      {
        title: "Pointage",
        url: "/attendance",
        icon: Clock,
      },
      {
        title: "Documents RH",
        url: "/documents",
        icon: FileText,
      },
      {
        title: "Medical Records",
        url: "/medical",
        icon: Stethoscope,
      },
      {
        title: "Notifications",
        url: "/notifications",
        icon: Bell,
      },
    ]
  }

  // Menu pour les managers et admins
  let items = [
    ...baseItems,
    {
      title: userRole === "manager" ? "Mon équipe" : "Employés",
      url: "/employees",
      icon: Users,
    },
    {
      title: "Organisation",
      url: "/organization",
      icon: Building2,
    },
    {
      title: "Pointage",
      url: "/attendance",
      icon: Clock,
    },
  ]

  items.push({
    title: "Gestion des congés",
    url: "/leave",
    icon: CalendarDays,
  })

  items.push(
    {
      title: "Documents RH",
      url: "/documents",
      icon: FileText,
    },
    {
      title: "Dossiers médicaux",
      url: "/medical",
      icon: Stethoscope,
    },
    {
      title: "Notifications",
      url: "/notifications",
      icon: Bell,
    },
    {
      title: "Contrat",
      url: userRole === "manager" ? "/contracts/history" : "/admin/contracts",
      icon: FileText,
      subItems: userRole === "admin" ? [
        {
          title: "Historique des contrats",
          url: "/contracts/history",
        },
        {
          title: "Types de contrat",
          url: "/admin/contracts",
        },
      ] : undefined,
    }
  )

  return items
}

const adminNavItems: NavItem[] = [
  {
    title: "Utilisateurs",
    url: "/admin/users",
    icon: Users,
  },
  {
    title: "Rôles",
    url: "/admin/roles",
    icon: Settings,
  },
]

export function AppSidebar() {
  const pathname = usePathname()
  const { isAdmin, user } = useAuth()

  const mainNavItems = getMainNavItems(user?.role || "", isAdmin)

  return (
    <Sidebar className="border-r border-sidebar-border">
      <SidebarHeader className="border-b border-sidebar-border px-4 py-4">
        <Link href="/dashboard" className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <Building2 className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-base font-semibold text-sidebar-foreground">Système GRH</span>
            <span className="text-xs text-sidebar-muted">Administration Publique</span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-sidebar-muted text-xs uppercase tracking-wider">
            Menu Principal
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainNavItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  {item.subItems ? (
                    <Collapsible defaultOpen className="group/collapsible">
                      <CollapsibleTrigger asChild>
                        <SidebarMenuButton>
                          <item.icon className="h-4 w-4" />
                          <span>{item.title}</span>
                          <ChevronDown className="ml-auto h-4 w-4 transition-transform group-data-[state=open]/collapsible:rotate-180" />
                        </SidebarMenuButton>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <SidebarMenuSub>
                          {item.subItems.map((subItem) => (
                            <SidebarMenuSubItem key={subItem.title}>
                              <SidebarMenuSubButton asChild isActive={pathname === subItem.url}>
                                <Link href={subItem.url}>
                                  {subItem.title}
                                  {subItem.badge !== undefined && subItem.badge > 0 && (
                                    <Badge variant="destructive" className="ml-auto h-5 w-5 rounded-full p-0 text-xs">
                                      {subItem.badge}
                                    </Badge>
                                  )}
                                </Link>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          ))}
                        </SidebarMenuSub>
                      </CollapsibleContent>
                    </Collapsible>
                  ) : (
                    <SidebarMenuButton
                      asChild
                      isActive={pathname === item.url || pathname.startsWith(item.url + "/")}
                      className="transition-colors"
                    >
                      <Link href={item.url}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  )}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {isAdmin && (
          <SidebarGroup>
            <SidebarGroupLabel className="text-sidebar-muted text-xs uppercase tracking-wider">
              Administration
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <Collapsible defaultOpen className="group/collapsible">
                  <SidebarMenuItem>
                    <CollapsibleTrigger asChild>
                      <SidebarMenuButton>
                        <Settings className="h-4 w-4" />
                        <span>Administration</span>
                        <ChevronDown className="ml-auto h-4 w-4 transition-transform group-data-[state=open]/collapsible:rotate-180" />
                      </SidebarMenuButton>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <SidebarMenuSub>
                        {adminNavItems.map((item) => (
                          <SidebarMenuSubItem key={item.title}>
                            <SidebarMenuSubButton asChild isActive={pathname === item.url}>
                              <Link href={item.url}>{item.title}</Link>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        ))}
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  </SidebarMenuItem>
                </Collapsible>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-4">
        <p className="text-xs text-sidebar-muted text-center">© 2026 Système GRH</p>
      </SidebarFooter>
    </Sidebar>
  )
}
