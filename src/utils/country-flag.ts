export function getCountryFlag(countryCode: string): string {
  const code = countryCode.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) return "";

  const regionalIndicatorOffset = 0x1f1e6 - "A".charCodeAt(0);
  return String.fromCodePoint(
    code.charCodeAt(0) + regionalIndicatorOffset,
    code.charCodeAt(1) + regionalIndicatorOffset,
  );
}
