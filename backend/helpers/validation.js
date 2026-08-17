export const validateUserData = ({ name, email, password, address }) => {
  if (!name || name.trim().length < 20 || name.trim().length > 60) {
    return {
      isValid: false,
      message: "Name must be between 20 and 60 characters long.",
    };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    return {
      isValid: false,
      message: "Invalid email format.",
    };
  }

  if (!address || address.trim().length > 400) {
    return {
      isValid: false,
      message: "Address cannot exceed 400 characters.",
    };
  }

  return validatePassword(password);
};

export const validatePassword = (password) => {
  if (!password || password.length < 8 || password.length > 16) {
    return {
      isValid: false,
      message: "Password must be between 8 and 16 characters long.",
    };
  }

  const hasUppercase = /[A-Z]/.test(password);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  if (!hasUppercase) {
    return {
      isValid: false,
      message: "Password must include at least one uppercase letter.",
    };
  }

  if (!hasSpecial) {
    return {
      isValid: false,
      message: "Password must include at least one special character.",
    };
  }

  return { isValid: true };
};
