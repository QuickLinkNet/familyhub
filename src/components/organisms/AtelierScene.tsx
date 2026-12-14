import { Box } from '@mui/material';

/** Shared Atelier background; rendered once by the authenticated shell. */
export function AtelierScene() {
  return <Box className="fh-scene" aria-hidden="true">
    <Box className="fh-scene__wash fh-scene__wash--sage" />
    <Box className="fh-scene__wash fh-scene__wash--dove" />
    <Box className="fh-scene__wash fh-scene__wash--clay" />
    <Box className="fh-scene__wash fh-scene__wash--butter" />
    <svg className="fh-scene__lines" viewBox="0 0 1600 900" preserveAspectRatio="none">
      <path d="M-30 760c220-120 420-40 610-130s360-140 590-40 310 70 470-15" fill="none" stroke="currentColor" strokeWidth="1.5" opacity=".28" />
      <path d="M1040 40c90 52 132 108 142 184m-28-145 52 8m-50 30 55 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity=".35" />
    </svg>
    <Box className="fh-scene__grain" />
  </Box>;
}
