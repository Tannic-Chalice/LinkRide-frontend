import {request} from './api';

export type Vehicle = {
  carId: string;
  numberPlate: string;
  carMake: string;
  carModel: string;
  colour: string | null;
  noOfSeats: number;
  hasAc: boolean;
  reviewStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
  rejectionReason: string | null;
  // A picture of this make and model. There may be none at this address.
  assetUrl: string | null;
};

export type VehicleDraft = {
  numberPlate: string;
  carMake: string;
  carModel: string;
  colour: string;
  noOfSeats: number;
  hasAc: boolean;
};

// The approved car if there is one, or else the newest.
export const getMyVehicle = async (): Promise<Vehicle | undefined> => {
  const vehicles = await request<Vehicle[]>('/vehicles/mine');
  return (
    vehicles.find(({reviewStatus}) => reviewStatus === 'APPROVED') ??
    vehicles[0]
  );
};

// Sends a car for approval, or sends a rejected one again.
export const saveVehicle = (draft: VehicleDraft, id?: string) =>
  request<Vehicle>(id ? `/vehicles/${id}` : '/vehicles', {
    method: id ? 'PUT' : 'POST',
    body: draft,
  });

// For example "KA 04 BS 1234".
export const formatPlate = (plate: string) =>
  plate.replace(/^([A-Z]{2})(\d{1,2})([A-Z]{1,3})(\d{4})$/, '$1 $2 $3 $4');

// For example "White Dzire, KA 04 BS 1234".
export const describeVehicle = ({colour, carModel, numberPlate}: Vehicle) =>
  `${[colour, carModel].filter(Boolean).join(' ')}, ${formatPlate(
    numberPlate,
  )}`;
