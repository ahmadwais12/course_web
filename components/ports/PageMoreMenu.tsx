'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Copy, RefreshCw } from 'lucide-react';
import { toast } from '@/components/ui/Toast';
import { useDataRefresh } from '@/context/DataRefreshContext';
import RowActions, { type RowActionItem } from './RowActions';

type PageMoreMenuProps = {
  items?: RowActionItem[];
};

/** Three-dot page menu used at the end of Filters or the page header. */
export default function PageMoreMenu({ items }: PageMoreMenuProps) {
  const router = useRouter();
  const { notify } = useDataRefresh();

  const defaultItems: RowActionItem[] = [
    {
      key: 'refresh',
      label: 'Refresh',
      icon: <RefreshCw size={16} />,
      onClick: () => {
        notify();
        router.refresh();
      },
    },
    {
      key: 'copy-link',
      label: 'Copy page link',
      icon: <Copy size={16} />,
      onClick: () => {
        void navigator.clipboard
          .writeText(window.location.href)
          .then(() => toast.success('Page link copied'))
          .catch(() => toast.error('Could not copy the page link'));
      },
    },
  ];

  return <RowActions maxInline={0} items={items ?? defaultItems} />;
}
