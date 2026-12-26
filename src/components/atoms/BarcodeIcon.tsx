import { createSvgIcon } from '@mui/material/utils';

/** Strichcode im Sucher, im Strich der übrigen Symbole. */
export const BarcodeIcon = createSvgIcon(
  <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 8V5.500A1.500 1.500 0 0 1 5.500 4H8M16 4h2.500A1.500 1.500 0 0 1 20 5.500V8M20 16v2.500a1.500 1.500 0 0 1-1.500 1.500H16M8 20H5.500A1.500 1.500 0 0 1 4 18.500V16" />
    <path d="M7.500 8.500v7M10.500 8.500v7M13.500 8.500v7M16.500 8.500v7" />
  </g>,
  'Barcode',
);
