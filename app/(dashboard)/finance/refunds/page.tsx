'use client';

import FinanceRegisterPage from '@/components/finance/FinanceRegisterPage';
export default function Page() {
  return <FinanceRegisterPage title="Refunds and Discounts" description="Student refunds linked to invoices and payments." endpoint="/api/finance/refunds" createLabel="New Refund" searchKeys={['refund_no','reason','status']} columns={[{key:'refund_no',header:'Refund'},{key:'amount',header:'Amount',money:true},{key:'currency_code',header:'Currency'},{key:'status',header:'Status'},{key:'reason',header:'Reason'}]} fields={[{key:'amount',label:'Amount'},{key:'currencyCode',label:'Currency',type:'select',options:[{value:'AFN',label:'AFN'},{value:'USD',label:'USD'}]},{key:'reason',label:'Reason',type:'textarea'}]} />;
}
