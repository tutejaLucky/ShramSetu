import { BellRing, Home, LogOut, Mail, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import { NavLink, useNavigate } from 'react-router-dom';
import React, { useEffect, useState } from 'react';

import { Avatar, AvatarImage } from '@/components/ui/avatar';
import CustomTooltip from '@/components/reusable/CustomTooltip';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { Separator } from '@/components/ui/separator';
import { FaChevronDown, FaChevronRight } from 'react-icons/fa';
import { NavlinkStyle } from '@/style/CustomStyles';
import NotificationSheet from '@/components/shared/NotificationSheet';
import { logout } from '@/features/auth/authSlice';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/store';
import useToken from '@/hooks/useToken';
import { IoBriefcaseOutline, IoSettingsOutline } from 'react-icons/io5';
import { AlertDialogPopup } from '@/components/shared/AlertDialogPopup';
import { searchCompanies } from '@/features/admin/adminPageSlice';
import { getLoggedInUserType } from '@/lib/routeAccess';
import { BsBuildingUp } from 'react-icons/bs';
import { GrUserWorker } from 'react-icons/gr';
import { TbLayoutGridFilled } from 'react-icons/tb';
import { HiOutlineUserGroup } from 'react-icons/hi';
import { Bell } from 'lucide-react';

interface Props {
  children: React.ReactNode;
}

const MainLayout: React.FC<Props> = ({ children }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { setToken } = useToken();
  const [open, setOpen] = useState<boolean>(false);
  const [notification, setNotification] = useState<boolean>(false);
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
  const { companies } = useSelector((state: RootState) => state.adminPage);
  const [selectedCompany, setSelectedCompany] = useState<string>('');
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  let user = localStorage.getItem('loggedInUser') ?? 'null';
  const data = JSON.parse(user);

  useEffect(() => {
    dispatch(searchCompanies());
  }, []);

  useEffect(() => {
    if (companies?.length > 0) {
      const defaultCompany = companies[0]?.companyID;
      setSelectedCompany(defaultCompany);
    }
  }, [companies]);

  useEffect(() => {
    
    localStorage.setItem('companySelect', selectedCompany);
  }, [selectedCompany]);

  const handleLogout = () => {
    setToken({ token: null });
    dispatch(logout());
    navigate('/login', { replace: true });
  
  };

  return (
    <>
      <AlertDialogPopup
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onConfirm={handleLogout}
        title="Log Out"
        description="Are you sure you want to Logout."
      />
      <NotificationSheet uiState={{ notification, setNotification }} />
      <div className="flex flex-col h-[100vh] min-h-0 overflow-hidden bg-muted/40">
        <Sidebar open={open} onOpenChange={setOpen}>
          <SidebarContent
            side={'left'}
            className=" bg-transparent border-none shadow-none p-[20px]"
          >
            <div className=" relative  rounded-xl bg-teal-800 border-0 min-w-[300px] shadow shadow-stone-400 p-[20px] h-[calc(100vh-40px)]   ">
              <SidebarHeader className="bg-white rounded-lg p-[20px] ">
                <img src="/main-logo.svg" alt="" className="w-[100%]" />
              </SidebarHeader>
              <aside className="flex-col mt-[20px] rounded-lg">
                <nav className="grid grid-cols-3 gap-[10px] p-[10px]">
                  <NavLink
                    to="/"
                    className={NavlinkStyle}
                    onClick={() => setOpen(false)}
                  >
                    <Home className="w-5 h-5" />
                    Dashboard
                  </NavLink>
                  {/* {getLoggedInUserType() === 'admin' && (
                    <NavLink
                      to="/company/list"
                      className={NavlinkStyle}
                      onClick={() => setOpen(false)}
                    >
                      <MdOutlineAdminPanelSettings className="w-6 h-6" />
                      Admin
                    </NavLink>
                  )} */}
                  {getLoggedInUserType() === 'admin' && (
                    <NavLink
                      to="/company/list"
                      className={NavlinkStyle}
                      onClick={() => setOpen(false)}
                    >
                      <BsBuildingUp className="w-6 h-6" />
                      Company
                    </NavLink>
                  )}

                  <NavLink
                    to="/workers/list"
                    className={NavlinkStyle}
                    onClick={() => setOpen(false)}
                  >
                    <GrUserWorker className="w-6 h-6" />
                    Worker
                  </NavLink>

                  <NavLink
                    to="/contractor/list"
                    className={NavlinkStyle}
                    onClick={() => setOpen(false)}
                  >
                    <HiOutlineUserGroup className="w-6 h-6" />
                    Contractor
                  </NavLink>

                  {getLoggedInUserType() === 'admin' && (
                    <NavLink
                      to={'/department/list'}
                      className={NavlinkStyle}
                      onClick={() => setOpen(false)}
                    >
                      <TbLayoutGridFilled className="w-6 h-6" />
                      Master
                    </NavLink>
                  )}
                  <NavLink
                    to="/job/job-create"
                    className={NavlinkStyle}
                    onClick={() => setOpen(false)}
                  >
                    <IoBriefcaseOutline className="w-6 h-6" />
                    Job
                  </NavLink>

                  <NavLink
                    to="/company/list"
                    className={NavlinkStyle}
                    onClick={() => setOpen(false)}
                  >
                    <IoSettingsOutline className="w-6 h-6" />
                    Setting
                  </NavLink>
                  <NavLink
                    to="/invitation/mail"
                    className={NavlinkStyle}
                    onClick={() => setOpen(false)}
                  >
                    <Mail className="w-5 h-5" />
                    Invitation
                  </NavLink>
                  <NavLink
                    to="/push-notification"
                    className={NavlinkStyle}
                    onClick={() => setOpen(false)}
                  >
                    <Bell className="w-5 h-5" />
                    Notification
                  </NavLink>
                </nav>
              </aside>
              <SidebarFooter className="absolute bottom-[20px] left-[20px] right-[20px] bg-white/20 rounded-lg p-[10px]">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild ref={buttonRef}>
                    <div className="flex items-center justify-between w-full cursor-pointer">
                      <div className="flex items-center gap-[5px]">
                        <Avatar>
                          <AvatarImage src="https://github.com/shadcn.png" />
                        </Avatar>
                        <Separator orientation="vertical" className="" />
                        <div className="flex flex-col font-[500] gap-0 text-white">
                          {data?.firstName} {data?.lastName}
                          <span className="text-[13px] font-[400]">
                            {data?.email ?? ''}
                          </span>
                        </div>
                      </div>
                      <div>
                        <FaChevronDown className="h-[20px] w-[20px] text-white/70 mr-[10px]" />
                      </div>
                    </div>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    className={`shadow-sm  shadow-stone-500 mb-[10px] bg-white/20 text-white border-white/20 w-[274px]`}
                    side="top"
                    align="center"
                  >
                    <DropdownMenuLabel>My Account</DropdownMenuLabel>
                    <DropdownMenuSeparator className="bg-white/20" />

                    <DropdownMenuItem
                      onClick={() => navigate('/profile')}
                      className="cursor-pointer"
                    >
                      Profile
                    </DropdownMenuItem>
                    <DropdownMenuItem className="cursor-pointer">
                      Settings
                    </DropdownMenuItem>
                    <DropdownMenuItem className="cursor-pointer">
                      Support
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-white/20" />
                    <DropdownMenuItem
                      onClick={handleLogout}
                      className="cursor-pointer"
                    >
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </SidebarFooter>
            </div>
          </SidebarContent>
        </Sidebar>
        <div className="border-t-[10px] border-[#104b43] h-[70px] flex shadow shadow-neutral-300 fixed top-0 left-0 right-0 z-[30] bg-white">
          <div className="bg-[#104b43] w-[300px] h-[50px] flex justify-end">
            <img
              src="/lightlogov2.svg"
              alt="Brand logo"
              className="w-[170px]"
            />
          </div>
          <header className="z-30 flex justify-between bg-[#fff] min-h-[50px] w-full pr-[20px]">
            <div className="flex">
              <img src="/navcurve2.png" alt="" className="h-[50px]" />
            </div>
            <div className="flex items-center gap-[20px]">
              {/* <div>
                <Select
                  value={selectedCompany}
                  onValueChange={setSelectedCompany}
                >
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="Choose Company" />
                  </SelectTrigger>
                  <SelectContent className="shadow-sm shadow-stone-500">
                    {companies?.map((company: any) => (
                      <SelectItem
                        value={company?.companyID}
                        key={company?.companyID}
                      >
                        {company?.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div> */}

              {/* <div className="download">
                <DownloadIndecator />
              </div> */}

              <CustomTooltip message="Notification" side="bottom">
                <div
                  className="relative flex items-center justify-center bg-white cursor-pointer notification max-w-max p-[5px] rounded-md"
                  onClick={() => setNotification(true)}
                >
                  <BellRing className="h-[20px] w-[20px] text-slate-600" />
                  {/* <Badge className="bg-[#115e59] hover:bg-[#0d4a46] h-[15px] w-[15px] rounded-full p-0 flex justify-center items-center absolute top-[-1px] right-[2px]">
                    0
                  </Badge> */}
                </div>
              </CustomTooltip>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="relative  min-w-[100px] h-[40px] p-2 bg-white   flex items-center border-[#ccc]   rounded-full cursor-pointer outline-none ring-offset-2 ring-offset-white  border-2 "
                    aria-label="User menu"
                  >
                    <Avatar className=" w-[20px] h-[20px]">
                      <AvatarImage src={'/profile.png'} alt="" />
                    </Avatar>
                    <div className="flex flex-col items-center justify-center ml-2 w-full">
                      <span className="text-[12px] font-bold text-[#000]">
                        {data?.firstName?.toUpperCase() ?? ''}
                      </span>
                      <p className="text-[10px] font-[600] text-[#000]">
                        {data?.type === 'admin' ? 'Admin' : 'Client'}
                      </p>
                    </div>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => navigate('/profile')}
                    className="cursor-pointer"
                  >
                    <User className="mr-2 h-4 w-4" />
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => setIsDialogOpen(true)}
                    className="cursor-pointer text-red-600 focus:text-red-600"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>
        </div>
        {!open && (
          <div
            className="sidebar z-[20] fixed h-[100vh] bg-white w-[20px] left-0 top-0 bottom-0 flex justify-center items-center shadow shadow-neutral-300 cursor-pointer "
            onClick={() => setOpen(true)}
          >
            <CustomTooltip message="Menubar" side="right">
              <Button
                onClick={() => setOpen(true)}
                className="p-0 min-h-[50px] min-w-[50px] rounded-full bg-[#104b43] text-white shadow shadow-neutral-300 hover:bg-ehite flex justify-end"
              >
                <FaChevronRight className="mr-[5px] " />
              </Button>
            </CustomTooltip>
          </div>
        )}

        <div className="flex flex-col flex-1 min-h-0 max-w-[calc(100vw-20px)] ml-[20px] overflow-hidden">
          <main className="flex flex-col flex-1 min-h-0 gap-4 sm:py-0 md:gap-8 bg-white mt-[75px] overflow-hidden">
            <div className="flex-1 min-h-0 flex flex-col">{children}</div>
          </main>
        </div>
      </div>
    </>
  );
};

export default MainLayout;
