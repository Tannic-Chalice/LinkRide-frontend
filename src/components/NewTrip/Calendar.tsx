import React, {useState} from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';

import ChevronLeft from '../../assets/images/NewTrip/chevronLeft.svg';
import ChevronRight from '../../assets/images/NewTrip/chevronRight.svg';
import {colors, fonts} from '../../theme';
import {MONTHS, pad} from '../../utils/date';

const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

// Local calendar date as YYYY-MM-DD, which also sorts chronologically.
export const toDateKey = (year: number, month: number, day: number) =>
  `${year}-${pad(month + 1)}-${pad(day)}`;

// Weeks of the month, Sunday first, with null for cells outside the month.
export const getWeeks = (year: number, month: number) => {
  const firstWeekday = new Date(year, month, 1).getDay();
  const dayCount = new Date(year, month + 1, 0).getDate();
  const weeks: (number | null)[][] = [];
  for (let start = 1 - firstWeekday; start <= dayCount; start += 7) {
    weeks.push(
      WEEKDAYS.map((_, i) => {
        const day = start + i;
        return day >= 1 && day <= dayCount ? day : null;
      }),
    );
  }
  return weeks;
};

type Props = {
  selected: string[];
  onToggle: (date: string) => void;
};

export default function Calendar({selected, onToggle}: Props) {
  const [today] = useState(() => new Date());
  const [visible, setVisible] = useState({
    year: today.getFullYear(),
    month: today.getMonth(),
  });
  const {year, month} = visible;

  const todayKey = toDateKey(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );
  const isCurrentMonth =
    year === today.getFullYear() && month === today.getMonth();

  const changeMonth = (offset: number) => {
    const next = new Date(year, month + offset, 1);
    setVisible({year: next.getFullYear(), month: next.getMonth()});
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Previous month"
          accessibilityState={{disabled: isCurrentMonth}}
          disabled={isCurrentMonth}
          hitSlop={14}
          style={isCurrentMonth && styles.disabled}
          onPress={() => changeMonth(-1)}>
          <ChevronLeft />
        </TouchableOpacity>
        <Text style={styles.month}>
          {MONTHS[month]}, {year}
        </Text>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Next month"
          hitSlop={14}
          onPress={() => changeMonth(1)}>
          <ChevronRight />
        </TouchableOpacity>
      </View>
      <View style={styles.line} />

      <View style={styles.weekdays}>
        {WEEKDAYS.map(day => (
          <Text key={day} style={styles.weekday}>
            {day}
          </Text>
        ))}
      </View>

      {getWeeks(year, month).map((week, weekIndex) => (
        <View key={weekIndex} style={styles.week}>
          {week.map((day, dayIndex) => {
            if (day === null) {
              return <View key={dayIndex} style={styles.day} />;
            }
            const key = toDateKey(year, month, day);
            const isSelected = selected.includes(key);
            const isPast = key < todayKey;
            return (
              <TouchableOpacity
                key={dayIndex}
                accessibilityRole="button"
                accessibilityLabel={`${day} ${MONTHS[month]} ${year}`}
                accessibilityState={{selected: isSelected, disabled: isPast}}
                disabled={isPast}
                hitSlop={3}
                style={[
                  styles.day,
                  isSelected && styles.daySelected,
                  isPast && styles.disabled,
                ]}
                onPress={() => onToggle(key)}>
                <Text
                  style={[
                    styles.dayText,
                    isSelected && styles.dayTextSelected,
                  ]}>
                  {day}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'center',
    width: 267,
    paddingTop: 3,
    paddingBottom: 5,
    borderWidth: 1,
    borderColor: colors.calendarBorder,
    borderRadius: 9,
    backgroundColor: colors.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 19,
    paddingVertical: 10,
  },
  month: {
    flex: 1,
    textAlign: 'center',
    fontFamily: fonts.calendarBold,
    fontSize: 12.75,
    color: colors.calendarHeading,
  },
  line: {
    height: StyleSheet.hairlineWidth,
    marginTop: 5,
    backgroundColor: colors.calendarLine,
  },
  weekdays: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 19,
    paddingVertical: 11,
  },
  weekday: {
    width: 27,
    textAlign: 'center',
    fontFamily: fonts.calendar,
    fontSize: 7.65,
    letterSpacing: 0.2,
    color: colors.black,
  },
  week: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 19,
    paddingVertical: 2.5,
  },
  day: {
    width: 27,
    height: 27,
    borderRadius: 13.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  daySelected: {
    backgroundColor: colors.primary,
  },
  dayText: {
    fontFamily: fonts.calendar,
    fontSize: 11.5,
    color: colors.black,
  },
  dayTextSelected: {
    color: colors.white,
  },
  disabled: {
    opacity: 0.3,
  },
});
