/** The lime rounded-square logo mark with the 4-point spark. */
export default function SparkMark() {
  return (
    <span
      style={{
        width: 29,
        height: 29,
        borderRadius: 9,
        background: "var(--accent)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 0 18px -2px var(--accent)",
        flex: "none",
      }}
    >
      <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M12 2 C12 6.5 12.2 8.8 14 10 C15.2 11.8 17.5 12 22 12 C17.5 12 15.2 12.2 14 14 C12.2 15.2 12 17.5 12 22 C12 17.5 11.8 15.2 10 14 C8.8 12.2 6.5 12 2 12 C6.5 12 8.8 11.8 10 10 C11.8 8.8 12 6.5 12 2 Z"
          fill="#0B0C0D"
        />
      </svg>
    </span>
  );
}
