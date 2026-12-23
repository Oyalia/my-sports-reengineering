import React from "react";

function getTwemojiUrl(emoji: string) {
  const code = Array.from(emoji)
    .map((char) => char.codePointAt(0)?.toString(16))
    .filter((c) => c !== "fe0f")
    .join("-");

  return `https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/svg/${code}.svg`;
}

export function Twemoji({
  emoji,
  className = "w-5 h-5 inline-block align-middle",
}: {
  emoji: string;
  className?: string;
}) {
  if (!emoji) return null;
  const isEmoji = /\p{Emoji}/u.test(emoji);
  if (!isEmoji) return <span>{emoji}</span>;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={getTwemojiUrl(emoji)}
      alt={emoji}
      className={className}
      draggable={false}
    />
  );
}
