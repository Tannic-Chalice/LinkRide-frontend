// PLACEHOLDER: kept in memory until the backend can store it.

export type DriverStatus = 'Idle' | 'Sleeping' | 'Driving';

export const DEFAULT_TAGLINE = 'Trust your feelings, be a good human being';

let status: DriverStatus = 'Idle';

// TODO(backend): load and save the driver's status.
export const getStatus = async (): Promise<DriverStatus> => status;

export const saveStatus = async (next: DriverStatus): Promise<void> => {
  status = next;
};
