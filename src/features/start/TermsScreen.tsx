import React from 'react';

import {ScreenProps} from '../../navigation/routes';
import {Link} from '../../ui/Button';
import Screen from '../../ui/Screen';
import {Title, Txt} from '../../ui/Text';
import {colors} from '../../ui/theme';

// Demo wording, cut down from the backend's draft. Needs a legal check before
// real students sign up.
const sections = [
  [
    'Using LinkRide',
    'Students and, where the college allows it, staff of the same college share rides to and from campus. Sign up with your own college email and give true details.',
  ],
  [
    'Rides and money',
    'LinkRide does not provide transport. The driver is responsible for the car, a valid licence, insurance and safe driving. Fares are estimates of shared cost, settled between you. Drivers must not carry riders for profit.',
  ],
  [
    'Behaviour',
    'Be respectful. Your college admin can suspend, block or remove your account.',
  ],
  [
    'SOS is not an emergency service',
    'It alerts your college admins and your college’s safety contact inside the app, not your trusted contact. It does not call the police or an ambulance. In an emergency, call 112.',
  ],
  [
    'What we keep',
    'Your name, college email, phone number, gender if you give it, your car details, the name and phone number of a trusted contact if you add one, a profile photo if you add one, your rides, saved places, reports, and location while a ride is tracked or when you raise SOS.',
  ],
  [
    'Who sees it',
    'Other riders see your name, and your phone number once a booking is accepted. Your photo, if you add one, is shown to your driver or riders from the time a seat is asked for until a day after the ride. College admins see your name, email, photo, cars to approve, reports and SOS events. Supabase, Google Maps and Firebase run parts of the service. We do not sell your data.',
  ],
  [
    'Deleting your account',
    'You can delete it in the app. Some ride and safety records stay, without your name.',
  ],
];

const TermsScreen = ({navigation}: ScreenProps<'Terms'>) => (
  <Screen
    color={colors.blue}
    footer={
      <Link
        label="Back"
        color={colors.white}
        onPress={() => navigation.goBack()}
      />
    }>
    <Title size={48} color={colors.white}>
      Terms and privacy
    </Title>
    <Txt size={13} color={colors.lime}>
      Demo version
    </Txt>
    {sections.map(([heading, body]) => (
      <React.Fragment key={heading}>
        <Txt size={17} color={colors.lime}>
          {heading}
        </Txt>
        <Txt size={15} color={colors.white}>
          {body}
        </Txt>
      </React.Fragment>
    ))}
  </Screen>
);

export default TermsScreen;
