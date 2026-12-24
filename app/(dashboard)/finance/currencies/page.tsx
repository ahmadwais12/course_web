'use client';

import FinanceRegisterPage from '@/components/finance/FinanceRegisterPage';
export default function Page() {
  return <FinanceRegisterPage title="Currency Management" description="Tenant currencies, symbols, and display precision." endpoint="/api/finance/registers" kind="currencies" createLabel="Add Currency" searchKeys={['code','name']} columns={[{key:'code',header:'Code'},{key:'name',header:'Name'},{key:'symbol',header:'Symbol'},{key:'decimal_precision',header:'Decimals'}]} fields={[{key:'code',label:'Code'},{key:'name',label:'Name'},{key:'symbol',label:'Symbol'},{key:'decimalPrecision',label:'Decimal precision'}]} />;
}
