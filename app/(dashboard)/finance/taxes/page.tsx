'use client';

import FinanceRegisterPage from '@/components/finance/FinanceRegisterPage';
export default function Page() {
  return <FinanceRegisterPage title="Taxes and Compliance" description="Tenant-configurable tax rates and payable or receivable tax accounts." endpoint="/api/finance/registers" kind="taxes" createLabel="New Tax Rate" searchKeys={['name','tax_type','jurisdiction']} columns={[{key:'name',header:'Tax'},{key:'rate',header:'Rate'},{key:'tax_type',header:'Type'},{key:'jurisdiction',header:'Jurisdiction'}]} fields={[{key:'name',label:'Name'},{key:'rate',label:'Rate'},{key:'taxType',label:'Type',type:'select',options:[{value:'output',label:'Output'},{value:'input',label:'Input'},{value:'withholding',label:'Withholding'}]},{key:'jurisdiction',label:'Jurisdiction'}]} />;
}
