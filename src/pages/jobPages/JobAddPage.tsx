import { useEffect } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form } from '@/components/ui/form';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/store';
import { searchCompanies } from '@/features/admin/adminPageSlice';
import {
  getCompanyBranchOptions,
  createJob,
  fetchDepartments,
  fetchDesignations,
} from '@/features/admin/adminPageSlice';
import { inputStyle } from '@/style/CustomStyles';
import { toast } from '@/components/ui/use-toast';
import { jobFormSchema, type JobFormData } from '@/lib/validations';
import Loading from '@/components/reusable/Loading';
import JobPostPreview from '@/pages/jobPages/JobPostPreview';
import { Check, RefreshCcw } from 'lucide-react';

const JOB_ADD_FORM_ID = 'job-add-form';

const JOB_FORM_DEFAULT_VALUES: JobFormData = {
  company: '',
  branch: '',
  address: '',
  jobType: '',
  designation: '',
  department: '',
  minSalary: 0,
  maxSalary: 0,
  vacancy: 0,
  skills: '',
  jobTitle: '',
  jobLocationUrl: '',
  qualification: '10th, 12th, Other',
  experience: '',
  jobStatus: '',
  contactName: '',
  contactMobile: '',
  facilities: [
    { facility: 'Bus', paid: 'no', provided: 'no' },
    { facility: 'Canteen', paid: 'no', provided: 'no' },
  ],
};

const JobAddPage = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { companies, branches } = useSelector(
    (state: RootState) => state.adminPage,
  );
  const { department, designation, loading } = useSelector(
    (state: RootState) => state.adminPage,
  );

  const form = useForm<JobFormData>({
    resolver: zodResolver(jobFormSchema),
    defaultValues: JOB_FORM_DEFAULT_VALUES,
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  });

  const selectedCompany = form.watch('company');
  const selectedBranchId = form.watch('branch');
  const formValues = form.watch();

  const companyName =
    companies?.find((c: any) => (c.value || c.companyID) === selectedCompany)
      ?.text ??
    companies?.find((c: any) => (c.value || c.companyID) === selectedCompany)
      ?.name ??
    '';

  const branchName =
    branches?.find(
      (b: any) =>
        b.branchID === selectedBranchId ||
        b.branchID?.toString() === selectedBranchId,
    )?.branchName ?? '';

  const previewValues: JobFormData = {
    ...formValues,
    designation:
      designation?.find((d: any) => d.value === formValues.designation)?.text ??
      formValues.designation,
    department:
      department?.find((d: any) => d.value === formValues.department)?.text ??
      formValues.department,
  };

  useEffect(() => {
    dispatch(searchCompanies());
    dispatch(fetchDepartments());
    dispatch(fetchDesignations());
  }, [dispatch]);

  useEffect(() => {
    if (selectedCompany) {
      dispatch(getCompanyBranchOptions(selectedCompany));
      form.setValue('branch', '', { shouldValidate: true });
      form.setValue('address', '', { shouldValidate: true });
    }
  }, [selectedCompany, dispatch, form]);

  useEffect(() => {
    if (!selectedBranchId) {
      form.setValue('address', '', { shouldValidate: true });
      return;
    }
    if (!branches?.length) return;

    const branchExists = branches.some(
      (b: any) => String(b.branchID) === String(selectedBranchId),
    );
    if (!branchExists) {
      form.setValue('branch', '', { shouldValidate: true });
      form.setValue('address', '', { shouldValidate: true });
      return;
    }
  }, [selectedBranchId, branches, form]);

  // Auto-fill address from selected branch (address, city, state)
  useEffect(() => {
    if (!selectedBranchId || !branches?.length) return;
    const branch = branches.find(
      (b: any) =>
        b.branchID === selectedBranchId ||
        b.branchID?.toString() === selectedBranchId,
    );
    if (!branch) return;
    const stateText =
      typeof branch.state === 'object' && branch.state?.text != null
        ? branch.state.text
        : (branch.state ?? '');
    const fullAddress = branch.address?.trim()
      ? branch.address.trim()
      : [branch.city, stateText].filter(Boolean).join(', ');
    if (fullAddress) {
      form.setValue('address', fullAddress, { shouldValidate: true });
    }
  }, [selectedBranchId, branches, form]);

  const onSubmit: SubmitHandler<JobFormData> = async (data) => {
    const raw = data.facilities ?? [];
    const bus = raw.find((f) => f.facility === 'Bus');
    const canteen = raw.find((f) => f.facility === 'Canteen');
    const facilities = [
      {
        facility: 'Bus' as const,
        paid: bus?.paid ?? 'no',
        provided: (bus as { provided?: 'yes' | 'no' })?.provided ?? 'no',
      },
      {
        facility: 'Canteen' as const,
        paid: canteen?.paid ?? 'no',
        provided: (canteen as { provided?: 'yes' | 'no' })?.provided ?? 'no',
      },
    ];
    const payload: any = {
      company: data.company,
      branch: data.branch,
      address: data.address,
      jobType: data.jobType,
      designation: data.designation,
      department: data.department,
      minSalary: data.minSalary,
      maxSalary: data.maxSalary,
      vacancy: data.vacancy ?? 0,
      skills: data.skills,
      jobTitle: data.jobTitle,
      jobLocationUrl: data.jobLocationUrl,
      qualification: data.qualification,
      experience: data.experience,
      jobStatus: data.jobStatus,
      contactName: data.contactName,
      contactMobile: data.contactMobile,
      facilities,
    };
    try {
      const response = await dispatch(createJob(payload)).unwrap();
      if (response.success) {
        toast({
          title: 'Success!!',
          description: response.message || 'Job created successfully',
        });

        form.reset();
      }
    } catch (error: any) {
      console.error('Failed to create job:', error);
    }
  };

  return (
    <div className="p-4 h-full">
      {loading && <Loading />}
      <div className="grid grid-cols-[2fr_1fr] gap-4">
        <Card className="rounded-lg">
          <CardHeader>
            <CardTitle className="text-[20px] font-[650] text-slate-600">
              Post Job
            </CardTitle>
            <CardDescription>
              Fill in the details to post a new job
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0 max-h-[calc(100vh-220px)] overflow-y-auto">
            <Form {...form}>
              <form
                id={JOB_ADD_FORM_ID}
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-6"
              >
                <div className="grid grid-cols-2 gap-6">
                  {/* Company Select */}
                  <FormField
                    control={form.control}
                    name="company"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Company *</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger className={inputStyle}>
                              <SelectValue placeholder="Select Company" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {companies?.map((company: any) => (
                              <SelectItem
                                key={company.value || company.companyID}
                                value={company.value || company.companyID}
                              >
                                {company.text || company.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Branch Select - populated when company is selected */}
                  <FormField
                    control={form.control}
                    name="branch"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Branch *</FormLabel>
                        <Select
                          onValueChange={(value) => {
                            field.onChange(value);
                            void form.trigger('branch');
                          }}
                          value={field.value || undefined}
                          disabled={!selectedCompany}
                        >
                          <FormControl>
                            <SelectTrigger className={inputStyle}>
                              <SelectValue
                                placeholder={
                                  selectedCompany
                                    ? 'Select Branch'
                                    : 'Select Company first'
                                }
                              />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {branches?.map((branch: any) => (
                              <SelectItem
                                key={branch.branchID}
                                value={String(branch.branchID)}
                              >
                                {branch.branchName}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Job Type */}
                  <FormField
                    control={form.control}
                    name="jobType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Job Type *</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger className={inputStyle}>
                              <SelectValue placeholder="Select Job Type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Full Time">Full Time</SelectItem>
                            <SelectItem value="Part Time">Part Time</SelectItem>
                            <SelectItem value="Contract">Contract</SelectItem>
                            <SelectItem value="Internship">
                              Internship
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Job Title */}
                  <FormField
                    control={form.control}
                    name="jobTitle"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Job Title *</FormLabel>
                        <FormControl>
                          <Input
                            className={inputStyle}
                            placeholder="Enter Job Title"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Department */}
                  <FormField
                    control={form.control}
                    name="department"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Department *</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger className={inputStyle}>
                              <SelectValue placeholder="Select Department" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {department?.map((dept: any) => (
                              <SelectItem key={dept.value} value={dept.value}>
                                {dept.text}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Designation */}
                  <FormField
                    control={form.control}
                    name="designation"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Designation *</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger className={inputStyle}>
                              <SelectValue placeholder="Select Designation" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {designation?.map((desg: any) => (
                              <SelectItem key={desg.value} value={desg.value}>
                                {desg.text}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Min Salary */}
                  <FormField
                    control={form.control}
                    name="minSalary"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Minimum Salary *</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            className={inputStyle}
                            placeholder="Enter Minimum Salary"
                            {...field}
                            onChange={(e) =>
                              field.onChange(parseFloat(e.target.value))
                            }
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Max Salary */}
                  <FormField
                    control={form.control}
                    name="maxSalary"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Maximum Salary *</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            className={inputStyle}
                            placeholder="Enter Maximum Salary"
                            {...field}
                            onChange={(e) =>
                              field.onChange(parseFloat(e.target.value))
                            }
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Vacancy */}
                  <FormField
                    control={form.control}
                    name="vacancy"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Vacancy *</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min={0}
                            className={inputStyle}
                            placeholder="Number of positions"
                            {...field}
                            onChange={(e) =>
                              field.onChange(parseFloat(e.target.value) || 0)
                            }
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Experience */}
                  <FormField
                    control={form.control}
                    name="experience"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Experience *</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger className={inputStyle}>
                              <SelectValue placeholder="Select Experience" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="0-2 Year">0-2 Year</SelectItem>
                            <SelectItem value="2-4 Year">2-4 Year</SelectItem>
                            <SelectItem value="4-6 Year">4-6 Year</SelectItem>
                            <SelectItem value="6-8 Year">6-8 Year</SelectItem>
                            <SelectItem value="8+ Year">8+ Year</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Job Status */}
                  <FormField
                    control={form.control}
                    name="jobStatus"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Job Status *</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger className={inputStyle}>
                              <SelectValue placeholder="Select Job Status" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Active">Active</SelectItem>
                            <SelectItem value="Cancel">Inactive</SelectItem>
                            <SelectItem value="Hold">Hold</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Contact Hiring Name */}
                  <FormField
                    control={form.control}
                    name="contactName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Recruiter Name *</FormLabel>
                        <FormControl>
                          <Input
                            className={inputStyle}
                            placeholder="Enter contact hiring name"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Contact Hiring Person (mobile) */}
                  <FormField
                    control={form.control}
                    name="contactMobile"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Recruiter Mobile *</FormLabel>
                        <FormControl>
                          <Input
                            className={inputStyle}
                            placeholder="10-digit mobile number"
                            value={field.value ?? ''}
                            onChange={(e) =>
                              field.onChange(
                                e.target.value.replace(/\D/g, '').slice(0, 10),
                              )
                            }
                            onBlur={field.onBlur}
                            ref={field.ref}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Address */}
                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Address *</FormLabel>
                      <FormControl>
                        <Textarea
                          className={`${inputStyle} bg-muted/50 cursor-not-allowed`}
                          placeholder="Select a branch to fill address"
                          rows={3}
                          value={field.value ?? ''}
                          readOnly
                          ref={field.ref}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Job Location URL */}
                <FormField
                  control={form.control}
                  name="jobLocationUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Job Location URL</FormLabel>
                      <FormControl>
                        <Input
                          className={inputStyle}
                          placeholder="https://maps.google.com/... (optional)"
                          value={field.value ?? ''}
                          onChange={field.onChange}
                          onBlur={field.onBlur}
                          ref={field.ref}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Skills */}
                <FormField
                  control={form.control}
                  name="skills"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Skills *</FormLabel>
                      <FormControl>
                        <Textarea
                          className={inputStyle}
                          placeholder="Enter required skills (comma separated)"
                          rows={3}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Qualification */}
                <FormField
                  control={form.control}
                  name="qualification"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Qualification *</FormLabel>
                      <FormControl>
                        <Textarea
                          className={inputStyle}
                          placeholder="e.g. 10th, 12th, Other"
                          rows={3}
                          value={field.value ?? ''}
                          onChange={field.onChange}
                          onBlur={field.onBlur}
                          ref={field.ref}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Job Description */}
                {/* <FormField
                control={form.control}
                name=""
                rules={{ required: 'Job Description is required' }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Job Description *</FormLabel>
                    <FormControl>
                      <Textarea
                        className={inputStyle}
                        placeholder="Enter job description and responsibilities"
                        rows={4}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              /> */}
                <FormField
                  control={form.control}
                  name="facilities"
                  render={({ field }) => {
                    const list = field.value ?? [];
                    const defaultBus = {
                      facility: 'Bus' as const,
                      paid: 'no' as const,
                      provided: 'no' as const,
                    };
                    const defaultCanteen = {
                      facility: 'Canteen' as const,
                      paid: 'no' as const,
                      provided: 'no' as const,
                    };
                    const bus: any =
                      list.find((f) => f.facility === 'Bus') ?? defaultBus;
                    const canteen: any =
                      list.find((f) => f.facility === 'Canteen') ??
                      defaultCanteen;
                    const busWithProvided =
                      'provided' in bus
                        ? bus
                        : { ...bus, provided: 'no' as const };
                    const canteenWithProvided =
                      'provided' in canteen
                        ? canteen
                        : { ...canteen, provided: 'no' as const };
                    const setPaid = (
                      facility: 'Bus' | 'Canteen',
                      paid: 'yes' | 'no',
                    ) => {
                      const next =
                        facility === 'Bus'
                          ? [{ ...busWithProvided, paid }, canteenWithProvided]
                          : [busWithProvided, { ...canteenWithProvided, paid }];
                      field.onChange(next);
                    };
                    const setProvided = (
                      facility: 'Bus' | 'Canteen',
                      provided: 'yes' | 'no',
                    ) => {
                      const paid =
                        provided === 'no' ? ('no' as const) : undefined;
                      if (facility === 'Bus') {
                        const busNext = {
                          ...busWithProvided,
                          provided,
                          ...(paid && { paid }),
                        };
                        field.onChange([busNext, canteenWithProvided]);
                      } else {
                        const canteenNext = {
                          ...canteenWithProvided,
                          provided,
                          ...(paid && { paid }),
                        };
                        field.onChange([busWithProvided, canteenNext]);
                      }
                    };
                    return (
                      <FormItem>
                        <FormLabel>Facilities *</FormLabel>
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Facility</TableHead>
                              <TableHead>Provided (Yes / No)</TableHead>
                              <TableHead>Paid (Yes / No)</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            <TableRow>
                              <TableCell className="font-medium">Bus</TableCell>
                              <TableCell>
                                <Select
                                  value={busWithProvided.provided}
                                  onValueChange={(provided: 'yes' | 'no') =>
                                    setProvided('Bus', provided)
                                  }
                                >
                                  <SelectTrigger
                                    className={inputStyle + ' w-[120px]'}
                                  >
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="yes">Yes</SelectItem>
                                    <SelectItem value="no">No</SelectItem>
                                  </SelectContent>
                                </Select>
                              </TableCell>
                              <TableCell>
                                {busWithProvided.provided === 'yes' ? (
                                  <Select
                                    value={busWithProvided.paid}
                                    onValueChange={(paid: 'yes' | 'no') =>
                                      setPaid('Bus', paid)
                                    }
                                  >
                                    <SelectTrigger
                                      className={inputStyle + ' w-[120px]'}
                                    >
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="yes">Yes</SelectItem>
                                      <SelectItem value="no">No</SelectItem>
                                    </SelectContent>
                                  </Select>
                                ) : (
                                  <span className="text-muted-foreground text-sm">
                                    —
                                  </span>
                                )}
                              </TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell className="font-medium">
                                Canteen
                              </TableCell>
                              <TableCell>
                                <Select
                                  value={canteenWithProvided.provided}
                                  onValueChange={(provided: 'yes' | 'no') =>
                                    setProvided('Canteen', provided)
                                  }
                                >
                                  <SelectTrigger
                                    className={inputStyle + ' w-[120px]'}
                                  >
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="yes">Yes</SelectItem>
                                    <SelectItem value="no">No</SelectItem>
                                  </SelectContent>
                                </Select>
                              </TableCell>
                              <TableCell>
                                {canteenWithProvided.provided === 'yes' ? (
                                  <Select
                                    value={canteenWithProvided.paid}
                                    onValueChange={(paid: 'yes' | 'no') =>
                                      setPaid('Canteen', paid)
                                    }
                                  >
                                    <SelectTrigger
                                      className={inputStyle + ' w-[120px]'}
                                    >
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="yes">Yes</SelectItem>
                                      <SelectItem value="no">No</SelectItem>
                                    </SelectContent>
                                  </Select>
                                ) : (
                                  <span className="text-muted-foreground text-sm">
                                    —
                                  </span>
                                )}
                              </TableCell>
                            </TableRow>
                          </TableBody>
                        </Table>
                        <FormMessage />
                      </FormItem>
                    );
                  }}
                />
              </form>
            </Form>
          </CardContent>
        </Card>
        <Card className="rounded-lg flex flex-col max-h-[calc(100vh-120px)]">
          <CardHeader className="pb-2">
            <CardTitle className="text-[20px] font-[650] text-slate-600">
             Post Preview
            </CardTitle>
            <CardDescription>
              Preview of how the job will appear
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto pt-0">
            <JobPostPreview
              values={previewValues}
              companyName={companyName}
              branchName={branchName}
            />
          </CardContent>
          <CardFooter className="flex justify-between gap-3 border-t pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => form.reset(JOB_FORM_DEFAULT_VALUES)}
              disabled={loading}
              icon={<RefreshCcw size={18} />}
            >
              Reset
            </Button>
            <Button
              type="button"
              className="bg-[#115e59] hover:bg-[#0d4a46] shadow-neutral-400"
              disabled={loading}
              icon={<Check size={18} />}
              onClick={form.handleSubmit(onSubmit)}
            >
              {loading ? 'Creating...' : 'Submit'}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default JobAddPage;
