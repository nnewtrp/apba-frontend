export function getCountryFlagUrl(countryCode: string): string | undefined {
  const code = countryCode.trim().toLowerCase();
  if (!/^[a-z]{2}$/.test(code)) return;

  return `https://flagcdn.com/w40/${code}.webp`;
}
