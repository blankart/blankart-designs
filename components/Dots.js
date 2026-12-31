export default function Dots({ count, index, noun, onPick, ...rest }) {
  return (
    <div className="dots" {...rest}>
      {Array.from({ length: count }, (_, i) => (
        <button type="button" className="dot" key={i} aria-label={`Show ${noun} ${i + 1}`}
          aria-current={i === index} onClick={() => onPick(i)} />
      ))}
    </div>
  );
}
