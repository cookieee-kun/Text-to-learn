import { useState, useId } from "react";
import type { Quiz } from "../../types/course";
export function MCQBlock({ question, options, answer, explanation }: Quiz) {
  const [choice, select] = useState<number>();
  const group = useId();
  return (
    <fieldset className="space-y-2">
      <legend className="font-bold mb-3">{question}</legend>
      {options.map((option, i) => (
        <label
          key={i}
          className="flex gap-3 items-center cursor-pointer border rounded-xl border-stone-200 p-3 has-checked:bg-teal-50 has-checked:border-teal-700"
        >
          <input
            type="radio"
            name={group}
            className="accent-teal-700"
            checked={choice === i}
            onChange={() => select(i)}
          />
          {option}
        </label>
      ))}
      <p role="status" className="font-medium">
        {choice !== undefined &&
          (choice === answer ? `Correct! ${explanation ?? ""}` : "Try again.")}
      </p>
    </fieldset>
  );
}
