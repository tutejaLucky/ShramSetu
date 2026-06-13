import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { inputStyle } from '@/style/CustomStyles';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/store';
import {
  updateContractor,
  type Contractor,
} from '@/features/admin/adminPageSlice';
import { toast } from '@/components/ui/use-toast';
import { CircularProgress } from '@mui/material';
import { validateForm, contractorSchema } from '@/lib/validations';

interface UpdateContractorFormProps {
  contractor: Contractor;
  onSuccess: () => void;
  onCancel: () => void;
}

const UpdateContractorForm: React.FC<UpdateContractorFormProps> = ({
  contractor,
  onSuccess,
  onCancel,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { addContractorLoading } = useSelector(
    (state: RootState) => state.adminPage,
  );
  const [name, setName] = useState(contractor.name ?? '');
  const [panNo, setPanNo] = useState(contractor.panNo ?? '');
  const [mobile, setMobile] = useState(() => String(contractor.mobile ?? ''));
  const [contactMobile, setContactMobile] = useState(() =>
    String(contractor.contactMobile ?? contractor.mobile2 ?? ''),
  );
  const [contactName, setContactName] = useState(() =>
    String(contractor.contactName ?? contractor.mobile2Name ?? ''),
  );
  const [email, setEmail] = useState(contractor.email ?? '');
  // Backend may return GST as `gstNo` in list API; fall back to that when present
  const [gst, setGst] = useState(
    (contractor as any).gst ?? (contractor as any).gstNo ?? '',
  );
  const [address, setAddress] = useState(contractor.address ?? '');
  const [activeStatus, setActiveStatus] = useState(
    contractor.activeStatus ?? 'A',
  );

  useEffect(() => {
    setName(contractor.name ?? '');
    setPanNo(contractor.panNo ?? '');
    setMobile(String(contractor.mobile ?? ''));
    setContactMobile(
      String(contractor.contactMobile ?? contractor.mobile2 ?? ''),
    );
    setContactName(
      String(contractor.contactName ?? contractor.mobile2Name ?? ''),
    );
    setEmail(contractor.email ?? '');
    setGst((contractor as any).gst ?? (contractor as any).gstNo ?? '');
    setAddress(contractor.address ?? '');
    setActiveStatus(contractor.activeStatus ?? 'A');
  }, [contractor]);

  const handleSubmit = () => {
    const validation = validateForm(contractorSchema, {
      name: name.trim(),
      panNo: panNo.trim().toUpperCase(),
      mobile: String(mobile ?? '').trim(),
      contactMobile: String(contactMobile ?? '').trim(),
      contactName: String(contactName ?? '').trim(),
      email: email.trim(),
      gst: gst.trim().toUpperCase(),
      address: address.trim(),
    });
    if (!validation.success) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: validation.message,
      });
      return;
    }
    const data = validation.data;
    dispatch(
      updateContractor({
        contractorID: contractor.contractorID,
        name: data.name,
        panNo: data.panNo,
        mobile: data.mobile,
        email: data.email,
        contactMobile: data?.contactMobile ?? '',
        contactName: data?.contactName ?? '',
        gst: data.gst,
        address: data.address,
        activeStatus: activeStatus,
      }),
    ).then((res: any) => {
      if (res?.payload?.success) {
        onSuccess();
      }
    });
  };

  /**
   * Basic front‑end guard for enabling the button.
   * Full validation (including exact GST format) is handled by `contractorSchema`
   * inside `handleSubmit`, so we only check that required fields are non‑empty
   * and mobiles have 10 digits to avoid the button being stuck disabled
   * for legacy contractors that were created without GST.
   */
  const isFormValid =
    name.trim().length > 0 &&
    panNo.trim().length > 0 &&
    String(mobile ?? '').trim().length === 10 &&
    String(contactMobile ?? '').trim().length === 10 &&
    String(contactName ?? '').trim().length > 0 &&
    email.trim().length > 0 &&
    gst.trim().length > 0 &&
    address.trim().length > 0;

  return (
    <div>
      <div className="grid gap-4 py-4 max-h-[calc(100vh-150px)] overflow-y-auto">
        <div className="grid gap-2">
          <Label htmlFor="edit-name">Contractor name *</Label>
          <Input
            id="edit-name"
            className={inputStyle}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contractor name"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="edit-mobile">Contractor Mobile (10 digits) *</Label>
          <Input
            id="edit-mobile"
            className={inputStyle}
            value={mobile}
            onChange={(e) =>
              setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))
            }
            placeholder="10-digit mobile"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="edit-contactName">Contact name *</Label>
          <Input
            id="edit-contactName"
            className={inputStyle}
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            placeholder="Contact name"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="edit-contactMobile">
            Contact Mobile (10 digits) *
          </Label>
          <Input
            id="edit-contactMobile"
            className={inputStyle}
            value={contactMobile}
            onChange={(e) =>
              setContactMobile(e.target.value.replace(/\D/g, '').slice(0, 10))
            }
            placeholder="10-digit contact mobile"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="edit-panNo">PAN No *</Label>
          <Input
            id="edit-panNo"
            className={inputStyle}
            value={panNo}
            onChange={(e) => setPanNo(e.target.value.toUpperCase())}
            placeholder="ABCDE1234F"
            maxLength={10}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="edit-email">Email *</Label>
          <Input
            id="edit-email"
            type="email"
            className={inputStyle}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="edit-gst">GST *</Label>
          <Input
            id="edit-gst"
            className={inputStyle}
            value={gst}
            onChange={(e) => setGst(e.target.value.toUpperCase())}
            placeholder="e.g. 27AABCU9603R1ZM"
            maxLength={15}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="edit-address">Address *</Label>
          <Input
            id="edit-address"
            className={inputStyle}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="edit-status">Status</Label>
          <Select value={activeStatus} onValueChange={setActiveStatus}>
            <SelectTrigger id="edit-status" className={inputStyle}>
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="A">Active</SelectItem>
              <SelectItem value="INA">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className='bg-muted h-[2px] my-4' />
      <div className="flex justify-end gap-2 pt-0">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={addContractorLoading || !isFormValid}
          className="bg-[#115e59] hover:bg-[#0d4a46]"
        >
          {addContractorLoading ? <CircularProgress size={18} /> : 'Update'}
        </Button>
      </div>
    </div>
  );
};

export default UpdateContractorForm;
