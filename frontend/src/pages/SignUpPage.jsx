import { useState } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { Eye, EyeOff, Lock, Mail, MessageSquare, User } from "lucide-react";
import { Link } from "react-router-dom";
import { validateForm } from "../lib/validation";
import AuthImagePattern from "../components/AuthImagePattern";
import toast from "react-hot-toast";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";

/**
 * SignUpPage component for user registration
 * Handles form validation and submission
 */
const SignUpPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState({});

  const { signup, isSigningUp } = useAuthStore();

  // Define validation rules for the form
  const validationRules = {
    fullName: { required: true, label: "Full name" },
    email: { required: true, email: true },
    password: { required: true, password: true }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validate form using the validation utility
    const validationErrors = validateForm(formData, validationRules);
    setErrors(validationErrors);
    
    // If there are no errors, proceed with signup
    if (Object.keys(validationErrors).length === 0) {
      signup(formData).catch(error => {
        toast.error(error?.response?.data?.message || "Signup failed. Please try again.");
      });
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* left side */}
      <div className="flex flex-col justify-center items-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-8">
          {/* LOGO */}
          <div className="text-center mb-8">
            <div className="flex flex-col items-center gap-2 group">
              <div
                className="size-12 rounded-xl bg-primary/10 flex items-center justify-center 
              group-hover:bg-primary/20 transition-colors"
              >
                <MessageSquare className="size-6 text-primary" />
              </div>
              <h1 className="text-2xl font-bold mt-2">Create Account</h1>
              <p className="text-base-content/60">Get started with your free account</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <Input
              id="fullName"
              type="text"
              label="Full Name"
              placeholder="You name"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              error={errors.fullName}
              icon={<User className="size-5 text-base-content/40" />}
            />

            <Input
              id="email"
              type="email"
              label="Email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              error={errors.email}
              icon={<Mail className="size-5 text-base-content/40" />}
            />

            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              label="Password"
              placeholder="••••••••"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              error={errors.password}
              icon={<Lock className="size-5 text-base-content/40" />}
              rightIcon={showPassword ? 
                <EyeOff className="size-5 text-base-content/40" /> : 
                <Eye className="size-5 text-base-content/40" />
              }
              onRightIconClick={() => setShowPassword(!showPassword)}
            />

            <Button 
              type="submit" 
              variant="primary" 
              className="w-full" 
              isLoading={isSigningUp}
            >
              Create Account
            </Button>
          </form>

          <div className="text-center">
            <p className="text-base-content/60">
              Already have an account?{" "}
              <Link to="/login" className="link link-primary">
                login
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* right side */}
      <AuthImagePattern
        title="Join our community"
        subtitle="Connect with friends, share moments, and stay in touch with your loved ones."
      />
    </div>
  );
};
export default SignUpPage;
