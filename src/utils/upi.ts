// A link any UPI app can read from a QR. The amount is left out when the ride
// has no fare, so the rider types it.
export const upiLink = (
  upiId: string,
  name: string,
  amount: number | null,
): string => {
  const fields: [string, string][] = [
    ['pa', upiId],
    ['pn', name],
    ...(amount == null ? [] : [['am', String(amount)] as [string, string]]),
    ['cu', 'INR'],
    ['tn', 'LinkRide'],
  ];
  const query = fields
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('&');
  return `upi://pay?${query}`;
};
