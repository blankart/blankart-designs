import { Fragment } from "react";

// Stops words such as T-shirt and T-shirts from breaking at the hyphen.
export const keepTogether = (text) =>
  text.split(/(t-shirts?)/i).map((part, i) => (i % 2 ? <span className="nowrap" key={i}>{part}</span> : part));

// Each word is its own unbreakable unit, separated by ordinary spaces.
export const words = (text) =>
  text.split(" ").map((word, i) => (
    <Fragment key={i}>
      {i ? " " : null}
      <span className="u">{word}</span>
    </Fragment>
  ));
