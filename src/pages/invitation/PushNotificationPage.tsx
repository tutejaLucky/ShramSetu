import React, { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/store';
import { sendNotification } from '@/features/admin/adminPageSlice';
import { inputStyle } from '@/style/CustomStyles';
import { CircularProgress } from '@mui/material';
import { Bell, Send } from 'lucide-react';
import {
  PROFILE_IMAGE_ACCEPT,
  pushNotificationSchema,
  type PushNotificationFormData,
  validateProfileImage,
} from '@/lib/validations';
import { toast } from '@/components/ui/use-toast';

const PushNotificationPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { loading } = useSelector((state: RootState) => state.adminPage);
  const [image, setImage] = useState<File | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<PushNotificationFormData>({
    resolver: zodResolver(pushNotificationSchema),
    defaultValues: { title: '', message: '' },
    mode: 'onChange',
    reValidateMode: 'onChange',
  });

  const handleSend = async (data: PushNotificationFormData) => {
    if (image) {
      const imageValidation = validateProfileImage(image);
      if (!imageValidation.success) {
        toast({
          variant: 'destructive',
          title: 'Invalid image',
          description: imageValidation.message,
        });
        return;
      }
    }

    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('message', data.message);
    if (image) {
      formData.append('image', image);
    }

    const result = await dispatch(sendNotification(formData));
    if (sendNotification.fulfilled.match(result)) {
      form.reset();
      setImage(null);
      if (imageInputRef.current) {
        imageInputRef.current.value = '';
      }
    }
  };

  const { isValid } = form.formState;

  return (
    <div className="p-0 min-w-[500px] m-auto">
      <Card className="shadow-sm border">
        <CardHeader>
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Push Notification
          </CardTitle>
          <CardDescription>
            Send a push notification with a title and message to users.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(handleSend)}
              className="grid gap-4"
            >
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title *</FormLabel>
                    <FormControl>
                      <Input
                        id="notification-title"
                        className={inputStyle}
                        placeholder="Enter notification title"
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
                name="message"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Message *</FormLabel>
                    <FormControl>
                      <Textarea
                        id="notification-message"
                        className={inputStyle}
                        placeholder="Enter notification message"
                        rows={4}
                        maxLength={500}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid gap-2">
                <Label htmlFor="notification-image">
                  Image (Optional, JPEG/PNG)
                </Label>
                <Input
                  ref={imageInputRef}
                  id="notification-image"
                  className={inputStyle}
                  type="file"
                  accept={PROFILE_IMAGE_ACCEPT}
                  onChange={(e) => {
                    const selectedImage = e.target.files?.[0] || null;
                    if (!selectedImage) {
                      setImage(null);
                      return;
                    }
                    const validation = validateProfileImage(selectedImage);
                    if (!validation.success) {
                      toast({
                        variant: 'destructive',
                        title: 'Invalid image',
                        description: validation.message,
                      });
                      e.target.value = '';
                      setImage(null);
                      return;
                    }
                    setImage(selectedImage);
                  }}
                />
                {image ? (
                  <p className="text-sm text-muted-foreground">{image.name}</p>
                ) : null}
              </div>

             <div className="flex justify-end">
               <Button
                type="submit"
                disabled={!isValid || loading}
                className="bg-[#115e59] hover:bg-[#0d4a46] w-fit "
                icon={<Send className="mr-2 h-4 w-4" />}
              >
                {loading ? (
                  <CircularProgress size={18} sx={{ color: 'white', mr: 1 }} />
                ) : null}
                Send
              </Button>
             </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
};

export default PushNotificationPage;
