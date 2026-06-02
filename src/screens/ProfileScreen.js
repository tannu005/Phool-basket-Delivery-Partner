import React, { useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '../context/AuthContext';
import { colors, spacing, radius, shadows } from '../theme';

export default function ProfileScreen({ navigation }) {
  const { logout, user } = useContext(AuthContext);

  const menuItems = [
    { icon: 'person-outline', label: 'Edit Profile' },
    { icon: 'bicycle-outline', label: 'Vehicle Details', value: user.vehicleType },
    { icon: 'star-outline', label: 'My Rating', value: '4.8' },
    { icon: 'help-circle-outline', label: 'Help & Support' },
    { icon: 'settings-outline', label: 'Settings' },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container}>
        <View style={styles.header}>
          <View style={styles.avatar}>
            {user.avatar ? (
              <Image source={{ uri: user.avatar }} style={{ width: 80, height: 80, borderRadius: 40 }} />
            ) : (
              <Ionicons name="person" size={40} color="#fff" />
            )}
            <TouchableOpacity style={styles.editBadge} onPress={() => navigation.navigate('EditProfile')}>
              <Ionicons name="pencil" size={16} color="#fff" />
            </TouchableOpacity>
          </View>
          <Text style={styles.name}>{user.name}</Text>
          <Text style={styles.phone}>{user.mobile}</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{user.vehicleType}</Text>
          </View>
        </View>

        <View style={styles.menuList}>
          {menuItems.map((item, index) => (
            <TouchableOpacity 
              key={index} 
              style={styles.menuItem}
              onPress={() => {
                if (item.label === 'Edit Profile') {
                  navigation.navigate('EditProfile');
                } else if (item.label === 'Vehicle Details') {
                  navigation.navigate('VehicleDetails');
                } else if (item.label === 'My Rating') {
                  navigation.navigate('Ratings');
                } else if (item.label === 'Settings') {
                  navigation.navigate('Settings');
                } else if (item.label === 'Help & Support') {
                  navigation.navigate('HelpSupport');
                }
              }}
            >
              <Ionicons name={item.icon} size={24} color={colors.textSecondary} />
              <Text style={styles.menuText}>{item.label}</Text>
              {item.value && <Text style={styles.menuValue}>{item.value} <Ionicons name="star" size={14} color={colors.warning}/></Text>}
              <Ionicons name="chevron-forward" size={20} color={colors.border} />
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <Text style={styles.logoutBtnText}>Log Out</Text>
        </TouchableOpacity>

        {/* Secret Admin Panel Trigger for Demo Purposes */}
        <TouchableOpacity 
          style={styles.adminDemoBtn} 
          onPress={() => navigation.navigate('AdminDashboard')}
        >
          <Ionicons name="code-working" size={16} color={colors.textSecondary} />
          <Text style={styles.adminDemoBtnText}>Switch to Admin Mode</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    alignItems: 'center',
    padding: spacing.xl,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  editBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: colors.secondary,
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.card,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
  },
  phone: {
    fontSize: 16,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  badge: {
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.round,
    marginTop: spacing.md,
  },
  badgeText: {
    color: colors.textSecondary,
    fontWeight: '500',
  },
  menuList: {
    backgroundColor: colors.card,
    marginTop: spacing.md,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.background,
  },
  menuText: {
    flex: 1,
    marginLeft: spacing.md,
    fontSize: 16,
    color: colors.text,
  },
  menuValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    marginRight: spacing.sm,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xl,
    padding: spacing.md,
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  logoutBtnText: {
    color: colors.error,
    fontWeight: 'bold',
    fontSize: 16,
  },
  adminDemoBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.xl,
    padding: spacing.md,
  },
  adminDemoBtnText: {
    color: colors.textSecondary,
    fontSize: 14,
    marginLeft: spacing.sm,
    textDecorationLine: 'underline',
  },
});
