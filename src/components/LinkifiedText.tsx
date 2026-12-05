import { Fragment } from "react";

// Matches http(s)://..., www...., and email addresses.
const LINK_PATTERN = /(https?:\/\/[^\s<]+|www\.[^\s<]+|[\w.+-]+@[\w-]+\.[\w.-]+)/gi;
// Punctuation that usually ends a sentence rather than belonging to the URL.
const TRAILING_PUNCTUATION = /[.,;:!?)\]}'"]+$/;

const toHref = (value: string) => {
  if (/^https?:\/\//i.test(value)) return value;
  if (/^www\./i.test(value)) return `https://${value}`;
  return `mailto:${value}`;
};

const LinkifiedText = ({ text }: { text: string }) => {
  const parts = text.split(LINK_PATTERN);

  return (
    <>
      {parts.map((part, index) => {
        // split() with a capture group puts matches at odd indexes.
        if (index % 2 === 0) return <Fragment key={index}>{part}</Fragment>;

        const trailing = part.match(TRAILING_PUNCTUATION)?.[0] ?? "";
        const link = trailing ? part.slice(0, -trailing.length) : part;
        const isEmail = !/^(https?:\/\/|www\.)/i.test(link);

        return (
          <Fragment key={index}>
            <a
              href={toHref(link)}
              {...(isEmail ? {} : { target: "_blank", rel: "noopener noreferrer" })}
              className="text-accent font-medium underline underline-offset-2 break-all hover:text-primary"
            >
              {link}
            </a>
            {trailing}
          </Fragment>
        );
      })}
    </>
  );
};

export default LinkifiedText;
