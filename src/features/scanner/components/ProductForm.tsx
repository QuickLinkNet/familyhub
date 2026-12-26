import { AutoAwesomeOutlined } from '@mui/icons-material';
import { Button, TextField } from '@mui/material';
import { useId, useState, type FormEvent } from 'react';
import { ChoiceChips } from '../../../components/molecules/ChoiceChips';
import { FormField } from '../../../components/molecules/FormField';
import { errorMessage } from '../../../utils/errorMessage';
import { categoryMeta, shoppingCategories } from '../../shopping/constants/categories';
import type { ShoppingCategory } from '../../shopping/types/shopping';
import { productPhotoUrl } from '../api/scannerApi';
import type { NamingTask, ProductNaming } from '../hooks/useScanSession';
import { ForgetProduct } from './ForgetProduct';
import { ProductPhotoField } from './ProductPhotoField';

interface ProductFormProps {
  task: Omit<NamingTask, 'fromQueue'>;
  pending: boolean;
  error: unknown;
  onSave: (input: ProductNaming) => void;
  onCancel: () => void;
}

/** „Das ist neu“: Foto, Name und Bereich. Danach kennt FamilyHub das Produkt für immer. */
export function ProductForm({ task: { code, product, answered }, pending, error, onSave, onCancel }: ProductFormProps) {
  const id = useId();
  const [name, setName] = useState(product?.name ?? '');
  const [category, setCategory] = useState<ShoppingCategory>(product?.category ?? 'HOUSEHOLD');
  const [photo, setPhoto] = useState<Blob | null>(null);
  const submit = (event: FormEvent) => { event.preventDefault(); if (name.trim()) onSave({ name: name.trim(), category, photo }); };
  return (
    <form className="fh-scan-sheet is-product" onSubmit={submit}>
      <header><h1>{product ? 'So heißt es bei uns' : 'Das ist neu'}</h1></header>
      <ProductPhotoField current={product?.photoId ? productPhotoUrl(code, product.photoId) : null} onPhoto={setPhoto} />
      <FormField label="Wie heißt es bei euch?" htmlFor={id}>
        <TextField id={id} fullWidth value={name} placeholder="Zum Beispiel Spülmittel" onChange={event => setName(event.target.value)} slotProps={{ htmlInput: { maxLength: 100, enterKeyHint: 'done' } }} />
      </FormField>
      <FormField label="Wo steht es im Laden?">
        <ChoiceChips label="Wo steht es im Laden?" value={category} onChange={setCategory} options={shoppingCategories.map(value => ({ value, label: `${categoryMeta[value].icon} ${categoryMeta[value].label}` }))} />
      </FormField>
      {product
        ? <ForgetProduct product={product} onForgotten={onCancel} />
        : <p className="fh-scan-hint"><AutoAwesomeOutlined /><span>{!answered && 'Die Produktdatenbank antwortet gerade nicht. '}Das fragt FamilyHub nur einmal. <b>Beim nächsten Mal piept es sofort.</b></span></p>}
      {error !== null && <p className="fh-scan-error" role="alert">{errorMessage(error, 'Das Produkt konnte nicht gespeichert werden.')}</p>}
      <footer>
        {product && <Button onClick={onCancel}>Abbrechen</Button>}
        <Button type="submit" variant="contained" disabled={pending || !name.trim()}>{pending ? 'Einen Moment …' : product ? 'Speichern' : 'Merken und aufschreiben'}</Button>
      </footer>
    </form>
  );
}
