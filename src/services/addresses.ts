// PLACEHOLDER: addresses kept in memory, reset when the app restarts.

export const ADDRESS_LABELS = ['Home', 'College', 'Other'];

export type AddressDraft = {
  label: string;
  building: string;
  area: string;
  landmark: string;
};

export type Address = AddressDraft & {id: string};

let addresses: Address[] = [
  {
    id: '1',
    label: 'Home',
    building: 'Hebbal BMTC Bus Stop',
    area: 'Bangalore',
    landmark: '',
  },
  {
    id: '2',
    label: 'College',
    building: 'College Main Gate',
    area: 'Bangalore',
    landmark: '',
  },
];
let nextId = 3;

export const formatAddress = ({building, area, landmark}: AddressDraft) =>
  [building, area, landmark].filter(Boolean).join(', ');

// TODO(backend): load the user's saved addresses.
export const getAddresses = async (): Promise<Address[]> => addresses;

// TODO(backend): add the address, or update it when an id is given.
export const saveAddress = async (
  draft: AddressDraft,
  id?: string,
): Promise<void> => {
  if (id) {
    addresses = addresses.map(item => (item.id === id ? {...draft, id} : item));
  } else {
    addresses = [...addresses, {...draft, id: String(nextId++)}];
  }
};

// TODO(backend): delete the address.
export const deleteAddress = async (id: string): Promise<void> => {
  addresses = addresses.filter(item => item.id !== id);
};
