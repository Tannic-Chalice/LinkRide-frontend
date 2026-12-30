import React, {useEffect, useRef, useState} from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import BackIcon from '../../assets/images/Wallet/back.svg';
import Avatar from '../../components/Avatar';
import GradientScreen from '../../components/GradientScreen';
import {StandInIcon} from '../../components/StandInIcons';
import {showComingSoon} from '../../navigation/openTab';
import {RootStackParamList} from '../../navigation/types';
import {Chat, openChat, sendMessage} from '../../services/chats';
import {colors, fonts} from '../../theme';
import {formatTime} from '../../utils/date';

type Props = NativeStackScreenProps<RootStackParamList, 'Chat'>;

export default function ChatScreen({navigation, route}: Props) {
  const insets = useSafeAreaInsets();
  const {chatId} = route.params;
  const [chat, setChat] = useState<Chat | null>(null);
  const [draft, setDraft] = useState('');
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    let mounted = true;
    openChat(chatId).then(result => {
      if (mounted) {
        setChat(result);
      }
    });
    return () => {
      mounted = false;
    };
  }, [chatId]);

  const canSend = draft.trim() !== '';

  const handleSend = async () => {
    const text = draft.trim();
    setDraft('');
    const message = await sendMessage(chatId, text, formatTime(new Date()));
    setChat(
      current =>
        current && {...current, messages: [...current.messages, message]},
    );
  };

  return (
    <GradientScreen>
      <View style={styles.header}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Back"
          hitSlop={12}
          onPress={navigation.goBack}>
          <BackIcon />
        </TouchableOpacity>
        {chat && <Avatar name={chat.name} size={44} />}
        <View style={styles.person}>
          <Text style={styles.name} numberOfLines={1}>
            {chat?.name}
          </Text>
          <Text style={styles.seen}>{chat?.lastSeen}</Text>
        </View>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Voice call"
          hitSlop={8}
          onPress={() => showComingSoon('Voice call')}>
          <StandInIcon name="phone" size={20} color={colors.textSecondary} />
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Video call"
          hitSlop={8}
          onPress={() => showComingSoon('Video call')}>
          <StandInIcon name="video" size={22} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        ref={scrollRef}
        style={styles.messages}
        contentContainerStyle={styles.messagesContent}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => scrollRef.current?.scrollToEnd()}>
        {chat?.messages.map(({id, text, time, mine}) => (
          <View key={id} style={[styles.bubble, mine && styles.mine]}>
            <Text style={[styles.text, mine && styles.mineText]}>{text}</Text>
            <Text style={[styles.time, mine && styles.mineText]}>{time}</Text>
          </View>
        ))}
      </ScrollView>

      <View style={[styles.composer, {paddingBottom: insets.bottom + 10}]}>
        <TextInput
          accessibilityLabel="Message"
          style={styles.input}
          placeholder="Write a message..."
          placeholderTextColor={colors.textMuted}
          value={draft}
          onChangeText={setDraft}
          multiline
        />
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Attach a file"
          hitSlop={8}
          onPress={() => showComingSoon('Attachments')}>
          <StandInIcon name="clip" color={colors.textSecondary} />
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={canSend ? 'Send' : 'Record a voice message'}
          style={styles.send}
          onPress={
            canSend ? handleSend : () => showComingSoon('Voice message')
          }>
          <StandInIcon
            name={canSend ? 'send' : 'mic'}
            size={20}
            color={colors.white}
          />
        </TouchableOpacity>
      </View>
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  person: {
    flex: 1,
  },
  name: {
    fontFamily: fonts.formMedium,
    fontSize: 18,
    lineHeight: 24,
    color: colors.textPrimary,
  },
  seen: {
    fontFamily: fonts.form,
    fontSize: 12,
    lineHeight: 17,
    color: colors.textSecondary,
  },
  messages: {
    flex: 1,
  },
  messagesContent: {
    flexGrow: 1,
    justifyContent: 'flex-end',
    gap: 14,
    padding: 16,
  },
  bubble: {
    alignSelf: 'flex-start',
    maxWidth: '75%',
    padding: 10,
    borderRadius: 6,
    backgroundColor: colors.border,
  },
  mine: {
    alignSelf: 'flex-end',
    backgroundColor: colors.primary,
  },
  text: {
    fontFamily: fonts.form,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textPrimary,
  },
  mineText: {
    color: colors.white,
  },
  time: {
    marginTop: 4,
    textAlign: 'right',
    fontFamily: fonts.form,
    fontSize: 11,
    lineHeight: 15,
    color: colors.textSecondary,
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingTop: 10,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.white,
  },
  input: {
    flex: 1,
    maxHeight: 100,
    paddingVertical: 8,
    paddingHorizontal: 0,
    fontFamily: fonts.form,
    fontSize: 14,
    color: colors.textPrimary,
  },
  send: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
});
