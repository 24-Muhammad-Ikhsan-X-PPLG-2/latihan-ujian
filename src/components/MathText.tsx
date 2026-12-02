"use client";
import { FC, Fragment } from "react";
import { InlineMath, BlockMath } from "react-katex";

import "katex/dist/katex.min.css";

interface MathTextProps {
  text: string;
}

export const MathText: FC<MathTextProps> = ({ text }) => {
  // Memecah string berdasarkan pola $$...$$ (block) atau $...$ (inline)
  const parts = text.split(/(\$\$[\s\S]*?\$\$|\$[^\$]*?\$)/g);

  return (
    <span>
      {parts.map((part, index) => {
        if (part.startsWith("$$") && part.endsWith("$$")) {
          const math = part.slice(2, -2);
          return <BlockMath key={index} math={math} />;
        }
        if (part.startsWith("$") && part.endsWith("$")) {
          const math = part.slice(1, -1);
          return <InlineMath key={index} math={math} />;
        }
        return <Fragment key={index}>{part}</Fragment>;
      })}
    </span>
  );
};
