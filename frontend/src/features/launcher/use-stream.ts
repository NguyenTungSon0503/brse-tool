import * as React from "react";

/** Giả lập kết quả streaming từ LLM. Đổi `run` để phát lại. */
export function useStream(text: string, run: string) {
  const key = `${run}:${text}`;
  const [state, setState] = React.useState({ key, length: 0 });
  const length = state.key === key ? state.length : 0;

  React.useEffect(() => {
    let n = 0;
    setState({ key, length: 0 });
    const id = setInterval(() => {
      n += 3;
      setState({ key, length: n });
      if (n >= text.length) clearInterval(id);
    }, 28);
    return () => clearInterval(id);
  }, [key, text.length]);

  return { out: text.slice(0, length), streaming: length < text.length };
}
