import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { BiSolidLogInCircle } from 'react-icons/bi';
import { LabeledField } from '@/components/ui/LabeledField';
import { inputStyle } from '@/style/CustomStyles';
import { Label } from '../ui/label';
import { format } from 'date-fns';
import { capitalizeName } from '@/lib/utils';
import { toast } from '@/components/ui/use-toast';
import { Popover } from '@/components/ui/popover';
import { useDispatch, useSelector } from 'react-redux';
import {
  addWorker,
  Department,
  Designation,
  fetchDepartments,
  fetchDesignations,
} from '@/features/admin/adminPageSlice';
import { AppDispatch, RootState } from '@/store';
import { DatePicker, DatePickerProps } from 'antd';
import { CircularProgress } from '@mui/material';
import {
  validateForm,
  addWorkerSchema,
  isValidAadhaar,
  validateProfileImage,
  PROFILE_IMAGE_ACCEPT,
  disabledDate,
} from '@/lib/validations';

const AddWorker = () => {
  const dispatch = useDispatch<AppDispatch>();
  const buttonRef = useRef<HTMLButtonElement>(null);

  const { department, designation, adduserloading } = useSelector(
    (state: RootState) => state.adminPage,
  );
  const [empFirstName, setEmpFirstName] = useState('');
  const [empMiddleName, setEmpMiddleName] = useState('');
  const [empLastName, setEmpLastName] = useState('');
  const [empEmail, setEmpEmail] = useState('');
  const [empDOB, setEmpDOB] = useState<any>(undefined);
  const [empDepartment, setEmpDepartment] = useState('');
  const [empDesignation, setEmpDesignation] = useState('');
  const [empMobile, setEmpMobile] = useState('');
  const [empPassword, setEmpPassword] = useState('');
  const [empConfirmPassword, setEmpConfirmPassword] = useState('');
  const [empGender, setEmpGender] = useState('');
  const [empAadhaarNo, setEmpAadhaarNo] = useState('');
  const [empPhoto, setEmpPhoto] = useState<any>(null);
  const [empPhotoUrl, setEmpPhotoUrl] = useState<any>(null);

  const onChange: DatePickerProps['onChange'] = (dateString) => {
    if (dateString) {
      setEmpDOB(dateString.toDate());
    } else {
      setEmpDOB(undefined);
    }
  };

  const handleSubmit = () => {
    const validation = validateForm(addWorkerSchema, {
      firstName: empFirstName.trim(),
      middleName: empMiddleName.trim() || undefined,
      lastName: empLastName.trim(),
      email: empEmail.trim(),
      dob: empDOB,
      department: empDepartment,
      designation: empDesignation,
      mobile: empMobile.trim(),
      gender: empGender as 'M' | 'F',
      aadhaarNo: empAadhaarNo.trim() || undefined,
      password: empPassword,
      confirmPassword: empConfirmPassword,
    });
    if (!validation.success) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: validation.message,
      });
      return;
    }

    const formData = new FormData();

    formData.append('firstName', empFirstName);
    formData.append('lastName', empLastName);
    formData.append('email', empEmail);
    formData.append('dob', format(empDOB, 'dd/MM/yyyy')); // ✅ fixed
    formData.append('department', empDepartment);
    formData.append('designation', empDesignation);
    formData.append('mobile', empMobile);
    formData.append('password', empPassword);
    formData.append('gender', empGender);
    const aadhaarDigits = empAadhaarNo.replace(/\s/g, '');
    if (aadhaarDigits) formData.append('aadhaar', aadhaarDigits);

    if (empPhoto instanceof File) {
      formData.append('image', empPhoto); // ✅ fixed name
    }

    dispatch(addWorker(formData)).then((response: any) => {
      if (response.payload.success) {
        setEmpFirstName(''); // Reset form fields
        setEmpMiddleName('');
        setEmpLastName('');
        setEmpEmail('');
        setEmpDOB(undefined);
        setEmpDepartment('');
        setEmpDesignation('');
        setEmpMobile('');
        setEmpPassword('');
        setEmpConfirmPassword('');
        setEmpGender('');
        setEmpAadhaarNo('');
        toast({ title: 'Success!!', description: response.payload.message });
      } else {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: response.payload.message,
        });
      }
    });
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    e.target.value = '';

    if (!file) return;

    const validation = validateProfileImage(file);
    if (!validation.success) {
      toast({
        variant: 'destructive',
        title: 'Invalid image',
        description: validation.message,
      });
      return;
    }

    setEmpPhoto(file);
    setEmpPhotoUrl((prev: any) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(file);
    });
  };

  useEffect(() => {
    dispatch(fetchDepartments());
    dispatch(fetchDesignations());
  }, [dispatch]);

  useEffect(() => {
    return () => {
      if (empPhotoUrl) URL.revokeObjectURL(empPhotoUrl);
    };
  }, [empPhotoUrl]);

  return (
    <div className="overflow-y-auto ">
      <div className="p-[10px]">
        <Card className="rounded-lg max-h-[calc(100vh-90px)] overflow-hidden p-0">
          <CardHeader className="border-b p-0 px-[20px] h-[70px] gap-0 flex justify-center ">
            <CardTitle className="text-[20px] font-[650] text-slate-600">
              Create Worker Profile
            </CardTitle>
            <CardDescription>
              <p className="text-[14px] font-[400] text-slate-600">
                Fill out the form below to create a new worker profile.
              </p>
            </CardDescription>
          </CardHeader>
          <CardContent className="py-[10px] min-h-[calc(100vh-230px)] overflow-x-auto">
            <div className="flex gap-[20px]">
              {/* Left Section: Profile Photo Upload */}
              <div className="w-1/3 bg-gray-50 p-[20px] rounded-xl shadow-lg flex flex-col items-center">
                <div className="relative w-[150px] h-[150px] mb-4 overflow-hidden rounded-full bg-gray-200">
                  <img
                    src={empPhotoUrl || '/ProfileImage.png'}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                  {/* Optional overlay to indicate upload */}
                  <div className="absolute inset-0 bg-black bg-opacity-50 flex justify-center items-center opacity-0 hover:opacity-100 transition-opacity">
                    <label
                      htmlFor="profile-upload"
                      className="cursor-pointer text-white text-lg font-bold"
                    >
                      <span>Change</span>
                    </label>
                  </div>
                </div>

                <input
                  id="profile-upload"
                  type="file"
                  accept={PROFILE_IMAGE_ACCEPT}
                  onChange={handlePhotoChange}
                  className="hidden"
                />
                <button className="bg-[#115e59] text-white rounded-md px-4 py-2 mt-2 hover:bg-[#0d4a46] transition">
                  <label
                    htmlFor="profile-upload"
                    className="cursor-pointer text-white text-lg font-bold"
                  >
                    <span>Upload Image</span>
                  </label>
                </button>
              </div>

              <div className="w-2/3 ">
                <div className="grid grid-cols-3 gap-[20px]">
                  <LabeledField
                    label="First Name"
                    required
                    value={empFirstName}
                    onChange={(e) =>
                      setEmpFirstName(capitalizeName(e.target.value))
                    }
                  />
                  <LabeledField
                    label="Middle Name"
                    value={empMiddleName}
                    onChange={(e) =>
                      setEmpMiddleName(capitalizeName(e.target.value))
                    }
                  />
                  <LabeledField
                    label="Last Name"
                    required
                    value={empLastName}
                    onChange={(e) =>
                      setEmpLastName(capitalizeName(e.target.value))
                    }
                  />
                  <div className="flex flex-col gap-[10px] mb-4">
                    <Label className="gap-[10px]">Gender</Label>
                    <Select onValueChange={setEmpGender}>
                      <SelectTrigger
                        className={`${inputStyle} input2 focus:ring-0`}
                        ref={buttonRef}
                      >
                        <SelectValue placeholder="--" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="M">Male</SelectItem>
                        <SelectItem value="F">Female</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex flex-col gap-[10px]  mb-4">
                    <Label className="gap-[10px]">Date Of Birth</Label>
                    <Popover>
                      <DatePicker
                        onChange={onChange}
                        className={`${inputStyle} input2 focus:ring-0 w-[100%]`}
                        format="DD/MM/YYYY"
                        disabledDate={disabledDate}
                      />
                    </Popover>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-[20px] mt-4">
                  <LabeledField
                    label="Mobile Number"
                    type="text"
                    inputMode="numeric"
                    maxLength={10}
                    required
                    value={empMobile}
                    onChange={(e) =>
                      setEmpMobile(e.target.value.replace(/\D/g, ''))
                    }
                  />
                  <LabeledField
                    label="Email"
                    type="email"
                    required
                    value={empEmail}
                    onChange={(e) => setEmpEmail(e.target.value)}
                  />
                  <div className="space-y-1  ">
                    <LabeledField
                      label="Aadhaar Number"
                      type="text"
                      inputMode="numeric"
                      maxLength={14}
                      value={empAadhaarNo}
                      onChange={(e) => {
                        const v = e.target.value.replace(/\D/g, '');
                        if (v.length <= 12) setEmpAadhaarNo(v);
                      }}
                      placeholder="12 digits (e.g. 234512345678)"
                    />
                    {empAadhaarNo.length > 0 && (
                      <p
                        className={`text-xs mt-0.5 ${isValidAadhaar(empAadhaarNo) ? 'text-green-600' : 'text-red-600'}`}
                      >
                        {isValidAadhaar(empAadhaarNo)
                          ? 'Aadhaar valid'
                          : 'Aadhaar not valid'}
                      </p>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-[20px] mt-6">
                  <div className="flex flex-col gap-[10px] ">
                    <Label className="gap-[10px]">Department</Label>
                    <Select onValueChange={setEmpDepartment}>
                      <SelectTrigger
                        className={`${inputStyle} input2 focus:ring-0`}
                        ref={buttonRef}
                      >
                        <SelectValue placeholder="--" />
                      </SelectTrigger>
                      <SelectContent>
                        {department?.map((d: Department) => (
                          <SelectItem value={d?.value} key={d?.value}>
                            {d?.text}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex flex-col gap-[10px]  ">
                    <Label className="gap-[10px]">Designation</Label>
                    <Select onValueChange={setEmpDesignation}>
                      <SelectTrigger
                        className={`${inputStyle} input2 focus:ring-0`}
                        ref={buttonRef}
                      >
                        <SelectValue placeholder="--" />
                      </SelectTrigger>
                      <SelectContent>
                        {designation?.map((d: Designation) => (
                          <SelectItem value={d?.value} key={d?.value}>
                            {d?.text}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-[20px] mt-6">
                  <LabeledField
                    label="Password"
                    type="password"
                    required
                    value={empPassword}
                    onChange={(e) => setEmpPassword(e.target.value)}
                  />
                  <LabeledField
                    label="Confirm Password"
                    type="password"
                    required
                    value={empConfirmPassword}
                    onChange={(e) => setEmpConfirmPassword(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter className="p-0 px-[20px] flex justify-end items-center border-t h-[50px]">
            <Button
              className="bg-[#115e59] hover:bg-[#0d4a46] shadow-neutral-400 flex items-center gap-[10px]"
              onClick={handleSubmit}
              disabled={adduserloading}
            >
              {adduserloading ? (
                <CircularProgress size={20} />
              ) : (
                <BiSolidLogInCircle className="h-[25px] w-[25px]" />
              )}
              Register
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default AddWorker;
