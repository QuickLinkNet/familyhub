import { OpenInNewRounded, PhotoOutlined } from '@mui/icons-material';

/** Quellenangabe: Daten ODbL, Bilder CC BY-SA. */
export function OpenFoodFactsNote({ code }: { code?: string }) {
  return (
    <a className="fh-open-food-facts" href={code ? `https://world.openfoodfacts.org/product/${code}` : 'https://world.openfoodfacts.org'} target="_blank" rel="noreferrer">
      <PhotoOutlined /><span>Namen und Bilder kommen von <b>Open Food Facts</b>, einer freien Datenbank.</span><OpenInNewRounded />
    </a>
  );
}
