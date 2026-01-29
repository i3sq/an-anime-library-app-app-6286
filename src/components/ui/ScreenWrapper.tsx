import React from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  ViewStyle,
  ScrollViewProps,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
} from 'react-native';
import { SafeAreaView, SafeAreaViewProps } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

interface ScreenWrapperProps extends SafeAreaViewProps {
  children: React.ReactNode;
  style?: ViewStyle;
  contentContainerStyle?: ViewStyle;
  scrollable?: boolean;
  refreshControl?: React.ReactElement<RefreshControl>;
  keyboardAvoiding?: boolean;
  statusBarStyle?: 'auto' | 'inverted' | 'light' | 'dark';
  backgroundColor?: string;
}

/**
 * A wrapper component for screens that handles safe area insets, scrolling, and keyboard avoidance.
 */
export const ScreenWrapper: React.FC<ScreenWrapperProps> = ({
  children,
  style,
  contentContainerStyle,
  scrollable = false,
  refreshControl,
  keyboardAvoiding = false,
  statusBarStyle = 'auto',
  backgroundColor,
  edges = ['top', 'left', 'right', 'bottom'],
  ...props
}) => {
  const containerStyle = [
    styles.container,
    backgroundColor && { backgroundColor },
    style,
  ];

  const Wrapper = (
    <SafeAreaView
      edges={edges}
      style={containerStyle}
      {...props}
    >
      <StatusBar style={statusBarStyle} />
      {scrollable ? (
        <ScrollView
          contentContainerStyle={[styles.scrollContent, contentContainerStyle]}
          showsVerticalScrollIndicator={false}
          refreshControl={refreshControl}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.content, contentContainerStyle]}>{children}</View>
      )}
    </SafeAreaView>
  );

  if (keyboardAvoiding) {
    return (
      <KeyboardAvoidingView
        style={styles.keyboardAvoiding}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        {Wrapper}
      </KeyboardAvoidingView>
    );
  }

  return Wrapper;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB', // Default light background usually nice for iOS style
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  keyboardAvoiding: {
    flex: 1,
  },
});
