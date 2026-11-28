import type { ReactNode } from "react";

function renderInline(value: string): ReactNode[] {
  return value.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((part, index) => {
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={index}
          className="border border-ink/15 bg-highlight/40 px-1.5 py-0.5 font-mono text-[0.82em] text-ink"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={index} className="font-semibold text-ink">
          {part.slice(2, -2)}
        </strong>
      );
    }

    return <span key={index}>{part}</span>;
  });
}

const DROP_CAP =
  "first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-display first-letter:text-6xl first-letter:leading-[0.72] first-letter:text-accent";

function blockLines(block: string): string[] {
  return block
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function isListLine(line: string): boolean {
  return line.startsWith("- ");
}

export function MaterialContent({ content }: { content: string }) {
  const blocks = content.split(/\n\s*\n/).filter(Boolean);

  // Paragraf pertama yang benar-benar berisi teks (bukan daftar) mendapat drop cap.
  let dropCapBlock = -1;
  for (let index = 0; index < blocks.length; index += 1) {
    const lines = blockLines(blocks[index]);
    if (lines.length === 0) continue;
    const body = lines[0].startsWith("## ") ? lines.slice(1) : lines;
    const paragraph = body.find((line) => !isListLine(line));
    if (paragraph) {
      if (/^[A-Za-z]/.test(paragraph)) dropCapBlock = index;
      break;
    }
  }

  return (
    <div className="space-y-7 text-[15.5px] leading-8 text-ink-soft">
      {blocks.map((block, blockIndex) => {
        const lines = blockLines(block);
        if (lines.length === 0) return null;
        const heading = lines[0].startsWith("## ") ? lines[0].slice(3) : null;

        if (heading) {
          const body = lines.slice(1);
          const nodes: ReactNode[] = [];
          let paragraphCount = 0;
          let listCount = 0;
          let cursor = 0;

          while (cursor < body.length) {
            if (isListLine(body[cursor])) {
              const items: string[] = [];
              while (cursor < body.length && isListLine(body[cursor])) {
                items.push(body[cursor].slice(2));
                cursor += 1;
              }
              nodes.push(
                <ul
                  key={`list-${listCount}`}
                  className="mb-4 space-y-2.5 border-l border-ink/15 pl-5 last:mb-0"
                >
                  {items.map((item, itemIndex) => (
                    <li key={itemIndex} className="relative">
                      <span className="absolute -left-[21px] top-3 h-px w-2.5 bg-accent" />
                      {renderInline(item)}
                    </li>
                  ))}
                </ul>,
              );
              listCount += 1;
            } else {
              nodes.push(
                <p
                  key={`p-${paragraphCount}`}
                  className={`mb-3 last:mb-0 ${
                    blockIndex === dropCapBlock && paragraphCount === 0 ? DROP_CAP : ""
                  }`}
                >
                  {renderInline(body[cursor])}
                </p>,
              );
              paragraphCount += 1;
              cursor += 1;
            }
          }

          return (
            <section key={blockIndex} className="pt-3">
              <h2 className="mb-3 flex items-baseline gap-3 font-display text-2xl leading-tight text-ink sm:text-[28px]">
                <span className="font-mono text-[10px] tracking-normal text-accent">§</span>
                {renderInline(heading)}
              </h2>
              {nodes}
            </section>
          );
        }

        if (lines.every(isListLine)) {
          return (
            <ul key={blockIndex} className="space-y-2.5 border-l border-ink/15 pl-5">
              {lines.map((line, lineIndex) => (
                <li key={lineIndex} className="relative">
                  <span className="absolute -left-[21px] top-3 h-px w-2.5 bg-accent" />
                  {renderInline(line.slice(2))}
                </li>
              ))}
            </ul>
          );
        }

        return (
          <p
            key={blockIndex}
            className={blockIndex === dropCapBlock ? DROP_CAP : undefined}
          >
            {lines.map((line, lineIndex) => (
              <span key={lineIndex}>
                {lineIndex > 0 ? " " : ""}
                {renderInline(line)}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}
