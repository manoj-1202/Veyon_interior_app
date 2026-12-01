import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

type VariantChecklistProps = {
  variants: string[];
  selected: string[];
  idPrefix?: string;
  onChange: (selected: string[]) => void;
};

export function VariantChecklist({ variants, selected, idPrefix = 'product', onChange }: VariantChecklistProps) {
  if (!variants.length) return null;
  return (
    <fieldset className="mt-3 rounded-lg border border-border bg-secondary/30 p-3">
      <legend className="px-1 text-xs font-medium text-muted-foreground">Select type</legend>
      <div className="flex flex-wrap gap-x-5 gap-y-3">
        {variants.map((variant) => {
          const checked = selected.includes(variant);
          const id = `${idPrefix}-${variant.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
          return (
            <div key={variant} className="flex items-center gap-2">
              <Checkbox id={id} checked={checked} onCheckedChange={(value) =>
                onChange(value ? [...selected, variant] : selected.filter((item) => item !== variant))
              } />
              <Label htmlFor={id} className="cursor-pointer text-sm font-normal">{variant}</Label>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
