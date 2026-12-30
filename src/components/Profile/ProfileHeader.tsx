import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';

import SearchIcon from '../../assets/images/Profile/search.svg';
import useUserName from '../../hooks/useUserName';
import {showComingSoon} from '../../navigation/openTab';
import {DEFAULT_TAGLINE} from '../../services/profile';
import {colors, fonts} from '../../theme';

export default function ProfileHeader() {
  const name = useUserName();

  return (
    <View style={styles.container}>
      <View style={styles.titleRow}>
        <Text accessibilityRole="header" style={styles.title}>
          Profile
        </Text>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Search"
          hitSlop={12}
          onPress={() => showComingSoon('Search')}>
          <SearchIcon />
        </TouchableOpacity>
      </View>
      <View style={styles.user}>
        {/* TODO(backend): show the user's photo once profiles have one. */}
        <View style={styles.avatar}>
          <Text style={styles.initial}>{name.charAt(0).toUpperCase()}</Text>
        </View>
        <View style={styles.userText}>
          <Text style={styles.name} numberOfLines={1}>
            {name}
          </Text>
          <Text style={styles.tagline}>{DEFAULT_TAGLINE}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 12,
    paddingBottom: 27,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
  },
  title: {
    fontFamily: fonts.formMedium,
    fontSize: 18,
    lineHeight: 24,
    color: colors.textPrimary,
  },
  user: {
    flexDirection: 'row',
    marginTop: 23,
    paddingHorizontal: 24,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  initial: {
    fontFamily: fonts.formSemiBold,
    fontSize: 26,
    color: colors.primary,
  },
  userText: {
    flex: 1,
    marginLeft: 24,
    marginTop: 5,
  },
  name: {
    fontFamily: fonts.formMedium,
    fontSize: 15,
    lineHeight: 18,
    color: colors.textPrimary,
  },
  tagline: {
    maxWidth: 168,
    marginTop: 8,
    fontFamily: fonts.form,
    fontSize: 12,
    lineHeight: 18,
    color: colors.textSecondary,
  },
});
