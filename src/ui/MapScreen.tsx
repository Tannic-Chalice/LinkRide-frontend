import React, {ReactNode} from 'react';
import {ScrollView, StyleSheet, useWindowDimensions, View} from 'react-native';
import {useIsFocused, useNavigation} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import {LatLng} from '../utils/polyline';
import BottomNav, {NAV_SPACE, Tab} from './BottomNav';
import {RoundButton} from './Button';
import RideMap from './RideMap';
import Screen from './Screen';

// A map with a sheet over the bottom of it.
const MapScreen = ({
  color,
  top,
  polyline,
  stops,
  car,
  mine,
  next,
  own,
  back,
  right,
  tab,
  toast,
  children,
}: {
  color: string;
  // Where the sheet starts, on the 844 high screen of the design.
  top: number;
  polyline?: string | null;
  stops: LatLng[];
  car?: LatLng;
  mine?: boolean;
  next?: LatLng;
  own?: [LatLng, LatLng];
  back?: boolean;
  right?: ReactNode;
  tab?: Tab;
  toast?: string;
  children: ReactNode;
}) => {
  const {height} = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  // A map behind another screen would only use up the battery.
  const focused = useIsFocused();
  const sheet = Math.max(height - (top / 844) * height, 844 - top);
  return (
    <Screen
      color={color}
      scroll={false}
      overMap
      toast={toast}
      behind={
        focused ? (
          <RideMap
            polyline={polyline}
            stops={stops}
            car={car}
            mine={mine}
            next={next}
            own={own}
            bottom={sheet - 36}
          />
        ) : (
          <View />
        )
      }>
      <View style={styles.header} pointerEvents="box-none">
        {back ? (
          <RoundButton icon="back" label="Back" onPress={navigation.goBack} />
        ) : (
          <View />
        )}
        {right}
      </View>
      <View style={styles.space} pointerEvents="none" />
      <View
        style={[
          styles.sheet,
          {backgroundColor: color, height: Math.min(sheet, height * 0.75)},
        ]}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingBottom: (tab ? NAV_SPACE : 24) + insets.bottom,
          }}>
          {children}
        </ScrollView>
      </View>
      {tab && <BottomNav active={tab} />}
    </Screen>
  );
};

const styles = StyleSheet.create({
  header: {flexDirection: 'row', justifyContent: 'space-between'},
  space: {flex: 1},
  sheet: {
    marginHorizontal: -20,
    marginBottom: -20,
    paddingHorizontal: 20,
    paddingTop: 22,
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
  },
});

export default MapScreen;
