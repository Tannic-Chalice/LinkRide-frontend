import React, {ComponentType} from 'react';

import Icon, {IconName} from '../Icon';
import {ActionProps} from './shared';
import Bell from './Bell';
import Car from './Car';
import Clock from './Clock';
import Cross from './Cross';
import Lock from './Lock';
import Mail from './Mail';
import Pin from './Pin';
import Share from './Share';
import Tick from './Tick';
import Wifi from './Wifi';

// What each big icon does when its screen appears. The rest stay still.
export const ACTIONS: Partial<Record<IconName, ComponentType<ActionProps>>> = {
  checkBig: Tick,
  xBig: Cross,
  lockBig: Lock,
  clockBig: Clock,
  mailBig: Mail,
  pinBig: Pin,
  bellBig: Bell,
  wifiBig: Wifi,
  ridesBig: Car,
  shareBig: Share,
};

const ActionIcon = ({name, color, loop}: ActionProps & {name: IconName}) => {
  const Action = ACTIONS[name];
  return Action ? (
    <Action color={color} loop={loop} />
  ) : (
    <Icon name={name} color={color} />
  );
};

export default ActionIcon;
