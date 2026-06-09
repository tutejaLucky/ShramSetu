import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { LabeledField } from '@/components/ui/LabeledField';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Link, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { Separator } from '@/components/ui/separator';
import { FaRegQuestionCircle, FaRegPlayCircle } from 'react-icons/fa';
import { PasswordInput } from '@/components/ui/passwordInput';
import { inputStyle } from '@/style/CustomStyles';
import { login } from '@/features/auth/authSlice';
import { AppDispatch } from '@/store';
import { useToast } from '@/components/ui/use-toast';
import { CircularProgress } from '@mui/material';
import {
  validateForm,
  loginEmailSchema,
  loginMobileSchema,
} from '@/lib/validations';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { CLIENT_FIRST_PATH } from '@/config/appRoutes';

type ContactMethod = 'email' | 'mobile';

const Login: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [contactMethod, setContactMethod] = useState<ContactMethod>('email');
  const [userName, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [userType, setUserType] = useState<'admin' | 'client'>('client');
  const { loading  } = useSelector((state: any) => state.auth);
  const navigate = useNavigate();
  const { toast } = useToast();

 


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const schema =
      contactMethod === 'email' ? loginEmailSchema : loginMobileSchema;
    const validation = validateForm(schema, { userName: userName.trim(), password });
    if (!validation.success) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: validation.message,
      });
      return;
    }
    dispatch(login({ userName: userName.trim(), password, type: userType })).then((response: any) => {
      if (response.payload.success) {
        localStorage.setItem(
          'loggedInUser',
          JSON.stringify(response?.payload?.data),
        );
        const userTypeFromServer = response?.payload?.data?.type;
        if (userTypeFromServer === 'admin') {
          navigate('/');
        } else {
          navigate(CLIENT_FIRST_PATH);
        }
        toast({ title: 'Access Granted!!', description: response.payload.message });
      }
    });
  };

  return (
    <Wrapper className="h-[100vh] w-[100vw] grid grid-cols-2">
      <div className="overflow-hidden max-h-[100vh] flex justify-center items-center left">
        <Card className="max-w-sm mx-auto w-[500px]">
          <CardHeader>
            <CardTitle className="text-2xl text-slate-600">Login your account</CardTitle>
            <CardDescription>
              Choose email or mobile, then enter your details to log in
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="grid gap-[10px]">
              <div className="grid gap-1">
                <Label htmlFor="userType" className="text-sm font-medium text-slate-600">
                  Login as
                </Label>
                <Select value={userType} onValueChange={(v: 'admin' | 'client') => setUserType(v)}>
                  <SelectTrigger id="userType" className={inputStyle}>
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="client">Client</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label className="text-sm font-medium text-slate-600">
                  Login with
                </Label>
                <RadioGroup
                  value={contactMethod}
                  onValueChange={(value: ContactMethod) => {
                    setContactMethod(value);
                    setUserName('');
                  }}
                  className="flex gap-6"
                >
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="email" id="login-contact-email" />
                    <Label htmlFor="login-contact-email" className="cursor-pointer font-normal">
                      Email
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="mobile" id="login-contact-mobile" />
                    <Label htmlFor="login-contact-mobile" className="cursor-pointer font-normal">
                      Mobile
                    </Label>
                  </div>
                </RadioGroup>
              </div>
              {contactMethod === 'email' ? (
                <LabeledField
                  label="E-Mail"
                  id="userName"
                  type="email"
                  required
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                />
              ) : (
                <LabeledField
                  label="Phone Number"
                  id="userName"
                  type="tel"
                  inputMode="numeric"
                  placeholder="10-digit mobile number"
                  required
                  maxLength={10}
                  value={userName}
                  onChange={(e) =>
                    setUserName(e.target.value.replace(/\D/g, '').slice(0, 10))
                  }
                />
              )}
              <div className="flex flex-col gap-[10px]">
                <Label htmlFor="password" className="text-sm font-medium">
                  Password
                </Label>
                <div className="relative">
                  <PasswordInput
                    id="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    className={inputStyle}
                    required
                  />
                </div>
              </div>
              <div className="flex items-center mt-[4px]">
                <Link
                  to="/forgot-password"
                  className="inline-block ml-auto text-xs underline text-slate-600 text-[12px]"
                >
                  Forgot password?
                </Link>
              </div>
              <Button
                type="submit"
                className="w-full bg-[#115e59] hover:bg-[#0d4a46]"
                disabled={loading}
              >
                {loading && (
                  <CircularProgress size={18} sx={{ color: 'white', mr: 1 }} />
                )}
                Login
              </Button>
            </form>
            {/* <div className="mt-4 text-sm text-center">
              Don't have account?
              <Link to="#" className="font-[600] text-teal-600 ml-[5px]">
                REGISTER HERE
              </Link>
            </div> */}
            <div className="mt-4 text-sm text-center">
              You agree to the
              <Link
                to="/terms-of-service"
                className="font-[600] text-teal-600 mx-[5px] underline"
              >
                Term of service
              </Link>
              &
              <Link
                to="/privacy-policy"
                className="font-[600] text-teal-600 ml-[5px] underline"
              >
                Privacy policy
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
      <div className=" pt-[50px] w-full right">
        <h2 className="text-[20px] font-[600] text-slate-700">
          Welcome to MsCorpres Workers Hub
        </h2>
        <h1 className="text-[30px] font-[700] text-slate-700">
          Employee Search Portal
        </h1>
        <div className="flex items-center gap-[20px] px-[20px] py-[10px] rounded-full bg-neutral-100 max-w-max mt-[20px] shadow">
          <Link to={'#'} className="font-[500]">
            NEED HELP?
          </Link>
          <Separator orientation="vertical" className="bg-slate-300 h-[20px]" />
          <Link
            to={'#'}
            className="flex items-center gap-[5px] text-teal-600 font-[500]"
          >
            <FaRegPlayCircle /> WATCH DEMO
          </Link>
          <Separator
            orientation="vertical"
            className="bg-slate-300 h-[20px] w-[2px]"
          />
          <Link
            to={'#'}
            className="flex items-center gap-[5px] text-teal-600 font-[500]"
          >
            <FaRegQuestionCircle />
            FAQS?
          </Link>
        </div>
      </div>
    </Wrapper>
  );
};
const Wrapper = styled.div`
  background-image:
    linear-gradient(
      to right,
      rgb(218, 218, 218),
      rgb(212, 212, 212),
      rgba(226, 226, 226, 0.023),
      rgba(255, 255, 255, 0),
      rgba(255, 255, 255, 0)
    ),
    url('/login2.png');
  background-size: cover;
  background-repeat: no-repeat;
  .right,
  .left {
    background-image: linear-gradient(
      to bottom,
      rgb(218, 218, 218),
      rgb(218, 218, 218),
      rgba(226, 226, 226, 0),
      rgba(226, 226, 226, 0),
      rgba(255, 255, 255, 0),
      rgba(255, 255, 255, 0)
    );
  }
  .row {
    margin-top: 50px;
  }
`;
export default Login;
