"use client";

import { Boxes, Loader2, Pencil, Trash2 } from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, statusBadgeVariant } from "@/lib/display";
import { formatEnumLabel, type Asset } from "@/lib/types";

type AssetTableProps = {
  assets: Asset[];
  isLoading: boolean;
  canMutateAssets: boolean;
  canRemoveAssets: boolean;
  onEdit: (asset: Asset) => void;
  onDelete: (asset: Asset) => Promise<void>;
};

export function AssetTable({
  assets,
  isLoading,
  canMutateAssets,
  canRemoveAssets,
  onEdit,
  onDelete,
}: AssetTableProps) {
  if (isLoading) {
    return (
      <div className="flex min-h-64 items-center justify-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        Loading assets
      </div>
    );
  }

  if (assets.length === 0) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center gap-2 px-4 text-center">
        <Boxes className="size-10 text-muted-foreground" />
        <p className="font-medium">No assets found</p>
        <p className="max-w-md text-sm text-muted-foreground">
          Adjust the search or filters, or create the first asset if your role
          allows it.
        </p>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Category</TableHead>
          <TableHead>Serial Number</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Purchase Date</TableHead>
          <TableHead>Assigned User</TableHead>
          <TableHead className="w-28 text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {assets.map((asset) => (
          <TableRow key={asset.id}>
            <TableCell className="font-medium">{asset.name}</TableCell>
            <TableCell>{formatEnumLabel(asset.category)}</TableCell>
            <TableCell className="font-mono text-xs">
              {asset.serialNumber}
            </TableCell>
            <TableCell>
              <Badge variant={statusBadgeVariant(asset.status)}>
                {formatEnumLabel(asset.status)}
              </Badge>
            </TableCell>
            <TableCell>{formatDate(asset.purchaseDate)}</TableCell>
            <TableCell>
              {asset.assignedTo ? (
                <div>
                  <p className="font-medium">{asset.assignedTo.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {asset.assignedTo.email}
                  </p>
                </div>
              ) : (
                <span className="text-muted-foreground">Unassigned</span>
              )}
            </TableCell>
            <TableCell className="text-right">
              <div className="flex justify-end gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={canMutateAssets ? "Edit asset" : "View asset"}
                  onClick={() => onEdit(asset)}
                >
                  <Pencil />
                </Button>
                {canRemoveAssets ? (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Delete asset"
                      >
                        <Trash2 className="text-destructive" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete asset?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will permanently remove {asset.name}. This action
                          cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          onClick={() => void onDelete(asset)}
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                ) : null}
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
