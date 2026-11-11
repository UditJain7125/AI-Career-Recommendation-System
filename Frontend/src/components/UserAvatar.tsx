import React, { useState } from "react";

interface UserAvatarProps {
  name?: string;
  src?: string | null;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  name = "User",
  src,
  size = "md",
  className = "",
}) => {
  const [hasError, setHasError] = useState(false);

  // Compute initials
  const initials = (() => {
    if (!name || name.trim().length === 0) return "U";
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  })();

  const sizeClasses = {
    sm: "avatar-sm",
    md: "avatar-md",
    lg: "avatar-lg",
    xl: "avatar-xl",
  };

  const showImage = Boolean(src && !hasError);

  return (
    <div
      className={`user-avatar ${sizeClasses[size]} ${className}`}
      title={name}
      aria-label={name}
    >
      {showImage ? (
        <img
          src={src as string}
          alt={name}
          className="user-avatar-img"
          onError={() => setHasError(true)}
          loading="lazy"
        />
      ) : (
        <span className="user-avatar-initials">{initials}</span>
      )}
    </div>
  );
};

export default UserAvatar;
