import React from 'react';
import { cn } from "../../lib/utils";

/**
 * Input Component
 * @component
 * @param {Object} props - Component props
 * @param {string} props.id - Unique identifier for the input
 * @param {string} props.type - Input type (text, email, password, etc.)
 * @param {string} props.label - Label text for the input
 * @param {string} props.placeholder - Placeholder text
 * @param {string} props.value - Current input value
 * @param {Function} props.onChange - Change handler function
 * @param {string} [props.error] - Error message to display
 * @param {React.ReactNode} [props.icon] - Icon to display on the left side
 * @param {React.ReactNode} [props.rightIcon] - Icon to display on the right side
 * @param {Function} [props.onRightIconClick] - Click handler for the right icon
 * @param {string} [props.className] - Additional CSS classes
 * @returns {JSX.Element} - Rendered Input component
 */
const Input = ({
  id,
  type = 'text',
  label,
  placeholder,
  value,
  onChange,
  error,
  icon,
  rightIcon,
  onRightIconClick,
  className = '',
  ...props
}) => {
  return (
    <div className="form-control w-full">
      {label && (
        <label htmlFor={id} className="label">
          <span className="label-text font-medium">{label}</span>
        </label>
      )}
      <div className="relative">
        {icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            {icon}
          </div>
        )}
        <input
          id={id}
          type={type}
          className={cn(
            "input input-bordered w-full",
            icon && "pl-10",
            error && "input-error",
            className
          )}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          {...props}
        />
        {rightIcon && (
          <button
            type="button"
            className="absolute inset-y-0 right-0 pr-3 flex items-center"
            onClick={onRightIconClick}
          >
            {rightIcon}
          </button>
        )}
      </div>
      {error && <p className="text-error text-sm mt-1">{error}</p>}
    </div>
  );
};

export default Input;