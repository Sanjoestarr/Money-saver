"use client";

import { LayoutDashboardIcon, LogOutIcon, SettingsIcon, ShieldCheckIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { signOut } from "@/lib/auth-client";

function initials(name: string) {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]!.toUpperCase())
      .join("") || "?"
  );
}

export function UserMenu({
  name,
  email,
  image,
  isOwner = false,
  inOwnerArea = false,
}: {
  name: string;
  email: string;
  image?: string | null;
  /** Only true for the site owner — decided on the server, never in the browser. */
  isOwner?: boolean;
  inOwnerArea?: boolean;
}) {
  const router = useRouter();

  async function handleSignOut() {
    await signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Account menu"
        className="rounded-full outline-none transition-transform hover:scale-105 focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <Avatar className="size-9 ring-2 ring-primary/20">
          {image && <AvatarImage src={image} alt="" />}
          <AvatarFallback className="bg-secondary text-sm font-semibold text-secondary-foreground">
            {initials(name || email)}
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex flex-col">
            <span className="truncate font-medium text-foreground">{name}</span>
            <span className="truncate text-xs font-normal text-muted-foreground">
              {email}
            </span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        {isOwner &&
          (inOwnerArea ? (
            <DropdownMenuItem render={<Link href="/dashboard" />}>
              <LayoutDashboardIcon /> Back to my money
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem render={<Link href="/admin" />}>
              <ShieldCheckIcon /> Owner dashboard
            </DropdownMenuItem>
          ))}
        <DropdownMenuItem render={<Link href="/settings" />}>
          <SettingsIcon /> Settings
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onClick={handleSignOut}>
          <LogOutIcon /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
