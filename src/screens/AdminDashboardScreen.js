import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Platform, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '../context/AuthContext';
import { colors, spacing, radius, shadows } from '../theme';

const MOCK_DRIVERS = [
  { id: 'DRV-101', name: 'Rahul Sharma', status: 'Active', deliveries: 142, cod: 450 },
  { id: 'DRV-102', name: 'Amit Kumar', status: 'Suspended', deliveries: 34, cod: 2500 },
  { id: 'DRV-103', name: 'Sneha Patel', status: 'Active', deliveries: 89, cod: 0 },
];

export default function AdminDashboardScreen({ navigation }) {
  const { user, updateUser } = React.useContext(AuthContext);
  const [drivers, setDrivers] = useState(MOCK_DRIVERS);
  const [activeTab, setActiveTab] = useState('riders'); // riders, reports
  const [assignModalVisible, setAssignModalVisible] = useState(false);
  const [bulkModalVisible, setBulkModalVisible] = useState(false);
  const [lastAssignedOrder, setLastAssignedOrder] = useState(null);

  const toggleStatus = (id) => {
    setDrivers(prev => prev.map(d => {
      if (d.id === id) {
        const newStatus = d.status === 'Active' ? 'Suspended' : 'Active';
        Alert.alert('Status Updated', `Driver ${d.name} has been ${newStatus}.`);
        return { ...d, status: newStatus };
      }
      return d;
    }));
  };

  const handleAssignOrder = () => {
    const dummyOrder = {
      id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      pickup: 'Admin Dispatch Hub',
      pickupAddress: 'Main Warehouse',
      delivery: 'Customer Location',
      deliveryAddress: 'Auto Assigned Route',
      orderValue: 800,
      paymentMethod: 'Prepaid',
      estimatedTime: `${Math.floor(Math.random() * 30 + 15)} mins`,
      estimatedDistance: `${(Math.random() * 8 + 2).toFixed(1)} km`,
      items: ['Custom Gift Basket'],
      customerName: 'Admin Assignment',
      customerPhone: '+91 00000 00000',
      instructions: 'Urgent Delivery',
      codAmount: 0
    };

    const newNotif = {
      id: Date.now().toString(),
      type: 'system',
      title: 'Admin Force-Assigned Order',
      message: `Order ${dummyOrder.id} pushed to queue. Distance: ${dummyOrder.estimatedDistance}`,
      time: 'Just now',
      read: false
    };

    updateUser({ 
      pendingRequests: [dummyOrder, ...(user.pendingRequests || [])],
      notifications: [newNotif, ...(user.notifications || [])]
    });

    setLastAssignedOrder(dummyOrder.id);
    setAssignModalVisible(true);
  };

  const handleTrackRider = (name) => {
    navigation.navigate('LiveTracking');
  };

  const handleBulkReminders = () => {
    const newNotif = {
      id: Date.now().toString(),
      type: 'warning',
      title: 'Admin Action',
      message: 'Bulk COD Reminders were broadcasted to all active drivers.',
      time: 'Just now',
      read: false
    };
    
    updateUser({ notifications: [newNotif, ...(user.notifications || [])] });

    // Simulate drivers paying off their COD after reminder
    setTimeout(() => {
      setDrivers(prev => prev.map(d => ({ ...d, cod: 0 })));
    }, 1500);

    setBulkModalVisible(true);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.navHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Admin Control Panel</Text>
        <View style={{width: 48}} />
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'riders' && styles.activeTab]}
          onPress={() => setActiveTab('riders')}
        >
          <Text style={[styles.tabText, activeTab === 'riders' && styles.activeTabText]}>Manage Riders</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'reports' && styles.activeTab]}
          onPress={() => setActiveTab('reports')}
        >
          <Text style={[styles.tabText, activeTab === 'reports' && styles.activeTabText]}>Analytics & Reports</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.container}>
        {activeTab === 'riders' ? (
          <>
            <View style={styles.adminActionCard}>
              <Text style={styles.sectionTitle}>Fleet Actions</Text>
              <TouchableOpacity style={styles.assignBtn} onPress={handleAssignOrder}>
                <Ionicons name="flash" size={20} color="#fff" />
                <Text style={styles.assignBtnText}>Assign Pending Order</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.sectionTitle}>Delivery Partners</Text>
            {drivers.map(driver => (
              <View key={driver.id} style={styles.driverCard}>
                <View style={styles.driverHeader}>
                  <View>
                    <Text style={styles.driverName}>{driver.name} ({driver.id})</Text>
                    <Text style={styles.driverStats}>Deliveries: {driver.deliveries} | Pending COD: ₹{driver.cod}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: driver.status === 'Active' ? colors.success + '20' : colors.error + '20' }]}>
                    <Text style={[styles.statusText, { color: driver.status === 'Active' ? colors.success : colors.error }]}>
                      {driver.status}
                    </Text>
                  </View>
                </View>

                <View style={styles.driverActions}>
                  <TouchableOpacity style={styles.actionBtn} onPress={() => handleTrackRider(driver.name)}>
                    <Ionicons name="location-outline" size={18} color={colors.primary} />
                    <Text style={styles.actionBtnText}>Track</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.actionBtn, { borderColor: driver.status === 'Active' ? colors.error : colors.success }]} 
                    onPress={() => toggleStatus(driver.id)}
                  >
                    <Ionicons name={driver.status === 'Active' ? 'ban' : 'checkmark-circle'} size={18} color={driver.status === 'Active' ? colors.error : colors.success} />
                    <Text style={[styles.actionBtnText, { color: driver.status === 'Active' ? colors.error : colors.success }]}>
                      {driver.status === 'Active' ? 'Suspend' : 'Activate'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </>
        ) : (
          <View style={styles.reportsContainer}>
            <View style={styles.reportCard}>
              <Ionicons name="bar-chart" size={32} color={colors.primary} />
              <Text style={styles.reportTitle}>Daily Delivery Volume</Text>
              <Text style={styles.reportValue}>1,245 Orders Today</Text>
            </View>
            <View style={styles.reportCard}>
              <Ionicons name="cash" size={32} color={colors.warning} />
              <Text style={styles.reportTitle}>Total Pending COD</Text>
              <Text style={styles.reportValue}>₹{drivers.reduce((acc, curr) => acc + curr.cod, 0)} Unsettled</Text>
              <TouchableOpacity style={styles.remindBtn} onPress={handleBulkReminders}>
                <Text style={styles.remindBtnText}>Send Bulk Reminders</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Assign Order Modal */}
      <Modal visible={assignModalVisible} transparent={true} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Ionicons name="checkmark-circle" size={60} color={colors.success} style={{ marginBottom: 10 }} />
            <Text style={styles.modalTitle}>Order Assigned</Text>
            <Text style={styles.modalText}>Order {lastAssignedOrder} has been pushed to the delivery queue.</Text>
            <Text style={styles.modalSubText}>Would you like to check the dashboard now?</Text>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.modalBtnCancel} onPress={() => setAssignModalVisible(false)}>
                <Text style={styles.modalBtnCancelText}>No, Stay Here</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalBtnPrimary} onPress={() => {
                setAssignModalVisible(false);
                navigation.navigate('Main');
              }}>
                <Text style={styles.modalBtnPrimaryText}>Yes, Check Dashboard</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Bulk Reminders Modal */}
      <Modal visible={bulkModalVisible} transparent={true} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Ionicons name="megaphone" size={60} color={colors.warning} style={{ marginBottom: 10 }} />
            <Text style={styles.modalTitle}>Reminders Sent</Text>
            <Text style={styles.modalText}>Bulk reminder successfully sent to all active drivers.</Text>
            <Text style={styles.modalSubText}>Simulating instant COD settlements in the background.</Text>
            
            <TouchableOpacity style={[styles.modalBtnPrimary, { marginTop: 20, width: '100%' }]} onPress={() => setBulkModalVisible(false)}>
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
    backgroundColor: '#000', // Distinct dark header for admin
  },
  backButton: {
    padding: spacing.xs,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: colors.primary,
  },
  tabText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.textSecondary,
  },
  activeTabText: {
    color: colors.primary,
  },
  container: {
    flex: 1,
    padding: spacing.md,
  },
  adminActionCard: {
    backgroundColor: colors.card,
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.md,
  },
  assignBtn: {
    flexDirection: 'row',
    backgroundColor: colors.secondary,
    padding: spacing.md,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  assignBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
    marginLeft: spacing.sm,
  },
  driverCard: {
    backgroundColor: colors.card,
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  driverHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  driverName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 4,
  },
  driverStats: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  driverActions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    marginHorizontal: spacing.xs,
  },
  actionBtnText: {
    marginLeft: 4,
    fontWeight: 'bold',
    color: colors.text,
  },
  reportsContainer: {
    marginTop: spacing.md,
  },
  reportCard: {
    backgroundColor: colors.card,
    padding: spacing.xl,
    borderRadius: radius.md,
    marginBottom: spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  reportTitle: {
    fontSize: 16,
    color: colors.textSecondary,
    marginTop: spacing.sm,
  },
  reportValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginTop: spacing.xs,
  },
  remindBtn: {
    backgroundColor: colors.warning,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.round,
    marginTop: spacing.lg,
  },
  remindBtnText: {
    color: '#fff',
    fontWeight: 'bold',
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
    ...shadows.card,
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
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  modalBtnCancel: {
    flex: 1,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  modalBtnCancelText: {
    color: colors.textSecondary,
    fontWeight: 'bold',
  },
  modalBtnPrimary: {
    flex: 1,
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
