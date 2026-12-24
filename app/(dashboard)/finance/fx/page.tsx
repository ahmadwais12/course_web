'use client';

import FinanceRegisterPage from '@/components/finance/FinanceRegisterPage';
export default function Page() {
  return <FinanceRegisterPage title="Foreign Exchange Gain and Loss" description="Realized FX journals and period-end revaluation." endpoint="/api/finance/operations" kind="fx" createLabel="Post Revaluation" searchKeys={['journal_no','description']} columns={[{key:'journal_no',header:'Journal'},{key:'journal_date',header:'Date'},{key:'description',header:'Description'},{key:'total_debit',header:'Amount',money:true}]} fields={[{key:'amount',label:'Amount'},{key:'description',label:'Description'},{key:'kind',label:'Operation',type:'select',options:[{value:'fx-revalue',label:'Revalue'}]}]} />;
}
