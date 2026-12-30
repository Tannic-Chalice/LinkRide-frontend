import {NavigationProp} from '@react-navigation/native';

import {Receipt} from '../services/wallet';
import {RootStackParamList} from './types';

// Clears the payment steps, so that Back cannot pay a second time.
export const showPaymentDone = (
  navigation: Pick<NavigationProp<RootStackParamList>, 'reset'>,
  receipt: Receipt,
) =>
  navigation.reset({
    index: 2,
    routes: [
      {name: 'Home'},
      {name: 'Wallet'},
      {name: 'PaymentDone', params: {receipt}},
    ],
  });
