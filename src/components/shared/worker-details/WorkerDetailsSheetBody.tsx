
import { BasicDetailsFlat } from './BasicDetailsFlat';
import { CurrentAddressFlat } from './CurrentAddressFlat';
import { PermanentAddressFlat } from './PermanentAddressFlat';
import { EmployementDetails } from './EmployementDetails';
import { EducationDetailsFlat } from './EducationDetailsFlat';
import { BankDetailsFlat } from './BankDetailsFlat';

export type WorkerDetailsSheetBodyProps = {
  worker: any;
  employeeId: string | undefined;
  canEdit: boolean;
  onWorkerUpdated?: () => void;
};

/**
 * Detail sections for the worker sheet — loaded lazily from the parent for a smaller initial bundle.
 */
export default function WorkerDetailsSheetBody({
  worker,
  employeeId,
  canEdit,
  onWorkerUpdated,
}: WorkerDetailsSheetBodyProps) {
  const {present_pincode,present_state,present_district,present_city,perma_pincode,perma_houseNo,perma_state,perma_district,perma_city,companyInfo,educationList,bankDetails} = worker;
  return (
    <div className="space-y-5 pb-4">
      <BasicDetailsFlat
        details={worker}
        employeeId={employeeId}
        canEdit={canEdit}
        onSuccess={onWorkerUpdated}
      />
      <div className="grid grid-cols-1 sm:grid-cols-1 gap-4">
     { (present_pincode || present_state || present_district || present_city) && (
          <CurrentAddressFlat
          details={worker}
          employeeId={employeeId}
          canEdit={canEdit}
          onSuccess={onWorkerUpdated}
        />
     )
       
     }
     {
       (perma_pincode || perma_houseNo || perma_state || perma_district || perma_city) && (
          <PermanentAddressFlat
          details={worker}
          employeeId={employeeId}
          canEdit={canEdit}
          onSuccess={onWorkerUpdated}
        />
     )
     }
      </div>
    {
      companyInfo.length> 0 && (
        <EmployementDetails details={worker} />
      )
    }
     {
      (educationList?.length > 0) && (
         <EducationDetailsFlat details={worker} />
      )
     }
   {
      (bankDetails?.length > 0) && (
           <BankDetailsFlat
        details={worker}
        employeeId={employeeId}
        canEdit={canEdit}
        onSuccess={onWorkerUpdated}
      />
      )
   }
    </div>
  );
}
