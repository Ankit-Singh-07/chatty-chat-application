import { cn } from "../../lib/utils";
import { Loader2 } from "lucide-react";

/**
 * @component
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Button content
 * @param {string} [props.variant="default"] - Button style variant (default, secondary, outline, ghost, link, error)
 * @param {string} [props.size="default"] - Button size (default, sm, lg, xl)
 * @param {string} [props.className=""] - Additional CSS classes
 * @param {boolean} [props.isLoading=false] - Whether the button is in loading state
 * @param {boolean} [props.disabled=false] - Whether the button is disabled
 * @returns {JSX.Element} - Rendered Button component
 */
const Button = ({
  children,
  variant = "default",
  size = "default",
  className = "",
  isLoading = false,
  disabled = false,
  ...props
}) => {
  // Available button style variants
  const variants = {
    default: "btn-primary",
    secondary: "btn-secondary",
    outline: "btn-outline",
    ghost: "btn-ghost",
    link: "btn-link",
    error: "btn-error",
  };

  // Available button sizes
  const sizes = {
    default: "btn-md",
    sm: "btn-sm",
    lg: "btn-lg",
    xl: "btn-xl",
  };

  return (
    <button
      className={cn(
        "btn",
        variants[variant],
        sizes[size],
        className,
        isLoading && "pointer-events-none"
      )}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
};

export default Button;