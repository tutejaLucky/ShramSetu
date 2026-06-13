import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CircularProgress } from '@mui/material';
import { RotateCcw, Send } from 'lucide-react';
import { orshAxios } from '@/axiosIntercepter';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Form,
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
import { toast } from '@/components/ui/use-toast';
import {
  grievanceComplaintDefaultValues,
  grievanceComplaintSchema,
  type GrievanceComplaintFormData,
  type GrievanceComplaintFormInput,
} from '@/lib/validations';
import { cn } from '@/lib/utils';
import { inputStyle } from '@/style/CustomStyles';

const fieldInputClass = cn(inputStyle, 'bg-white');
const selectTriggerClass = cn(inputStyle, 'bg-white w-full');

const GrievanceComplaintForm = () => {
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<
    GrievanceComplaintFormInput,
    unknown,
    GrievanceComplaintFormData
  >({
    resolver: zodResolver(grievanceComplaintSchema),
    defaultValues: grievanceComplaintDefaultValues,
    mode: 'onChange',
    reValidateMode: 'onChange',
  });

  const handleReset = () => {
    form.reset(grievanceComplaintDefaultValues);
  };

  const handleSubmit = async (data: GrievanceComplaintFormData) => {
    setSubmitting(true);
    try {
      const response = await orshAxios.post('/grievance/submit', {
        fullName: data.fullName.trim(),
        email: data.email.trim(),
        contactNumber: data.contactNumber.trim(),
        address: data.address.trim(),
        filedBy: data.filedBy,
        dateOfIncident: data.dateOfIncident,
        natureOfGrievance: data.natureOfGrievance.trim(),
        descriptionOfGrievance: data.descriptionOfGrievance.trim(),
        supportingEvidence: data.supportingEvidence?.trim() || undefined,
        desiredOutcome: data.desiredOutcome.trim(),
        communicationContact: data.communicationContact.trim(),
        signature: data.signature.trim(),
        signatureDate: data.signatureDate,
      });

      const payload = response.data as { success?: boolean; message?: string };
      if (payload?.success === false) {
        toast({
          variant: 'destructive',
          title: 'Submission failed',
          description: payload.message ?? 'Unable to submit grievance.',
        });
        return;
      }

      toast({
        title: 'Grievance submitted',
        description:
          payload?.message ??
          'Your grievance has been submitted. You will receive an acknowledgement shortly.',
      });
      handleReset();
    } catch {
      // Error toast is handled by axios interceptor.
    } finally {
      setSubmitting(false);
    }
  };

  const { isValid } = form.formState;

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleSubmit)}
        className="bg-neutral-50 border border-neutral-200 p-6 rounded-lg mt-4 shadow-sm"
      >
        <p className="font-semibold text-teal-600 mb-4">Personal Information:</p>
        <div className="space-y-4 text-slate-600">
          <FormField
            control={form.control}
            name="fullName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Full Name *</FormLabel>
                <FormControl>
                  <Input
                    className={fieldInputClass}
                    placeholder="Enter your full name"
                    maxLength={50}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email Address *</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    className={fieldInputClass}
                    placeholder="Enter your email address"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="contactNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Contact Number *</FormLabel>
                <FormControl>
                  <Input
                    type="tel"
                    className={fieldInputClass}
                    placeholder="Enter 10-digit mobile number"
                    maxLength={10}
                    {...field}
                    onChange={(e) =>
                      field.onChange(e.target.value.replace(/\D/g, '').slice(0, 10))
                    }
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="address"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Address *</FormLabel>
                <FormControl>
                  <Input
                    className={fieldInputClass}
                    placeholder="Enter your address"
                    maxLength={200}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="filedBy"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Filed by (Self or legal heir) *</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger className={selectTriggerClass}>
                      <SelectValue placeholder="Select who is filing" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="Self">Self</SelectItem>
                    <SelectItem value="Legal heir">Legal heir</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <p className="font-semibold text-teal-600 mb-4 mt-6">Details of Grievance:</p>
        <div className="space-y-4 text-slate-600">
          <FormField
            control={form.control}
            name="dateOfIncident"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Date of Incident *</FormLabel>
                <FormControl>
                  <Input type="date" className={fieldInputClass} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="natureOfGrievance"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Nature of Grievance (e.g., unauthorised access, data breach, misuse of
                  Personal Data) *
                </FormLabel>
                <FormControl>
                  <Input
                    className={fieldInputClass}
                    placeholder="Describe the nature of grievance"
                    maxLength={200}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="descriptionOfGrievance"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Description of Grievance (please provide as much detail as possible) *
                </FormLabel>
                <FormControl>
                  <Textarea
                    className={fieldInputClass}
                    placeholder="Provide detailed description"
                    rows={4}
                    maxLength={2000}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="supportingEvidence"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Any supporting evidence or documentation (if available)
                </FormLabel>
                <FormControl>
                  <Textarea
                    className={fieldInputClass}
                    placeholder="Describe any supporting evidence or documentation"
                    rows={4}
                    maxLength={2000}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <p className="font-semibold text-teal-600 mb-4 mt-6">Resolution Expectations:</p>
        <div className="space-y-4 text-slate-600">
          <FormField
            control={form.control}
            name="desiredOutcome"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Desired Outcome or Resolution *</FormLabel>
                <FormControl>
                  <Textarea
                    className={fieldInputClass}
                    placeholder="Describe your desired outcome"
                    rows={4}
                    maxLength={2000}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="communicationContact"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Contact details for Communication *</FormLabel>
                <FormControl>
                  <Input
                    className={fieldInputClass}
                    placeholder="Preferred email or phone for follow-up"
                    maxLength={200}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <p className="font-semibold text-teal-600 mb-4 mt-6">Declaration:</p>
        <p className="text-slate-600 mb-4">
          I hereby declare that the information provided above is true and accurate to the best
          of my knowledge. I understand that providing false information may result in the
          dismissal of my grievance.
        </p>
        <p className="text-slate-600 mb-4">
          By submitting this form, I consent to the processing of the personal information
          provided solely for the purpose of investigating and resolving the grievance.
        </p>

        <FormField
          control={form.control}
          name="declaration"
          render={({ field }) => (
            <FormItem className="flex flex-row items-start gap-3 space-y-0 rounded-md border border-neutral-200 bg-white p-4">
              <FormControl>
                <Checkbox
                  checked={field.value === true}
                  onCheckedChange={(checked) => field.onChange(checked === true)}
                />
              </FormControl>
              <div className="space-y-1 leading-none">
                <FormLabel className="font-normal text-slate-600">
                  I accept the above declaration and consent *
                </FormLabel>
                <FormMessage />
              </div>
            </FormItem>
          )}
        />

        <div className="space-y-4 text-slate-600 mt-4">
          <FormField
            control={form.control}
            name="signature"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Signature *</FormLabel>
                <FormControl>
                  <Input
                    className={fieldInputClass}
                    placeholder="Type your full name as signature"
                    maxLength={100}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="signatureDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Date *</FormLabel>
                <FormControl>
                  <Input type="date" className={fieldInputClass} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="flex flex-wrap justify-end gap-3 mt-6 pt-4 border-t border-neutral-200">
          <Button
            type="button"
            variant="outline"
            onClick={handleReset}
            disabled={submitting}
            className="flex items-center gap-2"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </Button>
          <Button
            type="submit"
            disabled={!isValid || submitting}
            className="bg-[#115e59] hover:bg-[#0d4a46] flex items-center gap-2"
          >
            {submitting ? <CircularProgress size={18} sx={{ color: 'white' }} /> : null}
            <Send className="h-4 w-4" />
            Submit
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default GrievanceComplaintForm;
