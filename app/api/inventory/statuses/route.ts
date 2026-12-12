import { NextResponse } from 'next/server';
import { inventoryError, requireInventoryUser } from '@/lib/inventory-api';
import { listAssets, listProjects } from '@/lib/asset-store';
import { listItems, listPurchases } from '@/lib/inventory-store';

export type InventoryStatusRecord = {
  id: string;
  name: string;
  type: 'Asset' | 'Project' | 'Stock item' | 'Purchase order';
  status: string;
  detail: string;
  updatedAt: string;
  href: string;
};

export async function GET() {
  const denied = await requireInventoryUser();
  if (denied) return denied;

  try {
    const [assets, projects, items, purchases] = await Promise.all([
      listAssets({}),
      listProjects(),
      listItems({}),
      listPurchases(),
    ]);

    const rows: InventoryStatusRecord[] = [
      ...assets.map((asset) => ({
        id: `asset-${asset.id}`,
        name: asset.asset_name,
        type: 'Asset' as const,
        status: asset.status,
        detail: [asset.tag_number, asset.location].filter(Boolean).join(' · ') || 'Fixed asset',
        updatedAt: asset.updated_at || asset.created_at,
        href: '/inventory/assets',
      })),
      ...projects.map((project) => ({
        id: `project-${project.id}`,
        name: project.project_title,
        type: 'Project' as const,
        status: project.project_status,
        detail: project.project_manager || 'Asset project',
        updatedAt: project.created_at,
        href: '/inventory/projects',
      })),
      ...items.map((item) => ({
        id: `item-${item.id}`,
        name: item.item_name,
        type: 'Stock item' as const,
        status: item.quantity <= 0 ? 'Out of stock' : item.quantity <= item.min_quantity ? 'Low stock' : 'In stock',
        detail: `${item.quantity} on hand · ${item.min_quantity} minimum`,
        updatedAt: item.updated_at || item.created_at,
        href: '/inventory/items',
      })),
      ...purchases.map((purchase) => ({
        id: `purchase-${purchase.id}`,
        name: purchase.reference,
        type: 'Purchase order' as const,
        status: purchase.status,
        detail: `${purchase.item_name} · ${purchase.supplier_name}`,
        updatedAt: purchase.updated_at || purchase.created_at,
        href: '/inventory/purchases',
      })),
    ].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

    const statuses = [...new Set(rows.map((row) => row.status))].sort((a, b) => a.localeCompare(b));
    const byStatus = statuses.map((status) => ({
      status,
      count: rows.filter((row) => row.status === status).length,
    }));
    return NextResponse.json({ rows, byStatus, total: rows.length });
  } catch (error) {
    return inventoryError(error);
  }
}
