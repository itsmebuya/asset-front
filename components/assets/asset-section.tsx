"use client";

import { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { toast } from "sonner";

import { AssetTable } from "@/components/assets/asset-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { assetsApi } from "@/lib/api";
import { friendlyError } from "@/lib/display";
import {
  assetStatuses,
  categories,
  formatEnumLabel,
  type Asset,
  type AssetStatus,
  type Category,
} from "@/lib/types";

type AssetSectionProps = {
  assets: Asset[];
  isLoading: boolean;
  canMutateAssets: boolean;
  canRemoveAssets: boolean;
  onCreate: () => void;
  onEdit: (asset: Asset) => void;
  onDeleted: (assetId: string) => void;
};

export function AssetSection({
  assets,
  isLoading,
  canMutateAssets,
  canRemoveAssets,
  onCreate,
  onEdit,
  onDeleted,
}: AssetSectionProps) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<Category | "ALL">("ALL");
  const [statusFilter, setStatusFilter] = useState<AssetStatus | "ALL">("ALL");

  const filteredAssets = useMemo(() => {
    const query = search.trim().toLowerCase();

    return assets.filter((asset) => {
      const matchesSearch =
        !query ||
        asset.name.toLowerCase().includes(query) ||
        asset.serialNumber.toLowerCase().includes(query);
      const matchesCategory =
        categoryFilter === "ALL" || asset.category === categoryFilter;
      const matchesStatus =
        statusFilter === "ALL" || asset.status === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [assets, categoryFilter, search, statusFilter]);

  async function handleDelete(asset: Asset) {
    try {
      await assetsApi.delete(asset.id);
      onDeleted(asset.id);
      toast.success("Asset deleted.");
    } catch (error) {
      toast.error(friendlyError(error));
    }
  }

  return (
    <section className="rounded-lg border bg-card">
      <div className="flex flex-col gap-3 border-b p-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-lg font-semibold">Assets</h2>
          <p className="text-sm text-muted-foreground">
            {filteredAssets.length} of {assets.length} assets shown
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative min-w-0 sm:w-72">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Search name or serial"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <Select
            value={categoryFilter}
            onValueChange={(value) =>
              setCategoryFilter(value as Category | "ALL")
            }
          >
            <SelectTrigger className="sm:w-44">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All categories</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category} value={category}>
                  {formatEnumLabel(category)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={statusFilter}
            onValueChange={(value) =>
              setStatusFilter(value as AssetStatus | "ALL")
            }
          >
            <SelectTrigger className="sm:w-40">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All statuses</SelectItem>
              {assetStatuses.map((status) => (
                <SelectItem key={status} value={status}>
                  {formatEnumLabel(status)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            disabled={!canMutateAssets}
            title={
              canMutateAssets
                ? "Create asset"
                : "Only managers and admins can create assets"
            }
            onClick={onCreate}
          >
            <Plus />
            New asset
          </Button>
        </div>
      </div>

      <AssetTable
        assets={filteredAssets}
        isLoading={isLoading}
        canMutateAssets={canMutateAssets}
        canRemoveAssets={canRemoveAssets}
        onEdit={onEdit}
        onDelete={handleDelete}
      />
    </section>
  );
}
