'use client';

import FinanceRegisterPage from '@/components/finance/FinanceRegisterPage';
export default function Page() {
  return <FinanceRegisterPage title="Fixed Assets and Depreciation" description="Finance asset register, useful life, and depreciation posting." endpoint="/api/finance/registers" kind="fixed-assets" createLabel="New Asset" searchKeys={['asset_code','name','status']} columns={[{key:'asset_code',header:'Code'},{key:'name',header:'Asset'},{key:'cost',header:'Cost',money:true},{key:'status',header:'Status'}]} fields={[{key:'assetCode',label:'Asset code'},{key:'name',label:'Name'},{key:'cost',label:'Cost'},{key:'usefulLifeMonths',label:'Useful life (months)'}]} />;
}
