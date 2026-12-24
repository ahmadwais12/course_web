'use client';

import FinanceRegisterPage from '@/components/finance/FinanceRegisterPage';
export default function Page() {
  return <FinanceRegisterPage title="Inventory Accounting" description="Inventory valuation and purchase posting without duplicating stock management." endpoint="/api/finance/operations" kind="inventory" createLabel="Post Inventory Purchase" searchKeys={['supplier','status']} columns={[{key:'invoice_number',header:'Invoice'},{key:'supplier',header:'Supplier'},{key:'total',header:'Amount',money:true},{key:'status',header:'Status'}]} fields={[{key:'amount',label:'Amount'},{key:'description',label:'Description'},{key:'kind',label:'Operation',type:'select',options:[{value:'inventory-purchase',label:'Inventory purchase'}]}]} />;
}
