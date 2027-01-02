import React, {useState} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';

import {Journey, JourneyLeg} from '../../services/transit';
import {Txt} from '../../ui/Text';
import {colors} from '../../ui/theme';
import {clock} from '../../utils/words';

// "Metro", or "226-N" for a bus.
const called = ({legs}: Journey) =>
  legs
    .filter(leg => leg.mode === 'BUS' || leg.mode === 'METRO')
    .map(leg => (leg.mode === 'METRO' ? 'Metro' : leg.line))
    .join(' then ');

const step = (leg: JourneyLeg, end: string) => {
  const to = leg.to ?? end;
  if (leg.mode === 'WALK' || leg.mode === 'AUTO') {
    return `${leg.mode === 'WALK' ? 'Walk' : 'Auto'} ${
      leg.minutes
    } min to ${to}`;
  }
  const at = leg.departs ? `${clock(leg.departs)} ` : '';
  return `${at}${leg.line} to ${to}`;
};

type Props = {
  journeys: Journey[];
  // What the end of the journey is called, for example "the meeting point".
  end: string;
};

const Journeys = ({journeys, end}: Props) => {
  const [open, setOpen] = useState(0);
  return (
    <View style={styles.all}>
      <Txt size={17} weight="semibold">
        By bus or metro
      </Txt>
      {journeys.map((journey, index) => {
        const about = journey.estimated ? 'about ' : '';
        const leave = `${about}${clock(journey.leaveAt)}`;
        return (
          <Pressable
            key={index}
            accessibilityRole="button"
            accessibilityLabel={`${called(journey)}, leave ${leave}`}
            accessibilityState={{expanded: index === open}}
            onPress={() => setOpen(index)}
            style={styles.way}>
            <Txt weight="semibold">{called(journey)}</Txt>
            <Txt size={13} color={colors.muted}>
              Leave {leave}, there {about}
              {clock(journey.arriveAt)}
            </Txt>
            {index === open && (
              <View style={styles.steps}>
                {journey.legs.map((leg, number) => (
                  <Txt key={number} size={13}>
                    {step(leg, end)}
                  </Txt>
                ))}
              </View>
            )}
          </Pressable>
        );
      })}
      <Txt size={12} color={colors.muted}>
        {journeys.some(journey => journey.estimated)
          ? 'Times are estimates. Transit data: Vonter bmtc-gtfs and bmrcl-gtfs (ODbL).'
          : 'Timetable times from an unofficial source, not live.'}
      </Txt>
    </View>
  );
};

const styles = StyleSheet.create({
  all: {marginTop: 16, gap: 8},
  way: {borderRadius: 18, padding: 14, backgroundColor: colors.off},
  steps: {marginTop: 8, gap: 4},
});

export default Journeys;
