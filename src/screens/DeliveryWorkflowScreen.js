import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Platform, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius, shadows } from '../theme';
import { AuthContext } from '../context/AuthContext';

const STATUS_FLOW = [
  { id: 'accepted', label: 'Order Accepted' },
  { id: 'reached_pickup', label: 'Reached Pickup Location' },
  { id: 'picked_up', label: 'Order Picked Up' },
  { id: 'out_for_delivery', label: 'Out for Delivery' },
  { id: 'reached_drop', label: 'Reached Customer Location' },
  { id: 'delivered', label: 'Delivered Successfully' },
];

export default function DeliveryWorkflowScreen({ route, navigation }) {
  const { order } = route.params;
  const { user, updateUser } = React.useContext(AuthContext);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [finishModalVisible, setFinishModalVisible] = useState(false);
  const [failModalVisible, setFailModalVisible] = useState(false);
  const [earnedAmount, setEarnedAmount] = useState(0);

  // Dynamically add a Collect Cash step before Delivery if COD
  const flowSteps = React.useMemo(() => {
    if (order.paymentMethod === 'COD') {
      const steps = [...STATUS_FLOW];
      steps.splice(4, 0, { id: 'collect_cash', label: `Collect ₹${order.codAmount} Cash`, icon: 'cash' });
      return steps;
    }
    return STATUS_FLOW;
  }, [order]);

  const handleNextStep = () => {
    if (currentIndex < flowSteps.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      // Calculate new stats
      const deliveryEarnings = 45; // Fixed rate per delivery for prototype
      const newCodCollected = order.paymentMethod === 'COD' ? user.earnings.codCollected + order.codAmount : user.earnings.codCollected;
      
      const newNotif = {
        id: Date.now().toString(),
        type: 'payment',
        title: 'Delivery Completed',
        message: `You earned ₹${deliveryEarnings} for order ${order.id}.`,
        time: 'Just now',
        read: false
      };

      updateUser({
        pendingRequests: user.pendingRequests.filter(r => r.id !== order.id),
        stats: {
          ...user.stats,
          totalDeliveries: user.stats.totalDeliveries + 1,
          completedToday: user.stats.completedToday + 1,
        },
        earnings: {
          ...user.earnings,
          today: user.earnings.today + deliveryEarnings,
          codCollected: newCodCollected,
        },
        notifications: [newNotif, ...(user.notifications || [])]
      });

      setEarnedAmount(deliveryEarnings);
      setFinishModalVisible(true);
    }
  };

  const handleFail = () => {
    setFailModalVisible(true);
  };

  const confirmFail = () => {
    const newNotif = {
      id: Date.now().toString(),
      type: 'warning',
      title: 'Delivery Failed',
      message: `Order ${order.id} was marked as failed.`,
      time: 'Just now',
      read: false
    };

    updateUser({
      pendingRequests: user.pendingRequests.filter(r => r.id !== order.id),
      notifications: [newNotif, ...(user.notifications || [])]
    });

    setFailModalVisible(false);
    navigation.navigate('Main', { screen: 'Dashboard' });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.navHeader}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Delivery Status</Text>
          <View style={{width: 48}} />
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.headerInfo}>
          <Text style={styles.orderId}>{order.id}</Text>
          <TouchableOpacity 
            style={styles.mapBtn}
            onPress={() => navigation.navigate('LiveTracking')}
          >
            <Ionicons name="map-outline" size={20} color={colors.primary} />
            <Text style={styles.mapBtnText}>View Map</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.timelineContainer}>
          {flowSteps.map((step, index) => {
            const isCompleted = index < currentIndex;
            const isCurrent = index === currentIndex;
            const isPending = index > currentIndex;

            let iconColor = colors.border;
            if (isCompleted) iconColor = colors.secondary;
            if (isCurrent) iconColor = colors.primary;

            return (
              <View key={step.id} style={styles.stepRow}>
                <View style={styles.stepIndicator}>
                  <View style={[
                    styles.dot, 
                    isCompleted && styles.dotCompleted,
                    isCurrent && styles.dotCurrent
                  ]}>
                    {isCompleted && <Ionicons name="checkmark" size={16} color="#fff" />}
                  </View>
                  {index < STATUS_FLOW.length - 1 && (
                    <View style={[
                      styles.line,
                      isCompleted && styles.lineCompleted
                    ]} />
                  )}
                </View>
                <View style={styles.stepContent}>
                  <Text style={[
                    styles.stepLabel,
                    isCurrent && styles.stepLabelCurrent,
                    isPending && styles.stepLabelPending
                  ]}>
                    {step.label}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
        
        {order.paymentMethod === 'COD' && (
          <View style={styles.codBox}>
            <Ionicons name="cash" size={24} color={colors.warning} />
            <Text style={styles.codText}>COD Amount: ₹{order.codAmount}</Text>
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        {currentIndex > 1 && currentIndex < STATUS_FLOW.length - 1 && (
          <TouchableOpacity style={styles.failBtn} onPress={handleFail}>
            <Text style={styles.failBtnText}>Fail Delivery</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.nextBtnWrapper} onPress={handleNextStep}>
          <View style={[styles.nextBtn, { backgroundColor: colors.primary }]}>
            <Text style={styles.nextBtnText}>
              {currentIndex === flowSteps.length - 1 ? 'FINISH' : 'UPDATE STATUS'}
            </Text>
          </View>
        </TouchableOpacity>
        </View>
      </View>

      {/* Finish Delivery Modal */}
      <Modal visible={finishModalVisible} transparent={true} animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Ionicons name="checkmark-circle" size={60} color={colors.success} style={{ marginBottom: 10 }} />
            <Text style={styles.modalTitle}>Delivery Completed!</Text>
            <Text style={styles.modalText}>You successfully delivered the order and earned ₹{earnedAmount}.</Text>
            <Text style={styles.modalSubText}>Would you like to check your Earnings now?</Text>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.modalBtnCancel} onPress={() => {
                setFinishModalVisible(false);
                navigation.navigate('Main', { screen: 'Dashboard' });
              }}>
                <Text style={styles.modalBtnCancelText}>No, Dashboard</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalBtnPrimary} onPress={() => {
                setFinishModalVisible(false);
                navigation.navigate('Main', { screen: 'Earnings' });
              }}>
                <Text style={styles.modalBtnPrimaryText}>Yes, Earnings</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Fail Delivery Modal */}
      <Modal visible={failModalVisible} transparent={true} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Ionicons name="warning" size={60} color={colors.error} style={{ marginBottom: 10 }} />
            <Text style={styles.modalTitle}>Mark Failed</Text>
            <Text style={styles.modalText}>Are you sure you want to mark this delivery as failed?</Text>
            <Text style={styles.modalSubText}>This order will be removed from your active queue.</Text>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.modalBtnCancel} onPress={() => setFailModalVisible(false)}>
                <Text style={styles.modalBtnCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtnPrimary, { backgroundColor: colors.error }]} onPress={confirmFail}>
                <Text style={styles.modalBtnPrimaryText}>Yes, Fail</Text>
              </TouchableOpacity>
            </View>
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
  container: {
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
  scrollContent: {
    flex: 1,
  },
  headerInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  orderId: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
  },
  mapBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.round,
  },
  mapBtnText: {
    marginLeft: spacing.xs,
    color: colors.primary,
    fontWeight: 'bold',
  },
  timelineContainer: {
    padding: spacing.xl,
  },
  stepRow: {
    flexDirection: 'row',
    minHeight: 60,
  },
  stepIndicator: {
    alignItems: 'center',
    width: 30,
  },
  dot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.background,
    borderWidth: 2,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  dotCompleted: {
    backgroundColor: colors.secondary,
    borderColor: colors.secondary,
  },
  dotCurrent: {
    borderColor: colors.primary,
    borderWidth: 4,
  },
  line: {
    width: 2,
    flex: 1,
    backgroundColor: colors.border,
    marginTop: -4,
    marginBottom: -4,
    zIndex: 1,
  },
  lineCompleted: {
    backgroundColor: colors.secondary,
  },
  stepContent: {
    flex: 1,
    paddingLeft: spacing.md,
    paddingTop: 2,
  },
  stepLabel: {
    fontSize: 16,
    color: colors.text,
  },
  stepLabelCurrent: {
    fontWeight: 'bold',
    color: colors.primary,
  },
  stepLabelPending: {
    color: colors.textSecondary,
  },
  codBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFBEB',
    margin: spacing.xl,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.warning,
  },
  codText: {
    marginLeft: spacing.sm,
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.warning,
  },
  footer: {
    flexDirection: 'row',
    padding: spacing.xl,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.card,
    paddingBottom: spacing.xxl * 1.5,
  },
  failBtn: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.xl,
    borderRadius: radius.md,
    alignItems: 'center',
    marginRight: spacing.md,
    minHeight: 64,
    justifyContent: 'center',
  },
  failBtnText: {
    color: colors.error,
    fontWeight: 'bold',
    fontSize: 18,
  },
  nextBtnWrapper: {
    flex: 2,
    borderRadius: radius.round,
    overflow: 'hidden',
    ...shadows.glow,
  },
  nextBtn: {
    padding: spacing.xl,
    alignItems: 'center',
    minHeight: 64,
    justifyContent: 'center',
  },
  nextBtnText: {
    color: '#fff',
    fontWeight: '900',
    fontSize: 18,
    letterSpacing: 1,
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
