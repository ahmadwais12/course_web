'use client';

import FinanceRegisterPage from '@/components/finance/FinanceRegisterPage';
export default function Page() {
  return <FinanceRegisterPage title="Cost Centers and Departments" description="Financial dimensions for departments, programs, courses, and branches." endpoint="/api/finance/registers" kind="cost-centers" createLabel="New Cost Center" searchKeys={['code','name']} columns={[{key:'code',header:'Code'},{key:'name',header:'Name'}]} fields={[{key:'code',label:'Code'},{key:'name',label:'Name'}]} />;
}
