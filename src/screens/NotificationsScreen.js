import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '../context/AuthContext';
import { colors, spacing, radius } from '../theme';

export default function NotificationsScreen({ navigation }) {
  const { user, updateUser } = React.useContext(AuthContext);
  const notifications = user.notifications || [];

  const markAllAsRead = () => {
    updateUser({ notifications: notifications.map(n => ({ ...n, read: true })) });
  };

  const deleteNotification = (id) => {
    updateUser({ notifications: notifications.filter(n => n.id !== id) });
  };

  const getIcon = (type) => {
    switch (type) {
      case 'order': return { name: 'bicycle', color: colors.primary };
      case 'payment': return { name: 'cash', color: colors.success };
      case 'warning': return { name: 'warning', color: colors.error };
      case 'system': default: return { name: 'information-circle', color: colors.secondary };
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.navHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>
        <TouchableOpacity onPress={markAllAsRead}>
          <Text style={styles.markReadText}>Mark All Read</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.container}>
        {notifications.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="notifications-off-outline" size={48} color={colors.textSecondary} />
            <Text style={styles.emptyText}>You have no new notifications.</Text>
          </View>
        ) : (
          notifications.map(notif => {
            const iconInfo = getIcon(notif.type);
            return (
              <View key={notif.id} style={[styles.card, !notif.read && styles.unreadCard]}>
                <View style={[styles.iconWrapper, { backgroundColor: iconInfo.color + '20' }]}>
                  <Ionicons name={iconInfo.name} size={24} color={iconInfo.color} />
                </View>
                <View style={styles.textContainer}>
                  <Text style={[styles.title, !notif.read && styles.unreadText]}>{notif.title}</Text>
                  <Text style={styles.message}>{notif.message}</Text>
                  <Text style={styles.time}>{notif.time}</Text>
                </View>
                <TouchableOpacity onPress={() => deleteNotification(notif.id)} style={styles.deleteBtn}>
                  <Ionicons name="close" size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  navHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    padding: spacing.xs,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
  },
  markReadText: {
    color: colors.primary,
    fontWeight: 'bold',
    fontSize: 14,
  },
  container: {
    flex: 1,
    padding: spacing.md,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  unreadCard: {
    backgroundColor: colors.primary + '10', // Light primary tint
    borderColor: colors.primary + '50',
  },
  iconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  unreadText: {
    fontWeight: 'bold',
  },
  message: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
    lineHeight: 20,
  },
  time: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  deleteBtn: {
    padding: spacing.xs,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 100,
  },
  emptyText: {
    color: colors.textSecondary,
    marginTop: spacing.md,
    fontSize: 16,
  },
});
