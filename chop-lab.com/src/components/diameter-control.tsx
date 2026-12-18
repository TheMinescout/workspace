import { Label } from "@/components/ui/label";
import { CHOP_DIAMETER } from "@/lib/chop";
import { useLength } from "@/lib/units";

/**
 * Slider for the chop's engraved face diameter. The value stays canonical in
 * millimetres; the readout and endpoint labels follow the visitor's unit.
 */
export function DiameterControl({
  id,
  valueMm,
  onChangeMm,
}: {
  id: string;
  valueMm: number;
  onChangeMm: (mm: number) => void;
}) {
  const { format } = useLength();
  const helpId = `${id}-help`;

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-3">
        <Label htmlFor={id}>Face diameter</Label>
        <span className="text-sm font-medium tabular-nums">{format(valueMm)}</span>
      </div>
      <input
        id={id}
        type="range"
        min={CHOP_DIAMETER.min}
        max={CHOP_DIAMETER.max}
        step={1}
        value={valueMm}
        aria-valuetext={format(valueMm)}
        aria-describedby={helpId}
        onChange={(event) => onChangeMm(Number(event.target.value))}
        className="diameter-slider"
      />
      <div className="flex justify-between text-[11px] text-muted">
        <span>{format(CHOP_DIAMETER.min)}</span>
        <span>{format(CHOP_DIAMETER.max)}</span>
      </div>
      <p id={helpId} className="text-xs text-muted">
        The engraved face. Larger faces hold more detail and may add print time.
      </p>
    </div>
  );
}
