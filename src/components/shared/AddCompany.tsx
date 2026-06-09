import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '../ui/label';
import { LabeledField } from '@/components/ui/LabeledField';
import { inputStyle } from '@/style/CustomStyles';
import { FaSave,  } from 'react-icons/fa';
import { RxReset } from "react-icons/rx";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalTitle,
  ModalDescription,
} from '@/components/ui/model';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/store';
import { addCompany } from '@/features/admin/adminPageSlice';
import { fetchSearchCompanies } from '@/features/homePage/homePageSlice';
import { AiFillLike, AiFillDislike } from 'react-icons/ai';
import { Separator } from '../ui/separator';
import { FaRegCheckCircle, FaRegTimesCircle } from 'react-icons/fa';
import { toast } from '@/components/ui/use-toast';
import { CircularProgress } from '@mui/material';
import { validateForm, addCompanySchema } from '@/lib/validations';
import { capitalizeName } from '@/lib/utils';
import { validateCompanyName } from '@/utils/validateFields';
import { Badge } from '@/components/ui/badge';
import {
  Building2,
  Eye,
  Globe,
  Hash,
  Mail,
  Phone,
  Tag,
  User,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const PREVIEW_REQUIRED_FIELDS = [
  { key: 'company', label: 'Company name' },
  { key: 'email', label: 'Email' },
  { key: 'mobile', label: 'Contact number' },
  { key: 'contactName', label: 'Contact person' },
  { key: 'panNo', label: 'PAN' },
  { key: 'website', label: 'Website' },
] as const;


function PreviewRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value?: string | null;
}) {
  const filled = Boolean(value?.trim());
  return (
    <div className="flex items-start gap-3 rounded-lg border border-slate-100 bg-slate-50/60 px-3 py-2.5">
      <div
        className={cn(
          'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md',
          filled ? 'bg-[#115e59]/10 text-[#115e59]' : 'bg-slate-100 text-slate-400',
        )}
      >
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
          {label}
        </p>
        <p
          className={cn(
            'mt-0.5 text-sm break-words leading-snug',
            filled ? 'font-medium text-slate-800' : 'italic text-slate-400',
          )}
        >
          {filled ? value : 'Not added yet'}
        </p>
      </div>
    </div>
  );
}

const AddCompany: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [modelOpen, setModelOpen] = useState<boolean>(false);
  const [company, setCompany] = useState<string | null>(null);
  const [input, setInput] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [mobile, setMobile] = useState<string>('');
  const [panNo, setPanNo] = useState<string>('');
  const [website, setWebsite] = useState<string>('');
  const [brandName, setBrandName] = useState<string>('');
  const [contactName, setContactName] = useState<string>('');
  const [hsnList, setHsnList] = useState<string[]>(['']);
  const [sscList, setSscList] = useState<string[]>(['']);
  const [validateError, setValidateError] = useState<string>('');

  const { searchCompanies } = useSelector((state: RootState) => state.homePage);
  const { addcompanyLoading } = useSelector(
    (state: RootState) => state.adminPage,
  );

  useEffect(() => {
    dispatch(fetchSearchCompanies());
  }, [dispatch]);

  const handleAddCompany = () => {
    const hsnArray = hsnList
      .map((s) => s.trim().replace(/\s/g, ''))
      .filter(Boolean);
    const sscArray = sscList.map((s) => s.trim()).filter(Boolean);
    const validation:any = validateForm(addCompanySchema, {
      name: company ?? '',
      brandName: brandName.trim() || undefined,
      email,
      mobile,
      contactName,
      panNo,
      website,
      hsn: hsnArray.length ? hsnArray : undefined,
      ssc: sscArray.length ? sscArray : undefined,
    });
    if (!validation.success ){
      toast({
        variant: 'destructive',
        title: 'Invalid Input Error',
        description: validation.message ,
      });
      return;
    }

    const companyData = {
      email,
      mobile,
      name: company ?? '',
      panNo,
      website,
      contactName,
      ...(brandName.trim() && { brand: brandName.trim() }),
      ...(hsnArray.length > 0 && { hsn: hsnArray }),
      ...(sscArray.length > 0 && { ssc: sscArray }),
    };
    dispatch(addCompany(companyData)).then((response: any) => {
      if (response.payload.success) {
        setCompany('');
        setEmail('');
        setMobile('');
        setPanNo('');
        setWebsite('');
        setBrandName('');
        setContactName('');
        setHsnList(['']);
        setSscList(['']);
        toast({ title: 'Company Created', description: response.payload.message });
      } else {
        toast({
          variant: 'destructive',
          title: 'Response Error',
          description: response.payload.message,
        });
      }
    });
  };

  const isCompanyUnique = (input: string) => {
    const list = searchCompanies ?? [];
    return !list.some(
      (company: any) => company.name?.toLowerCase() === input.toLowerCase(),
    );
  };

  const handleNext = () => {
 
    if (isCompanyUnique(input)) {
      setCompany(input);
      setModelOpen(false);
    }
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const validateValue = validateCompanyName(event.target.value);

    setValidateError(validateValue);

    setInput(capitalizeName(event.target.value));
  };

  const filledHsn = hsnList.map((s) => s.trim()).filter(Boolean);
  const filledSsc = sscList.map((s) => s.trim()).filter(Boolean);

  const previewValues: Record<(typeof PREVIEW_REQUIRED_FIELDS)[number]['key'], string> = {
    company: company ?? '',
    email,
    mobile,
    contactName,
    panNo,
    website,
  };

  const completedRequiredCount = PREVIEW_REQUIRED_FIELDS.filter(
    ({ key }) => previewValues[key].trim().length > 0,
  ).length;



  const hasPreviewContent =
    completedRequiredCount > 0 ||
    brandName.trim().length > 0 ||
    filledHsn.length > 0 ||
    filledSsc.length > 0;

  const displayCompanyName = company?.trim() || 'Your Company';
  const displayBrand = brandName.trim() || 'Brand name';
  const handleReset = () => {
    setCompany('');
    setEmail('');
    setMobile('');
    setPanNo('');
    setWebsite('');
    setBrandName('');
    setContactName('');
    setHsnList(['']);
    setSscList(['']);
  }

  return (
    <>
      <Modal open={modelOpen} onOpenChange={setModelOpen}>
        <ModalContent className="p-0 overflow-hidden min-w-[50vw]">
          <ModalHeader className="bg-[url(/addcompany.png)] h-[150px] flex justify-end pb-[10px] pl-[20px] bg-cover">
            <ModalTitle className="text-slate-600 text-[20px] font-[700]">
              Create Company
            </ModalTitle>
            <ModalDescription className="text-yellow-500 flex gap-[5px] text-[13px]">
              An existing company name or a copied name <br /> should not be
              added.
            </ModalDescription>
          </ModalHeader>
          <div className="modal-body px-[20px]">
            <LabeledField
              label="Enter Company Name"
              required
              value={input}
              onChange={handleChange}
            />

            <div className="mt-[20px]">
              <ModalTitle className="text-slate-600 text-[16px]">
                Existing Company List
              </ModalTitle>
              <ul className="list-disc text-[14px] mt-[10px] max-h-[200px] min-h-[200px] overflow-y-auto p-[10px] rounded-lg bg-blue-50 overflow-hidden flex flex-col gap-[5px]">
                {input === '' ? (
                  (searchCompanies ?? []).map((data: any) => (
                    <React.Fragment key={data.companyID}>
                      <li className="font-[500] hover:bg-slate-200 rounded-md px-[10px] py-[5px]">
                        {data.name}
                      </li>
                      <Separator className="bg-white" />
                    </React.Fragment>
                  ))
                ) : (
                  <>
                    {(searchCompanies ?? []).filter((data: any) =>
                      data.name?.toLowerCase().includes(input.toLowerCase()),
                    ).length > 0 ? (
                      (searchCompanies ?? [])
                        .filter((data: any) =>
                          data.name
                            ?.toLowerCase()
                            .includes(input.toLowerCase()),
                        )
                        .map((data: any) => (
                          <React.Fragment key={data.companyID}>
                            <li className="font-[500] hover:bg-slate-200 rounded-md px-[10px] py-[5px]">
                              {data.name}
                            </li>
                            <Separator className="bg-white" />
                          </React.Fragment>
                        ))
                    ) : (
                      <div className="flex items-center justify-center w-full h-[180px] gap-[20px] flex-col">
                        {validateError ? (
                          <FaRegTimesCircle className="h-[50px] w-[50px] text-red-600" />
                        ) : (
                          <FaRegCheckCircle className="h-[50px] w-[50px] text-green-600" />
                        )}
                        <p
                          className={` ${validateError ? 'text-red-600' : 'text-green-600'} flex items-center gap-[5px]`}
                        >
                          {validateError ? (
                            <AiFillDislike className="text-red-600 h-[20px] w-[20px]" />
                          ) : (
                            <AiFillLike className="text-green-600 h-[20px] w-[20px]" />
                          )}{' '}
                          {validateError
                            ? validateError
                            : `Nice! Your company name is looking good
                          and unique`}
                        </p>
                      </div>
                    )}
                  </>
                )}
              </ul>
            </div>
          </div>
          <ModalFooter className="h-[50px] justify-center items-center px-[20px] shadow border-t">
            <Button variant="outline" onClick={() => setModelOpen(false)}>
              Close
            </Button>
            <Button
              disabled={!isCompanyUnique(input) || validateError !== ''}
              onClick={handleNext}
              className="bg-[#115e59] hover:bg-[#0d4a46] shadow-neutral-400"
            >
              Next
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
      <div className="p-4 max-h-[calc(100vh-80px)] min-h-[calc(100vh-80px)] overflow-y-auto grid  grid-cols-[2fr_1fr] gap-[20px] ">
        <Card className="rounded-lg">
          <CardHeader>
            <CardTitle className="text-[20px] font-[650] text-slate-600">
              Create Company
            </CardTitle>
            <CardDescription>
              Here you can create new company
            </CardDescription>
          </CardHeader>
          <CardContent className="max-h-[calc(100vh-220px)] overflow-y-auto">
            <div className="floating-label-group">
              <Button
                onClick={() => setModelOpen(true)}
                className="justify-start w-full bg-transparent rounded-none shadow-none text-[#9e9e9e] border-b border-neutral-400 hover:bg-transparent"
              >
                {company === null || company === ''
                  ? 'Enter Company Name'
                  : company}
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-[20px] mt-[20px]">
              <LabeledField
                label="Brand Name"
                placeholder="e.g. Company Brand"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
              />
              <LabeledField
                label="Email"
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <LabeledField
                label="Contact Number"
                type="text"
                inputMode="numeric"
                maxLength={10}
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
              />
              <LabeledField
                label="Contact Person Name"
                placeholder=""
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
              />
              <LabeledField
                label="Pan No."
                required
                maxLength={10}
                value={panNo}
                onChange={(e) => setPanNo(e.target.value.toUpperCase())}
                inputClassName="uppercase"
              />
              <LabeledField
                label="Company Website"
                required
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />

              <div className="col-span-2 space-y-2">
                <Label className="text-sm font-medium">HSN (multiple)</Label>
                {hsnList.map((val, idx) => (
                  <div key={idx} className="flex gap-2 items-center">
                    <Input
                      type="text"
                      inputMode="numeric"
                      maxLength={8}
                      className={inputStyle}
                      value={val}
                      onChange={(e) => {
                        const v = e.target.value.replace(/\D/g, '');
                        if (v.length <= 8) {
                          const next = [...hsnList];
                          next[idx] = v;
                          setHsnList(next);
                        }
                      }}
                      placeholder="2, 4, 6 or 8 digits"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="shrink-0"
                      onClick={() => {
                        if (hsnList.length > 1) {
                          setHsnList(hsnList.filter((_, i) => i !== idx));
                        }
                      }}
                      aria-label="Remove HSN"
                    >
                      −
                    </Button>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setHsnList([...hsnList, ''])}
                >
                  + Add HSN
                </Button>
              </div>
              <div className="col-span-2 space-y-2">
                <Label className="text-sm font-medium">SSC (multiple)</Label>
                {sscList.map((val, idx) => (
                  <div key={idx} className="flex gap-2 items-center">
                    <Input
                      type="text"
                      maxLength={20}
                      className={inputStyle}
                      value={val}
                      onChange={(e) => {
                        const v = e.target.value.replace(
                          /[^A-Za-z0-9/\-]/g,
                          '',
                        );
                        if (v.length <= 20) {
                          const next = [...sscList];
                          next[idx] = v;
                          setSscList(next);
                        }
                      }}
                      placeholder="e.g. SSC/Q2210"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="shrink-0"
                      onClick={() => {
                        if (sscList.length > 1) {
                          setSscList(sscList.filter((_, i) => i !== idx));
                        }
                      }}
                      aria-label="Remove SSC"
                    >
                      −
                    </Button>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSscList([...sscList, ''])}
                >
                  + Add SSC
                </Button>
              </div>
            </div>
          </CardContent>
        
        </Card>
        <Card className="rounded-lg ">
          <CardHeader className="border-b bg-slate-50/80 pb-4">
            <CardTitle className="flex items-center gap-2 text-[18px] font-[650] text-slate-700">
              <Eye className="h-5 w-5 text-[#115e59]" />
              Preview
            </CardTitle>
            <CardDescription>
              See how the company profile will look before you create it.
            </CardDescription>
          </CardHeader>

          <CardContent className="max-h-[calc(100vh-300px)] overflow-y-auto min-h-[calc(100vh-300px)]">
            <div className="rounded-xl my-2  p-1 ">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#115e59]/10 text-[#115e59] ring-1 ring-[#115e59]/10">
                  <Building2 className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1 border-l border-slate-200/80 pl-4">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                    Company
                  </p>
                  <p className="truncate text-lg font-semibold leading-tight text-slate-800">
                    {displayCompanyName}
                  </p>
                  <p
                    className={cn(
                      'mt-1.5 flex items-center gap-1.5 truncate text-sm',
                      brandName.trim()
                        ? 'font-medium text-slate-600'
                        : 'italic text-slate-400',
                    )}
                  >
                    <Tag
                      className={cn(
                        'h-3.5 w-3.5 shrink-0',
                        brandName.trim() ? 'text-[#115e59]' : 'text-slate-300',
                      )}
                    />
                    {brandName.trim() ? displayBrand : 'Add brand name'}
                  </p>
                </div>
              </div>
            </div>


            {!hasPreviewContent ? (
              <div className="mx-2 mb-2 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 px-6 py-10 text-center">
                <Building2 className="mb-3 h-10 w-10 text-slate-300" />
                <p className="text-sm font-medium text-slate-600">
                  Start filling the form
                </p>
                <p className="mt-1 max-w-[220px] text-xs text-slate-400">
                  Your company details will appear here in real time as you type.
                </p>
              </div>
            ) : (
              <div className="space-y-2 px-0 pb-2">
                <PreviewRow icon={Mail} label="Email" value={email} />
                <PreviewRow icon={Phone} label="Contact number" value={mobile} />
                <PreviewRow icon={User} label="Contact person" value={contactName} />
                <PreviewRow icon={Hash} label="PAN number" value={panNo} />
                <PreviewRow icon={Globe} label="Website" value={website} />

                {(filledHsn.length > 0 || filledSsc.length > 0) && (
                  <div className="space-y-3 rounded-lg border border-slate-100 bg-slate-50/60 px-3 py-3">
                    {filledHsn.length > 0 && (
                      <div>
                        <p className="mb-2 text-[11px] font-medium uppercase tracking-wide text-slate-400">
                          HSN codes
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {filledHsn.map((code, idx) => (
                            <Badge
                              key={`hsn-${idx}`}
                              variant="outline"
                              className="border-[#115e59]/20 bg-[#115e59]/5 text-[#115e59]"
                            >
                              {code}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    {filledSsc.length > 0 && (
                      <div>
                        <p className="mb-2 text-[11px] font-medium uppercase tracking-wide text-slate-400">
                          SSC codes
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {filledSsc.map((code, idx) => (
                            <Badge
                              key={`ssc-${idx}`}
                              variant="outline"
                              className="border-slate-300 bg-white text-slate-700"
                            >
                              {code}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </CardContent>
            <CardFooter className="flex justify-end px-6 py-4 border-t gap-2">
              <Button
variant="outline"
                onClick={handleReset}
                className=" shadow-neutral-400 flex items-center gap-[10px]"
                disabled={addcompanyLoading}
              >
               
                  <RxReset className="h-[20px] w-[20px]" />
               
                Reset
              </Button>
            <Button
              onClick={handleAddCompany}
              className="bg-[#115e59] hover:bg-[#0d4a46] shadow-neutral-400 flex items-center gap-[10px]"
              disabled={addcompanyLoading}
            >
              {addcompanyLoading ? (
                <CircularProgress size={20} />
              ) : (
                <FaSave className="h-[20px] w-[20px]" />
              )}
              Create
            </Button>
          </CardFooter>
        </Card>
      </div>
    </>
  );
};

export default AddCompany;
