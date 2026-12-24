'use client';

import FinanceRegisterPage from '@/components/finance/FinanceRegisterPage';
export default function Page() {
  return <FinanceRegisterPage title="Accounts Payable" description="Outstanding operational bills using the accounts payable control account." endpoint="/api/finance/registers" kind="payables" searchKeys={['category','vendor','status']} columns={[{key:'category',header:'Category'},{key:'vendor',header:'Vendor'},{key:'amount',header:'Amount',money:true},{key:'status',header:'Status'},{key:'expense_date',header:'Date'}]} />;
}
