import { resolveMaritalStatusSelectValue } from '@/components/shared/worker-details/resolveMaritalStatus';
import type { WorkerDetailsApiResponse } from '@/features/admin/adminPageSlice';

const baseUrl = import.meta.env.VITE_REACT_APP_API_BASE_URL ?? '';

export function normalizeWorkerDetailsFromApi(
  api: WorkerDetailsApiResponse | { data?: WorkerDetailsApiResponse },
): Record<string, unknown> {
  const raw:any =
    (api as { data?: WorkerDetailsApiResponse }).data &&
    typeof (api as { data?: WorkerDetailsApiResponse }).data === 'object'
      ? (api as { data: WorkerDetailsApiResponse }).data
      : api;
  const basic = raw.basicDetails ?? {};
  const personal = raw.personalDetails ?? {};
  const photoRaw = basic.empPhoto ?? (raw as { empPhoto?: unknown }).empPhoto;
  const empPhoto = (() => {
    if (Array.isArray(photoRaw) && photoRaw.length > 0) {
      const url = photoRaw[0];
      return typeof url === 'string' ? url : undefined;
    }
    if (typeof photoRaw === 'string' && photoRaw.trim()) {
      const path = photoRaw.trim();
      return path.startsWith('http')
        ? path
        : `${baseUrl.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
    }
    return undefined;
  })();
  const empCode = basic.empCode ?? '';
  const employment = raw.employeementDetails;
  const companyInfo = Array.isArray(employment)
    ? employment
    : employment && typeof employment === 'object' && !Array.isArray(employment)
      ? Object.values(employment)
      : [];
  const bankDetails = raw.bankDetails;
  return {
    employeeID: empCode,
    empId: empCode,
    empCode,
    empFirstName: basic.firstName ?? '',
    empMiddleName: basic.middleName ?? '',
    empLastName: basic.lastName ?? '',
    empEmail: basic.empEmail ?? '',
    empMobile: basic.empPhone ?? '',
    adhaar: basic.adhaar ?? '',
    empBloodGroup: basic.empBloodGroup ?? '',
    designation: basic.designationName ?? '',
    department: basic.departmentName ?? '',
    empPhoto,
    empDOB: personal.dob ?? '',
    empGender: personal.gender ?? '',
    empMaritalStatus: resolveMaritalStatusSelectValue(
      personal.empMaritalStatus ??
        (personal as { empMaritalstatus?: string }).empMaritalstatus ??
        (personal as { maritalStatus?: unknown }).maritalStatus ??
        (basic as { maritalStatus?: unknown }).maritalStatus,
    ),
    empHobbies: personal.empHobbies ?? '',
    empPanNo:
      basic.panNo ??
      basic.empPanNo ??
      personal.panNo ??
      personal.empPanNo ??
      '',
    present_houseNo: personal.present_houseNo ?? '',
    present_colony: personal.present_colony ?? '',
    present_city: personal.present_city ?? '',
    present_state: personal.present_state ?? '',
    present_district: personal.present_district ?? '',
    present_country: personal.present_country ?? '',
    present_pincode: personal.present_pincode ?? '',
    perma_houseNo: personal.perma_houseNo ?? '',
    perma_colony: personal.perma_colony ?? '',
    perma_city: personal.perma_city ?? '',
    perma_state: personal.perma_state ?? '',
    perma_district: personal.perma_district ?? '',
    perma_country: personal.perma_country ?? '',
    perma_pincode: personal.perma_pincode ?? '',
    educationList: raw.educationDetails ?? [],
    companyInfo,
    bankDetails,
  };
}
