import {Nav} from '../../navigation/routes';
import {getProfile} from '../../services/account';
import {hasLocationPermission} from '../../services/location';

// Where to go once someone is logged in.
export const afterLogIn = async (navigation: Pick<Nav, 'reset'>) => {
  const {paused} = await getProfile();
  const name = paused
    ? 'AccountPaused'
    : (await hasLocationPermission())
    ? 'Home'
    : 'AllowLocation';
  navigation.reset({index: 0, routes: [{name}]});
};
