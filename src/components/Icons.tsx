import type { SVGProps } from "react";

export type IconName =
  | "arrow-right"
  | "arrow-up-right"
  | "arrow-down"
  | "menu"
  | "close"
  | "globe"
  | "exchange"
  | "shield"
  | "truck"
  | "tag"
  | "compass"
  | "check"
  | "quote"
  | "mail"
  | "phone"
  | "pin"
  | "clock"
  | "whatsapp"
  | "linkedin"
  | "facebook"
  | "instagram"
  | "ship"
  | "box"
  | "plus"
  | "minus"
  | "chevron-left"
  | "chevron-right"
  | "file"
  | "spark"
  | "leaf"
  | "send"
  | "bag"
  | "heart"
  | "search"
  | "star"
  | "trash"
  | "eye"
  | "sliders"
  | "lock"
  | "gift"
  | "refresh"
  | "grid"
  | "users"
  | "settings"
  | "logout"
  | "download"
  | "print"
  | "calendar"
  | "edit"
  | "chevron-down";

type IconProps = SVGProps<SVGSVGElement> & {
  name: IconName;
};

export function Icon({ name, className = "h-5 w-5", strokeWidth = 1.6, ...props }: IconProps) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      focusable="false"
      {...common}
      {...props}
    >
      {name === "arrow-right" && (
        <>
          <path d="M4 12h15" />
          <path d="m13 6 6 6-6 6" />
        </>
      )}
      {name === "arrow-up-right" && (
        <>
          <path d="M7 17 17 7" />
          <path d="M8 7h9v9" />
        </>
      )}
      {name === "arrow-down" && (
        <>
          <path d="M12 4v15" />
          <path d="m6 13 6 6 6-6" />
        </>
      )}
      {name === "menu" && (
        <>
          <path d="M4 8h16" />
          <path d="M4 16h16" />
        </>
      )}
      {name === "close" && (
        <>
          <path d="m6 6 12 12" />
          <path d="M18 6 6 18" />
        </>
      )}
      {name === "globe" && (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18" />
          <path d="M12 3c2.4 2.4 3.5 5.4 3.5 9s-1.1 6.6-3.5 9c-2.4-2.4-3.5-5.4-3.5-9S9.6 5.4 12 3Z" />
        </>
      )}
      {name === "exchange" && (
        <>
          <path d="M4 8h13" />
          <path d="m14 5 3 3-3 3" />
          <path d="M20 16H7" />
          <path d="m10 13-3 3 3 3" />
        </>
      )}
      {name === "shield" && (
        <>
          <path d="M12 3 5 6v5.5c0 4.3 2.8 7.7 7 9.5 4.2-1.8 7-5.2 7-9.5V6l-7-3Z" />
          <path d="m9 12 2 2 4-4" />
        </>
      )}
      {name === "truck" && (
        <>
          <path d="M3 6h11v11H3z" />
          <path d="M14 10h3l4 4v3h-7" />
          <circle cx="7" cy="18" r="2" />
          <circle cx="17" cy="18" r="2" />
        </>
      )}
      {name === "tag" && (
        <>
          <path d="m20 13-7 7L4 11V4h7l9 9Z" />
          <circle cx="8.5" cy="8.5" r="1.3" />
        </>
      )}
      {name === "compass" && (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" />
        </>
      )}
      {name === "check" && <path d="m5 12 4.5 4.5L19 7" />}
      {name === "quote" && (
        <>
          <path d="M9.5 7H5.8A1.8 1.8 0 0 0 4 8.8v3.4A1.8 1.8 0 0 0 5.8 14h2.5c0 2.2-1.3 3.5-3.3 4.2" />
          <path d="M19.5 7h-3.7A1.8 1.8 0 0 0 14 8.8v3.4a1.8 1.8 0 0 0 1.8 1.8h2.5c0 2.2-1.3 3.5-3.3 4.2" />
        </>
      )}
      {name === "mail" && (
        <>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3.5 7 8.5 6 8.5-6" />
        </>
      )}
      {name === "phone" && (
        <path d="M7.1 3.7 5.3 5.4c-.8.8-1 1.9-.6 3 1.7 4.7 5.2 8.1 9.9 9.9 1.1.4 2.2.2 3-.6l1.7-1.8c.7-.7.6-1.8-.2-2.4l-2.4-1.7c-.6-.4-1.4-.3-1.9.2l-1.2 1.2a13.4 13.4 0 0 1-4-4L10.8 8c.5-.5.6-1.3.2-1.9L9.3 3.9c-.6-.8-1.7-1-2.2-.2Z" />
      )}
      {name === "pin" && (
        <>
          <path d="M20 10c0 5.2-8 11-8 11s-8-5.8-8-11a8 8 0 1 1 16 0Z" />
          <circle cx="12" cy="10" r="2.5" />
        </>
      )}
      {name === "clock" && (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3.5 2" />
        </>
      )}
      {name === "whatsapp" && (
        <>
          <path d="M20.5 11.7a8.5 8.5 0 0 1-12.6 7.5L3.5 20.5l1.4-4.3a8.5 8.5 0 1 1 15.6-4.5Z" />
          <path d="M8.6 7.8c.2-.5.4-.5.7-.5h.5c.2 0 .4 0 .6.4l.8 1.8c.1.3 0 .5-.1.7l-.5.7c-.1.1-.2.3 0 .6.4.7 1.7 2 2.6 2.3.2.1.4 0 .5-.1l.6-.7c.2-.2.4-.2.6-.1l1.8 1c.3.1.4.3.4.5 0 .3-.2 1.4-.8 1.8-.6.5-1.4.8-2.5.5-1.9-.5-3.8-1.8-5.2-3.4-.8-.9-1.5-2-1.6-2.9-.1-1 .1-1.7.6-2.6Z" />
        </>
      )}
      {name === "linkedin" && (
        <>
          <rect x="3.5" y="3.5" width="17" height="17" rx="2" />
          <path d="M7.5 10v6.5" />
          <path d="M7.5 7.3v.1" />
          <path d="M11.5 16.5V10" />
          <path d="M11.5 12.8c0-1.6 1-2.8 2.6-2.8s2.4 1.1 2.4 2.8v3.7" />
        </>
      )}
      {name === "facebook" && (
        <path d="M14.5 21v-8h2.7l.4-3h-3.1V8.2c0-.9.3-1.5 1.6-1.5h1.7V4a22 22 0 0 0-2.5-.1c-2.5 0-4.2 1.5-4.2 4.3V10H8.4v3h2.7v8" />
      )}
      {name === "instagram" && (
        <>
          <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
          <circle cx="12" cy="12" r="4" />
          <path d="M17.3 6.8h.1" />
        </>
      )}
      {name === "ship" && (
        <>
          <path d="M4 17.5 5 10h14l1 7.5c-2.7 1.7-5.3 2.5-8 2.5s-5.3-.8-8-2.5Z" />
          <path d="M7 10V6h10v4" />
          <path d="M12 3v3" />
        </>
      )}
      {name === "box" && (
        <>
          <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
          <path d="m4.5 7.8 7.5 4.3 7.5-4.3" />
          <path d="M12 21v-8.9" />
        </>
      )}
      {name === "plus" && (
        <>
          <path d="M12 5v14" />
          <path d="M5 12h14" />
        </>
      )}
      {name === "minus" && <path d="M5 12h14" />}
      {name === "chevron-left" && <path d="m15 5-7 7 7 7" />}
      {name === "chevron-right" && <path d="m9 5 7 7-7 7" />}
      {name === "file" && (
        <>
          <path d="M6 3h8l4 4v14H6V3Z" />
          <path d="M14 3v5h5" />
          <path d="M9 13h6" />
          <path d="M9 17h4" />
        </>
      )}
      {name === "spark" && (
        <>
          <path d="M12 3c.5 5.2 3.8 8.5 9 9-5.2.5-8.5 3.8-9 9-.5-5.2-3.8-8.5-9-9 5.2-.5 8.5-3.8 9-9Z" />
          <path d="M19 2v3" />
          <path d="M20.5 3.5h-3" />
        </>
      )}
      {name === "leaf" && (
        <>
          <path d="M20 4c-8 0-14 3.3-14 9.5A6.5 6.5 0 0 0 12.5 20C18.7 20 20 11.5 20 4Z" />
          <path d="M4 21c2-6 5.5-9.5 11-12" />
        </>
      )}
      {name === "send" && (
        <>
          <path d="m21 3-8.5 18-2.4-7.1L3 11.5 21 3Z" />
          <path d="m10.1 13.9 4.4-4.4" />
        </>
      )}
      {name === "bag" && (
        <>
          <path d="M5 8h14l-1 13H6L5 8Z" />
          <path d="M9 8V6a3 3 0 0 1 6 0v2" />
        </>
      )}
      {name === "heart" && (
        <path d="M12 20.5S3.5 15.3 3.5 9.4A4.9 4.9 0 0 1 12 6a4.9 4.9 0 0 1 8.5 3.4c0 5.9-8.5 11.1-8.5 11.1Z" />
      )}
      {name === "search" && (
        <>
          <circle cx="11" cy="11" r="7" />
          <path d="m16.2 16.2 4.3 4.3" />
        </>
      )}
      {name === "star" && (
        <path d="m12 3.4 2.6 5.3 5.9.9-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.9L12 3.4Z" />
      )}
      {name === "trash" && (
        <>
          <path d="M4.5 7h15" />
          <path d="M9.5 7V4.8h5V7" />
          <path d="M6.5 7 7.5 21h9l1-14" />
          <path d="M10 11v6M14 11v6" />
        </>
      )}
      {name === "eye" && (
        <>
          <path d="M2.8 12S6 5.8 12 5.8 21.2 12 21.2 12 18 18.2 12 18.2 2.8 12 2.8 12Z" />
          <circle cx="12" cy="12" r="2.8" />
        </>
      )}
      {name === "sliders" && (
        <>
          <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
          <circle cx="15" cy="7" r="2" />
          <circle cx="9" cy="17" r="2" />
        </>
      )}
      {name === "lock" && (
        <>
          <rect x="4.5" y="10" width="15" height="10.5" rx="2" />
          <path d="M8 10V7.5a4 4 0 0 1 8 0V10" />
        </>
      )}
      {name === "gift" && (
        <>
          <path d="M3.5 9h17v4h-17zM5 13h14v8H5zM12 9v12" />
          <path d="M12 9C9 9 6.5 8 6.5 5.8 6.5 4.2 7.8 3 9.3 3 11.6 3 12 6.5 12 9ZM12 9c3 0 5.5-1 5.5-3.2C17.5 4.2 16.2 3 14.7 3 12.4 3 12 6.5 12 9Z" />
        </>
      )}
      {name === "refresh" && (
        <>
          <path d="M20 11a8 8 0 0 0-13.9-5L4 8" />
          <path d="M4 4v4h4" />
          <path d="M4 13a8 8 0 0 0 13.9 5L20 16" />
          <path d="M20 20v-4h-4" />
        </>
      )}
      {name === "grid" && (
        <>
          <rect x="3.5" y="3.5" width="7" height="7" rx="1.2" />
          <rect x="13.5" y="3.5" width="7" height="7" rx="1.2" />
          <rect x="3.5" y="13.5" width="7" height="7" rx="1.2" />
          <rect x="13.5" y="13.5" width="7" height="7" rx="1.2" />
        </>
      )}
      {name === "users" && (
        <>
          <circle cx="9" cy="8" r="3.2" />
          <path d="M3.5 20c0-3.2 2.5-5.5 5.5-5.5s5.5 2.3 5.5 5.5" />
          <path d="M16 5.4a3.2 3.2 0 0 1 0 6.2" />
          <path d="M17.5 14.9c1.8.7 3 2.4 3 4.6" />
        </>
      )}
      {name === "settings" && (
        <>
          <circle cx="12" cy="12" r="3" />
          <path d="M19 12a7 7 0 0 0-.14-1.4l2-1.5-2-3.4-2.3 1a7 7 0 0 0-2.4-1.4L13.8 2h-3.6l-.36 2.7a7 7 0 0 0-2.4 1.4l-2.3-1-2 3.4 2 1.5a7 7 0 0 0 0 2.8l-2 1.5 2 3.4 2.3-1a7 7 0 0 0 2.4 1.4l.36 2.7h3.6l.36-2.7a7 7 0 0 0 2.4-1.4l2.3 1 2-3.4-2-1.5A7 7 0 0 0 19 12Z" />
        </>
      )}
      {name === "logout" && (
        <>
          <path d="M14 4h4.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H14" />
          <path d="M10 8l-4 4 4 4" />
          <path d="M6 12h9" />
        </>
      )}
      {name === "download" && (
        <>
          <path d="M12 3v12" />
          <path d="m7 10 5 5 5-5" />
          <path d="M4 20h16" />
        </>
      )}
      {name === "print" && (
        <>
          <path d="M7 8V3h10v5" />
          <rect x="3.5" y="8" width="17" height="9" rx="1.5" />
          <path d="M7 14h10v7H7z" />
          <path d="M17 11h.1" />
        </>
      )}
      {name === "calendar" && (
        <>
          <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
          <path d="M3.5 10h17M8 3v4M16 3v4" />
        </>
      )}
      {name === "edit" && (
        <>
          <path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3Z" />
          <path d="m14.5 5.5 3 3" />
        </>
      )}
      {name === "chevron-down" && <path d="m6 9 6 6 6-6" />}
    </svg>
  );
}
