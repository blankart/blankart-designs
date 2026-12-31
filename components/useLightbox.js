import { useRef, useState } from "react";
import Lightbox from "./Lightbox";

// open(index, button) shows the viewer; closing it returns focus to that button.
export default function useLightbox(items) {
  const [start, setStart] = useState(null);
  const opener = useRef(null);
  const open = (index, button) => {
    opener.current = button;
    setStart(index);
  };
  const close = () => {
    setStart(null);
    if (opener.current?.isConnected) opener.current.focus({ preventScroll: true });
  };
  return [open, start === null ? null : <Lightbox items={items} start={start} onClose={close} />];
}
