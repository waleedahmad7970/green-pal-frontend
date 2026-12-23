import Link from "next/link";

const CANDY_CANE = "repeating-linear-gradient(-45deg, #ffffff 0 7px, #e23a4e 7px 14px)";

/** Festive bar at the very top of the header. Folds away once the visitor scrolls. */
export default function ChristmasTopBar({ hidden }: { hidden: boolean }) {
  return (
    <div
      aria-hidden={hidden}
      className={`overflow-hidden transition-[max-height,opacity] duration-500 ${
        hidden ? "max-h-0 opacity-0" : "max-h-20 opacity-100"
      }`}
    >
      <div className="bg-[#c8102e] text-white">
        <p className="container-edit flex items-center justify-center gap-2 sm:gap-3 py-2 text-center font-body text-xs sm:text-sm font-semibold">
          <span aria-hidden="true" className="hidden sm:inline">❄️</span>
          <span>
            <span aria-hidden="true">🎄 </span>
            Merry Christmas from Greenpal! Gift the Swag Bundle this season.{" "}
            <Link
              href="/products"
              tabIndex={hidden ? -1 : undefined}
              className="text-[#f5c451] underline underline-offset-2 whitespace-nowrap hover:text-white"
            >
              Shop now →
            </Link>
          </span>
          <span aria-hidden="true" className="hidden sm:inline">❄️</span>
        </p>
      </div>
      <div aria-hidden="true" className="h-[5px]" style={{ background: CANDY_CANE }} />
    </div>
  );
}
