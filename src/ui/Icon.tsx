import React from 'react';

import Back from '../assets/icons/back.svg';
import Bell from '../assets/icons/bell.svg';
import BellBig from '../assets/icons/bellBig.svg';
import CheckBig from '../assets/icons/check.svg';
import Check from '../assets/icons/checkSmall.svg';
import ClockBig from '../assets/icons/clock.svg';
import Down from '../assets/icons/down.svg';
import Eye from '../assets/icons/eye.svg';
import EyeOff from '../assets/icons/eyeOff.svg';
import LockBig from '../assets/icons/lock.svg';
import MailBig from '../assets/icons/mail.svg';
import Menu from '../assets/icons/menu.svg';
import Phone from '../assets/icons/phone.svg';
import Pin from '../assets/icons/pin.svg';
import PinBig from '../assets/icons/pinBig.svg';
import Plus from '../assets/icons/plus.svg';
import Rides from '../assets/icons/rides.svg';
import RidesBig from '../assets/icons/ridesBig.svg';
import Search from '../assets/icons/search.svg';
import ShareBig from '../assets/icons/share.svg';
import Sliders from '../assets/icons/sliders.svg';
import Star from '../assets/icons/star.svg';
import StarOutline from '../assets/icons/starOutline.svg';
import Swap from '../assets/icons/swap.svg';
import Trips from '../assets/icons/trips.svg';
import Up from '../assets/icons/up.svg';
import User from '../assets/icons/user.svg';
import Wallet from '../assets/icons/wallet.svg';
import WarnBig from '../assets/icons/warn.svg';
import WifiBig from '../assets/icons/wifi.svg';
import XBig from '../assets/icons/x.svg';
import {colors} from './theme';

// The names ending in Big are drawn at 64, the rest between 22 and 26.
const icons = {
  back: Back,
  bell: Bell,
  bellBig: BellBig,
  check: Check,
  checkBig: CheckBig,
  clockBig: ClockBig,
  down: Down,
  eye: Eye,
  eyeOff: EyeOff,
  lockBig: LockBig,
  mailBig: MailBig,
  menu: Menu,
  phone: Phone,
  pin: Pin,
  pinBig: PinBig,
  plus: Plus,
  rides: Rides,
  ridesBig: RidesBig,
  search: Search,
  shareBig: ShareBig,
  sliders: Sliders,
  star: Star,
  starOutline: StarOutline,
  swap: Swap,
  trips: Trips,
  up: Up,
  user: User,
  wallet: Wallet,
  warnBig: WarnBig,
  wifiBig: WifiBig,
  xBig: XBig,
};

export type IconName = keyof typeof icons;

const Icon = ({name, color = colors.ink}: {name: IconName; color?: string}) => {
  const Svg = icons[name];
  return <Svg color={color} />;
};

export default Icon;
