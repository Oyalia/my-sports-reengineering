import React from 'react';

function getTwemojiUrl(emoji: string) {
  // Extract all code points and filter out the variant selector (fe0f) if present
  // unless it's required (for flags it's usually not)
  const code = Array.from(emoji)
    .map((char) => char.codePointAt(0)?.toString(16))
    .filter((c) => c !== 'fe0f')
    .join('-');
  
  return `https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/svg/${code}.svg`;
}

export function Twemoji({ emoji, className = "w-5 h-5 inline-block align-middle" }: { emoji: string, className?: string }) {
  if (!emoji) return null;
  // If it's not actually an emoji (e.g. string 'International'), just render it
  // We can loosely check if the string contains emoji characters by testing if it has surrogate pairs or specific ranges
  const isEmoji = /\p{Emoji}/u.test(emoji);
  if (!isEmoji) return <span>{emoji}</span>;

  return (
    <img 
      src={getTwemojiUrl(emoji)} 
      alt={emoji} 
      className={className} 
      draggable={false}
    />
  );
}
