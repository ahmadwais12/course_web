'use client';

import FinanceRegisterPage from '@/components/finance/FinanceRegisterPage';
export default function Page() {
  return <FinanceRegisterPage title="Customers and Sponsors" description="Receivable invoices for sponsors and other debtors." endpoint="/api/finance/registers" kind="customers" searchKeys={['invoice_number','status','description']} columns={[{key:'invoice_number',header:'Invoice'},{key:'total_amount',header:'Amount',money:true},{key:'outstanding_amount',header:'Outstanding',money:true},{key:'status',header:'Status'}]} />;
}
