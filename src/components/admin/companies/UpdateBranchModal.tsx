import { useEffect, useState } from 'react';
import { Check, Cross, Map } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { LabeledField } from '@/components/ui/LabeledField';
import { SelectWithLabel } from '@/components/ui/EmpUpdate';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/store';
import {
  addBranch,
  branchUpdate,
  fetchIndustry,
  fetchStates,
  getLocationsFromPinCode,
} from '@/features/admin/adminPageSlice';
import { toast } from '@/components/ui/use-toast';
import { validateForm, updateBranchSchema } from '@/lib/validations';
import { CircularProgress } from '@mui/material';
import { inputStyle } from '@/style/CustomStyles';

const UpdateBranchModal = (props: any) => {
  const dispatch = useDispatch<AppDispatch>();
  const [branchName, setBranchName] = useState('');
  const [industry, setIndustry] = useState('');
  const [state, setState] = useState('');
  const [city, setCity] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [gstNo, setGstNo] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [address, setAddress] = useState('');

  const {
    companyInfo,
    states,
    industry: industryList,
    perPincode,
    isaddbranch,
    isbranchUpdate,
  } = useSelector((state: RootState) => state.adminPage);

  useEffect(() => {
    const b = props?.updatingBranch;
    if (!b) {
      setBranchName('');
      setEmail('');
      setMobile('');
      setGstNo('');
      setIndustry('');
      setPinCode('');
      setState('');
      setCity('');
      setAddress('');
      return;
    }
    setBranchName(b?.branchName ?? '');
    setEmail(b?.email ?? '');
    setMobile(b?.mobile ?? '');
    setGstNo(b?.gst ?? '');
    setIndustry(
      typeof b?.industry === 'object' && b?.industry?.value != null
        ? b.industry.value
        : (b?.industry ?? ''),
    );
    setPinCode(b?.pinCode ?? '');
    setState(
      typeof b?.state === 'object' && b?.state?.value != null
        ? b.state.value
        : (b?.state ?? ''),
    );
    setCity(b?.city ?? '');
    setAddress(b?.address ?? '');
  }, [props?.updatingBranch]);

  const handleEmpty = () => {
    setBranchName('');
    setEmail('');
    setMobile('');
    setGstNo('');
    setIndustry('');
    setPinCode('');
    setState('');
    setCity('');
    setAddress('');
  };
  const handleUpdateCompany = async () => {
    const validation = validateForm(updateBranchSchema, {
      branchName: branchName.trim(),
      email: email.trim(),
      mobile: mobile.trim(),
      gstNo: gstNo.trim() || undefined,
      industry,
      pinCode: pinCode.trim(),
      state,
      city: city.trim(),
      address: address.trim() || undefined,
    });
    if (!validation.success) {
      toast({
        variant: 'destructive',
        title: 'Invalid form',
        description: validation.message,
      });
      return;
    }
    if (props?.updatingBranch !== null) {
      dispatch(branchUpdate(payload)).then((response: any) => {
        if (response.payload.success) {
          toast({ title: 'Branch Updated!!', description: response.payload.message });
          props.hide();
          handleEmpty();
        } else {
          toast({
            variant: 'destructive',
            title: 'Error',
            description: response.payload.message,
          });
        }
      });
    } else {
      dispatch(addBranch(payload)).then((response: any) => {
        if (response.payload.success) {
          toast({ title: 'Branch Created!!', description: response.payload.message });
          props.hide();
          handleEmpty();
        } else {
          toast({
            variant: 'destructive',
            title: 'Error',
            description: response.payload.message,
          });
        }
      });
    }
  };

  const payload: any = {
    addressID: props?.updatingBranch?.branchID,
    companyID: companyInfo?.[0]?.companyID,
    address: address.trim() || undefined,
    city: city,
    email: email,
    gst: gstNo,
    industry: industry,
    name: branchName,
    pinCode: pinCode,
    state: state,
    mobile: mobile,
  };

  useEffect(() => {
    if (pinCode?.length === 6) {
      dispatch(
        getLocationsFromPinCode({
          pinCode: pinCode,
          addressType: 'permanent',
        }),
      );
    }
  }, [pinCode]);

  useEffect(() => {
    dispatch(fetchIndustry());
    dispatch(fetchStates());
  }, []);

  return (
    <Dialog open={props.show} onOpenChange={props.hide}>
      <DialogContent
        className="min-w-[800px]"
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>
            {props?.updatingBranch
              ? `Update Branch${props?.companyName ? ` – ${props.companyName}` : ''}`
              : 'Create Branch'}
          </DialogTitle>
        </DialogHeader>

        <div>
          <div className="grid grid-cols-2 gap-[20px] mt-4">
            <LabeledField
              label="Branch"
              required
              value={branchName}
              onChange={(e) => setBranchName(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-[20px] mt-4">
            <LabeledField
              label="Email"
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <LabeledField
              label="Contact"
              type="text"
              inputMode="numeric"
              maxLength={10}
              required
              value={mobile}
              onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
            />
          </div>
          <div className="grid grid-cols-2 gap-[20px] mt-4">
            {' '}
            <LabeledField
              label="GST Number"
              required
              value={gstNo}
              onChange={(e) => {
                const value = e.target.value.trim().toUpperCase();
                setGstNo(value);
              }}
            />
            <SelectWithLabel
              label="Industry"
              value={industry}
              onValueChange={(value) => setIndustry(value)}
              options={industryList}
              textKey="name"
              optionKey="industryID"
              icon={Map}
            />
          </div>
          <div className="grid grid-cols-2 gap-[20px] mt-4">
            <LabeledField
              label="Pin Code"
              type="text"
              inputMode="numeric"
              maxLength={6}
              required
              value={pinCode}
              onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
            />
            <SelectWithLabel
              label="State"
              value={state}
              onValueChange={(text) => setState(text)}
              options={states}
              textKey="text"
              optionKey="value"
              icon={Map}
            />{' '}
            <SelectWithLabel
              label="City/Area"
              value={city}
              onValueChange={(value) => setCity(value)}
              options={perPincode}
              textKey="name"
              optionKey="name"
              icon={Map}
            />
          </div>

          <div className="col-span-3 flex flex-col gap-[10px] mt-4">
            <Label className="text-sm font-medium">Address</Label>
            <Textarea
              placeholder="Street, building, landmark..."
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              rows={2}
              className={inputStyle + ' resize-none min-h-[60px]'}
            />
          </div>

          <div className="flex justify-between mt-4 float-right gap-5">
            <Button
              variant="outline"
              onClick={() => props.hide()}
              icon={<Cross size={18} />}
            >
              Cancel
            </Button>

            <div>
              <Button
                onClick={handleUpdateCompany}
                icon={<Check size={18} />}
                className="bg-[#115e59] hover:bg-[#0d4a46]"
                disabled={!branchName || !email || isaddbranch}
              >
                {(isaddbranch || isbranchUpdate) && (
                  <CircularProgress size={18} />
                )}
                {props?.updatingBranch ? 'Update' : 'Create Branch'}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default UpdateBranchModal;
