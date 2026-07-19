"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Boxes,
  LogOut,
  Loader2,
  MoreHorizontal,
  ShieldAlert,
  Users,
} from "lucide-react";
import { toast } from "sonner";

import {
  AssetDialog,
  type AssetDialogState,
} from "@/components/assets/asset-dialog";
import { AssetSection } from "@/components/assets/asset-section";
import { UserManagement } from "@/components/users/user-management";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  canCreateOrUpdate,
  canDeleteAssets,
  canManageUsers,
  clearToken,
  getSession,
  type Session,
} from "@/lib/auth";
import { ApiError, assetsApi } from "@/lib/api";
import { friendlyError } from "@/lib/display";
import type { Asset } from "@/lib/types";

export function Dashboard() {
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [isLoadingAssets, setIsLoadingAssets] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);
  const [assetDialog, setAssetDialog] = useState<AssetDialogState>({
    open: false,
    mode: "view",
    asset: null,
  });

  const loadAssets = useCallback(async () => {
    setIsLoadingAssets(true);
    setAccessDenied(false);

    try {
      setAssets(await assetsApi.list());
    } catch (error) {
      const message = friendlyError(error);
      if (error instanceof ApiError && error.status === 403) {
        setAccessDenied(true);
      }
      toast.error(message);
    } finally {
      setIsLoadingAssets(false);
    }
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      const nextSession = getSession();
      if (!nextSession) {
        router.replace("/login");
        return;
      }

      setSession(nextSession);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [router]);

  useEffect(() => {
    if (!session) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      void loadAssets();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [loadAssets, session]);

  function handleLogout() {
    clearToken();
    router.replace("/login");
  }

  if (!session) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          Checking session
        </div>
      </main>
    );
  }

  const canMutateAssets = canCreateOrUpdate(session.role);
  const canRemoveAssets = canDeleteAssets(session.role);
  const canAdminUsers = canManageUsers(session.role);

  return (
    <main className="min-h-screen bg-background">
      <div className="grid min-h-screen lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="hidden border-r bg-card lg:block">
          <div className="flex h-full flex-col p-5">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <Boxes className="size-5" />
              </div>
              <div>
                <p className="text-sm font-semibold">Asset Manager</p>
                <p className="text-xs text-muted-foreground">
                  Internal platform
                </p>
              </div>
            </div>

            <Separator className="my-5" />

            <nav className="space-y-1">
              <div className="flex items-center gap-2 rounded-md bg-accent px-3 py-2 text-sm font-medium text-accent-foreground">
                <Boxes className="size-4" />
                Assets
              </div>
              {canAdminUsers ? (
                <div className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-muted-foreground">
                  <Users className="size-4" />
                  Users
                </div>
              ) : null}
            </nav>

            <div className="mt-auto rounded-md border bg-background p-3">
              <p className="truncate text-sm font-medium">
                {session.name ?? session.email ?? "Signed in user"}
              </p>
              {session.email ? (
                <p className="truncate text-xs text-muted-foreground">
                  {session.email}
                </p>
              ) : null}
              <Badge className="mt-3" variant="outline">
                {session.role}
              </Badge>
            </div>
          </div>
        </aside>

        <section className="flex min-w-0 flex-col">
          <header className="sticky top-0 z-20 border-b bg-background/95 px-4 py-3 backdrop-blur sm:px-6">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 lg:hidden">
                  <Boxes className="size-5 text-primary" />
                  <p className="text-sm font-semibold">Asset Manager</p>
                </div>
                <h1 className="truncate text-xl font-semibold sm:text-2xl">
                  Dashboard
                </h1>
                <p className="text-sm text-muted-foreground">
                  Inventory, assignments, lifecycle status, and user access.
                </p>
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon" aria-label="Open menu">
                    <MoreHorizontal />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={handleLogout}>
                    <LogOut className="mr-2 size-4" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>

          <div className="flex-1 space-y-5 p-4 sm:p-6">
            {accessDenied ? (
              <div className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-destructive">
                <ShieldAlert className="mt-0.5 size-5" />
                <div>
                  <p className="font-medium">Access denied</p>
                  <p className="text-sm">
                    Your account does not have permission to view this data.
                  </p>
                </div>
              </div>
            ) : null}

            <Tabs defaultValue="assets" className="w-full">
              {canAdminUsers ? (
                <TabsList>
                  <TabsTrigger value="assets">Assets</TabsTrigger>
                  <TabsTrigger value="users">Users</TabsTrigger>
                </TabsList>
              ) : null}

              <TabsContent value="assets" className="space-y-4">
                <AssetSection
                  assets={assets}
                  isLoading={isLoadingAssets}
                  canMutateAssets={canMutateAssets}
                  canRemoveAssets={canRemoveAssets}
                  onCreate={() =>
                    setAssetDialog({
                      open: true,
                      mode: "create",
                      asset: null,
                    })
                  }
                  onEdit={(asset) =>
                    setAssetDialog({
                      open: true,
                      mode: canMutateAssets ? "edit" : "view",
                      asset,
                    })
                  }
                  onDeleted={(assetId) =>
                    setAssets((current) =>
                      current.filter((asset) => asset.id !== assetId),
                    )
                  }
                />
              </TabsContent>

              {canAdminUsers ? (
                <TabsContent value="users">
                  <UserManagement />
                </TabsContent>
              ) : null}
            </Tabs>
          </div>
        </section>
      </div>

      <AssetDialog
        key={`${assetDialog.mode}-${assetDialog.asset?.id ?? "new"}-${assetDialog.open}`}
        state={assetDialog}
        canEdit={canMutateAssets}
        onOpenChange={(open) =>
          setAssetDialog((current) => ({ ...current, open }))
        }
        onSaved={(asset) => {
          setAssets((current) => {
            const existing = current.some((item) => item.id === asset.id);
            return existing
              ? current.map((item) => (item.id === asset.id ? asset : item))
              : [asset, ...current];
          });
        }}
      />
    </main>
  );
}
