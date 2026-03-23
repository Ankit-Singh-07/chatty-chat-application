import { useState } from "react";
import { useAuthStore } from "../store/useAuthStore";
import AuthImagePattern from "../components/AuthImagePattern";
import { Link } from "react-router-dom";
import { Eye, EyeOff, Lock, Mail, MessageSquare } from "lucide-react";
import { validateForm } from "../lib/validation";
import toast from "react-hot-toast";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";

/**
 * LoginPage component for user authentication
 * Handles form validation and login submission
 */
const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const { login, isLoggingIn } = useAuthStore();

  // Define validation rules for the form
  const validationRules = {
    email: { required: true, email: true },
    password: { required: true }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form using the validation utility
    const validationErrors = validateForm(formData, validationRules);
    setErrors(validationErrors);
    
    // If there are no errors, proceed with login
    if (Object.keys(validationErrors).length === 0) {
      login(formData).catch(error => {
        toast.error(error?.response?.data?.message || "Login failed. Please check your credentials.");
      });
    }
  };

  return (
    <div className="h-screen grid lg:grid-cols-2">
      {/* Left Side - Form */}
      <div className="flex flex-col justify-center items-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-8">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="flex flex-col items-center gap-2 group">
              <div
                className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20
              transition-colors"
              >
                <MessageSquare className="w-6 h-6 text-primary" />
              </div>
              <h1 className="text-2xl font-bold mt-2">Welcome Back</h1>
              <p className="text-base-content/60">Sign in to your account</p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <Input
              id="email"
              type="email"
              label="Email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              error={errors.email}
              icon={<Mail className="h-5 w-5 text-base-content/40" />}
            />

            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              label="Password"
              placeholder="••••••••"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              error={errors.password}
              icon={<Lock className="h-5 w-5 text-base-content/40" />}
              rightIcon={showPassword ? 
                <EyeOff className="h-5 w-5 text-base-content/40" /> : 
                <Eye className="h-5 w-5 text-base-content/40" />
              }
              onRightIconClick={() => setShowPassword(!showPassword)}
            />

            <Button 
              type="submit" 
              variant="primary" 
              className="w-full" 
              isLoading={isLoggingIn}
            >
              Login
            </Button>
          </form>

          <div className="text-center">
            <p className="text-base-content/60">
              Don&apos;t have an account?{" "}
              <Link to="/signup" className="link link-primary">
                Create account
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Right Side - Image/Pattern */}
      <AuthImagePattern
        title={"Welcome back!"}
        subtitle={"Sign in to continue your conversations and catch up with your messages."}
      />
    </div>
  );
};
export default LoginPage;
