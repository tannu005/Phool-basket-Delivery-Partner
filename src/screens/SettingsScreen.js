import React, { useState } from 'react';
import { View, Text, StyleSheet, Switch, TouchableOpacity, ScrollView, Platform, Alert, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '../context/AuthContext';
import { colors, spacing, radius } from '../theme';

export default function SettingsScreen({ navigation }) {
  const { user, updateUser, logout } = React.useContext(AuthContext);

  const [pushEnabled, setPushEnabled] = useState(true);
  const [autoAccept, setAutoAccept] = useState(false);
  const [soundAlerts, setSoundAlerts] = useState(true);
  const [autoModalVisible, setAutoModalVisible] = useState(false);
  const [lastAssignedOrder, setLastAssignedOrder] = useState(null);

  const toggleDarkMode = (value) => {
    updateUser({ darkMode: value });
  };

  const SettingRow = ({ icon, title, subtitle, value, onValueChange }) => (
    <View style={styles.settingRow}>
      <View style={styles.settingInfo}>
        <Ionicons name={icon} size={24} color={colors.textSecondary} style={styles.settingIcon} />
        <View>
          <Text style={styles.settingTitle}>{title}</Text>
          {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
        </View>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: colors.border, true: colors.primary }}
        thumbColor="#fff"
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.navHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{width: 48}} />
      </View>

      <ScrollView style={styles.container}>
        <Text style={styles.sectionTitle}>App Preferences</Text>
        
        <View style={styles.card}>
          <SettingRow 
            icon="notifications-outline" 
            title="Push Notifications" 
            subtitle="Get alerts for new requests" 
            value={pushEnabled} 
            onValueChange={setPushEnabled} 
          />
          <View style={styles.divider} />
          <SettingRow 
            icon="flash-outline" 
            title="Auto-Accept Orders" 
            subtitle="Automatically accept nearby orders" 
            value={autoAccept} 
            onValueChange={(val) => {
              setAutoAccept(val);
              if (val) {
                // Simulate an auto-accepted order
                const dummyOrder = {
                  id: `PB-${Math.floor(1000 + Math.random() * 9000)}`,
                  pickup: 'Lily Florist',
                  pickupAddress: '42 Blossom St',
                  delivery: 'Office Park Block B',
                  deliveryAddress: 'Floor 3, Tech Solutions',
                  orderValue: 1250,
                  paymentMethod: 'Prepaid',
                  estimatedTime: `${Math.floor(Math.random() * 20 + 10)} mins`,
                  estimatedDistance: `${(Math.random() * 5 + 1).toFixed(1)} km`,
                  items: ['Premium Roses Bouquet x1'],
                  customerName: 'Neha Sharma',
                  customerPhone: '+91 98765 43211',
                  instructions: 'Leave at reception',
                  codAmount: 0
                };

                const newNotif = {
                  id: Date.now().toString(),
                  type: 'order',
                  title: 'New Auto-Assigned Order',
                  message: `Order ${dummyOrder.id} has been added. Distance: ${dummyOrder.estimatedDistance}`,
                  time: 'Just now',
                  read: false
                };

                updateUser({ 
                  pendingRequests: [dummyOrder, ...(user.pendingRequests || [])],
                  notifications: [newNotif, ...(user.notifications || [])]
                });
                setLastAssignedOrder(dummyOrder.id);
                setAutoModalVisible(true);
              }
            }} 
          />
          <View style={styles.divider} />
          <SettingRow 
            icon="moon-outline" 
            title="Dark Mode" 
            value={user?.darkMode || false} 
            onValueChange={toggleDarkMode} 
          />
        </View>

        <Text style={styles.sectionTitle}>General</Text>
        
        <View style={styles.card}>
          <SettingRow 
            icon="volume-high-outline" 
            title="Sound Alerts" 
            subtitle="Play loud sound for new orders" 
            value={soundAlerts} 
            onValueChange={(val) => {
              setSoundAlerts(val);
              if (val && Platform.OS === 'web') {
                try {
                  const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
                  audio.play().catch(e => console.log('Audio playback failed', e));
                } catch(e) {}
              }
            }} 
          />
          <View style={styles.divider} />
          <TouchableOpacity style={styles.actionRow} onPress={() => navigation.navigate('PrivacyPolicy')}>
            <View style={styles.settingInfo}>
              <Ionicons name="shield-checkmark-outline" size={24} color={colors.textSecondary} style={styles.settingIcon} />
              <Text style={styles.settingTitle}>Privacy Policy</Text>
            </View>
            <View style={styles.settingRight}>
              <Ionicons name="chevron-forward" size={20} color={colors.border} />
            </View>
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.actionRow} onPress={() => {
            if (Platform.OS === 'web') {
              if (window.confirm('Are you sure you want to permanently delete your account? This action cannot be undone.')) {
                logout();
              }
            } else {
              Alert.alert(
                'Delete Account',
                'Are you sure you want to permanently delete your account? This action cannot be undone.',
                [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Delete', style: 'destructive', onPress: () => logout() }
                ]
              );
            }
          }}>
            <View style={styles.settingInfo}>
              <Ionicons name="trash-outline" size={24} color={colors.error} style={styles.settingIcon} />
              <Text style={[styles.settingTitle, { color: colors.error }]}>Delete Account</Text>
            </View>
          </TouchableOpacity>
        </View>

        <Text style={styles.versionText}>App Version 1.0.0 (Beta)</Text>
      </ScrollView>

      {/* Auto-Accept Modal */}
      <Modal visible={autoModalVisible} transparent={true} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Ionicons name="flash" size={60} color={colors.warning} style={{ marginBottom: 10 }} />
            <Text style={styles.modalTitle}>Auto-Accepted!</Text>
            <Text style={styles.modalText}>Order {lastAssignedOrder} has been instantly added to your queue.</Text>
            <Text style={styles.modalSubText}>Check your Dashboard to view details.</Text>
            
            <TouchableOpacity style={[styles.modalBtnPrimary, { marginTop: 20, width: '100%' }]} onPress={() => setAutoModalVisible(false)}>
              <Text style={styles.modalBtnPrimaryText}>Got It</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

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
  container: {
    flex: 1,
    padding: spacing.md,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
    textTransform: 'uppercase',
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingIcon: {
    marginRight: spacing.md,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text,
  },
  settingSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.sm,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  valueText: {
    color: colors.textSecondary,
    marginRight: spacing.xs,
  },
  versionText: {
    textAlign: 'center',
    color: colors.textSecondary,
    marginTop: spacing.xl,
    marginBottom: spacing.xxl,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  modalContent: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.xl,
    alignItems: 'center',
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  modalText: {
    fontSize: 16,
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  modalSubText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  modalBtnPrimary: {
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
  },
  modalBtnPrimaryText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
