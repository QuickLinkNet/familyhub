import { FormControl, InputLabel, MenuItem, Select, Stack, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { categoryMeta, shoppingCategories } from '../constants/categories';
import type { ShoppingCategory } from '../types/shopping';

interface CategoryMenuProps {
  value: ShoppingCategory;
  onChange: (value: ShoppingCategory) => void;
  compact?: boolean;
}

export function CategoryMenu({ value, onChange, compact = false }: CategoryMenuProps) {
  if (compact) {
    return (
      <ToggleButtonGroup className="fh-shopping-category-chips" exclusive value={value} onChange={(_, next) => next && onChange(next)} aria-label="Bereich" role="radiogroup">
        {shoppingCategories.map(category => <ToggleButton key={category} value={category} aria-label={categoryMeta[category].label}>{categoryMeta[category].icon} {categoryMeta[category].label}</ToggleButton>)}
      </ToggleButtonGroup>
    );
  }
  return (
    <FormControl className="fh-shopping-category-select" size="small">
      <InputLabel id="shopping-category-label">Bereich</InputLabel>
      <Select labelId="shopping-category-label" label="Bereich" value={value} onChange={event => onChange(event.target.value as ShoppingCategory)}>
        {shoppingCategories.map(category => <MenuItem key={category} value={category}>{categoryMeta[category].icon} {categoryMeta[category].label}</MenuItem>)}
      </Select>
    </FormControl>
  );
}

export function CategoryChips({ value, onChange }: Omit<CategoryMenuProps, 'compact'>) {
  return <Stack className="fh-shopping-category-chips-wrap"><CategoryMenu value={value} onChange={onChange} compact /></Stack>;
}
