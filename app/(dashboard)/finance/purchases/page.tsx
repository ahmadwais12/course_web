'use client';

import FinanceRegisterPage from '@/components/finance/FinanceRegisterPage';
export default function Page() {
  return <FinanceRegisterPage title="Suppliers and Purchases" description="Purchase activity posted to inventory and accounts payable." endpoint="/api/finance/operations" kind="inventory" createLabel="Post Purchase" searchKeys={['supplier','invoice_number','status']} columns={[{key:'invoice_number',header:'Invoice'},{key:'supplier',header:'Supplier'},{key:'total',header:'Amount',money:true},{key:'status',header:'Status'}]} fields={[{key:'amount',label:'Amount'},{key:'description',label:'Description'},{key:'kind',label:'Operation',type:'select',options:[{value:'inventory-purchase',label:'Inventory purchase'}]}]} />;
}
