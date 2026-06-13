export const validateCompanyName = (value:string) => {
  const name = value.trim();

  if (!name) return "Company name is required";

  if (name.length < 2) {
    return "Company name must be at least 2 characters";
  }

  if (name.length > 100) {
    return "Company name cannot exceed 100 characters";
  }

  if (/^\d+$/.test(name)) {
    return "Company name cannot contain only numbers";
  }

  if (!/^[a-zA-Z0-9]/.test(name)) {
    return "Company name must start with a letter or number";
  }

  if (!/[a-zA-Z]/.test(name)) {
    return "Company name must contain at least one letter";
  }

  if (!/^[a-zA-Z0-9\s&.,'-]+$/.test(name)) {
    return "Invalid company name";
  }

  return "";
};

 export const validateBrandName = (value: string): string => {
  const name = value.trim();

  if (!name) {
    return "Brand name is required";
  }

  if (name.length < 2) {
    return "Brand name must be at least 2 characters";
  }

  if (name.length > 100) {
    return "Brand name cannot exceed 100 characters";
  }


  if (/^\d+$/.test(name)) {
    return "Brand name cannot contain only numbers";
  }


  if (!/[a-zA-Z]/.test(name)) {
    return "Brand name must contain at least one letter";
  }


  if (!/^[a-zA-Z0-9]/.test(name)) {
    return "Brand name must start with a letter or number";
  }


  if (/\s{2,}/.test(name)) {
    return "Multiple consecutive spaces are not allowed";
  }

 
  if (/[<>]/.test(name)) {
    return "Invalid characters in brand name";
  }


  if (!/^[a-zA-Z0-9\s&.,'!()-]+$/.test(name)) {
    return "Brand name contains unsupported characters";
  }

  return "";
};

export const validateMobile = (value: string): string => {
  const mobile = value.trim();

  if (!mobile) {
    return "Mobile number is required";
  }

  const regex = /^(?:\+91|91)?[6-9]\d{9}$/;

  if (!regex.test(mobile)) {
    return "Enter a valid mobile number";
  }

  return "";
};