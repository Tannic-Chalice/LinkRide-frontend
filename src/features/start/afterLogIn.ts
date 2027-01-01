import {Nav} from '../../navigation/routes';
import {getProfile} from '../../services/account';
import {hasLocationPermission} from '../../services/location';
import {registerPhone, shouldAsk} from '../../services/push';

// Where to go once someone is logged in.
export const afterLogIn = async (navigation: Pick<Nav, 'reset'>) => {
  const {paused} = await getProfile();
  let name: 'AccountPaused' | 'AllowLocation' | 'AllowNotifications' | 'Home';
  if (paused) {
    name = 'AccountPaused';
  } else {
    registerPhone();
    name = !(await hasLocationPermission())
      ? 'AllowLocation'
      : (await shouldAsk())
      ? 'AllowNotifications'
      : 'Home';
  }
  navigation.reset({index: 0, routes: [{name}]});
};
